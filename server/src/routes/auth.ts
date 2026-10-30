import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import {
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  publicUser,
  randomToken,
  setSessionCookie,
  sha256,
  verifyPassword,
} from '../lib/auth';
import { AppError, asyncHandler } from '../lib/http';
import { logActivity } from '../lib/audit';
import { slugify } from '../lib/utils';
import { authLimiter } from '../middleware/security';
import { requireAuth } from '../middleware/auth';
import { ROLES } from '../lib/constants';

const router = Router();

const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres.')
  .max(72, 'La contraseña es demasiado larga.')
  .regex(/[A-Za-z]/, 'Incluye al menos una letra.')
  .regex(/[0-9]/, 'Incluye al menos un número.');

const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'Ingresa tu nombre.').max(60),
  lastName: z.string().trim().min(2, 'Ingresa tu apellido.').max(60),
  email: z.string().trim().toLowerCase().email('Correo inválido.'),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  password: passwordSchema,
  role: z.enum(['CUSTOMER', 'DRIVER', 'MERCHANT']).default('CUSTOMER'),
  businessName: z.string().trim().max(100).optional(),
  businessCategory: z.string().trim().max(60).optional(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'Debes aceptar los términos para continuar.' }),
  }),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo inválido.'),
  password: z.string().min(1, 'Ingresa tu contraseña.'),
});

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email('Correo inválido.'),
});

const resetSchema = z.object({
  token: z.string().min(20),
  password: passwordSchema,
});

const profileSchema = z.object({
  firstName: z.string().trim().min(2).max(60).optional(),
  lastName: z.string().trim().min(2).max(60).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === '' || value.startsWith('/uploads/') || /^https?:\/\//.test(value), {
      message: 'URL de imagen inválida.',
    })
    .nullable()
    .optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
});

const dummyHash = '$2a$12$oQ8W6aU2SRZH8D3OdxI3DeabaIwhZbvjc2X0eJAfuDc6tSvx8Kw1u';

router.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);

    if (data.role === 'MERCHANT' && !data.businessName) {
      throw new AppError(422, 'El nombre del negocio es obligatorio para comercios.', 'VALIDATION_ERROR', {
        businessName: ['Ingresa el nombre del negocio.'],
      });
    }

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError(409, 'Ya existe una cuenta con este correo.', 'EMAIL_IN_USE');
    }

    const passwordHash = await hashPassword(data.password);
    const baseSlug = slugify(data.businessName ?? `${data.firstName}-${data.lastName}`);
    let slug = baseSlug || `negocio-${Date.now()}`;
    let suffix = 1;
    while (await prisma.merchant.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone || null,
          passwordHash,
          role: data.role,
          status: data.role === 'DRIVER' ? 'PENDING' : 'ACTIVE',
        },
      });

      if (data.role === 'MERCHANT') {
        await tx.merchant.create({
          data: {
            ownerId: created.id,
            name: data.businessName!,
            slug,
            category: data.businessCategory || 'General',
            status: 'PENDING',
            description: null,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: created.id,
          title: 'Bienvenido a YUPPER',
          body:
            data.role === 'DRIVER'
              ? 'Tu cuenta de conductor queda pendiente de aprobación administrativa antes de acceder a las solicitudes.'
              : data.role === 'MERCHANT'
                ? 'Tu cuenta fue creada. El perfil del comercio queda pendiente de revisión.'
                : 'Tu cuenta fue creada correctamente. Explora las funciones disponibles en YUPPER Web.',
          type: 'SUCCESS',
        },
      });

      return created;
    });

    await logActivity({
      actorId: user.id,
      action: 'REGISTER',
      entity: 'User',
      entityId: user.id,
      meta: { role: data.role },
      ip: req.ip,
    });

    const token = createSessionToken({
      sub: user.id,
      role: user.role,
      tokenVersion: user.tokenVersion,
    });
    setSessionCookie(res, token);

    res.status(201).json({ user: publicUser(user) });
  }),
);

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: data.email } });
    const isValid = user
      ? await verifyPassword(data.password, user.passwordHash)
      : (await verifyPassword(data.password, dummyHash), false);

    if (!user || !isValid) {
      throw new AppError(401, 'Correo o contraseña incorrectos.', 'INVALID_CREDENTIALS');
    }
    if (user.status === 'SUSPENDED') {
      throw new AppError(403, 'Tu cuenta está suspendida. Contacta a soporte.', 'ACCOUNT_SUSPENDED');
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await logActivity({
      actorId: user.id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user.id,
      ip: req.ip,
    });

    const token = createSessionToken({
      sub: user.id,
      role: user.role,
      tokenVersion: user.tokenVersion,
    });
    setSessionCookie(res, token);

    res.json({ user: publicUser(user) });
  }),
);

router.post(
  '/logout',
  requireAuth,
  asyncHandler(async (req, res) => {
    clearSessionCookie(res);
    await logActivity({
      actorId: req.user!.id,
      action: 'LOGOUT',
      entity: 'User',
      entityId: req.user!.id,
      ip: req.ip,
    });
    res.json({ ok: true });
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user!.id },
      include: { merchant: true },
    });
    res.json({ user: { ...publicUser(user), merchant: user.merchant } });
  }),
);

router.patch(
  '/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = profileSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(data.firstName !== undefined ? { firstName: data.firstName } : {}),
        ...(data.lastName !== undefined ? { lastName: data.lastName } : {}),
        ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl || null } : {}),
      },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'UPDATE_PROFILE',
      entity: 'User',
      entityId: req.user!.id,
      ip: req.ip,
    });
    res.json({ user: publicUser(user) });
  }),
);

router.patch(
  '/password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = changePasswordSchema.parse(req.body);
    const current = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
    if (!(await verifyPassword(data.currentPassword, current.passwordHash))) {
      throw new AppError(400, 'La contraseña actual no es correcta.', 'INVALID_PASSWORD');
    }
    const passwordHash = await hashPassword(data.newPassword);
    const updated = await prisma.user.update({
      where: { id: current.id },
      data: { passwordHash, tokenVersion: { increment: 1 } },
    });
    const token = createSessionToken({
      sub: updated.id,
      role: updated.role,
      tokenVersion: updated.tokenVersion,
    });
    setSessionCookie(res, token);
    await logActivity({
      actorId: updated.id,
      action: 'CHANGE_PASSWORD',
      entity: 'User',
      entityId: updated.id,
      ip: req.ip,
    });
    res.json({ ok: true });
  }),
);

router.post(
  '/forgot-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = forgotSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    let devToken: string | undefined;

    if (user && user.status !== 'SUSPENDED') {
      const token = randomToken(32);
      devToken = token;
      await prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: sha256(token),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
      await logActivity({
        actorId: user.id,
        action: 'PASSWORD_RESET_REQUEST',
        entity: 'User',
        entityId: user.id,
        ip: req.ip,
      });
    }

    res.json({
      message:
        'Si el correo está registrado, recibirás las instrucciones para restablecer tu contraseña.',
      ...(process.env.NODE_ENV !== 'production' && devToken
        ? {
            devResetToken: devToken,
            devNote:
              'Token de desarrollo. El envío de correo aún no está configurado; en producción no se expone.',
          }
        : {}),
    });
  }),
);

router.post(
  '/reset-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = resetSchema.parse(req.body);
    const tokenHash = sha256(data.token);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new AppError(400, 'El enlace de recuperación no es válido o expiró.', 'INVALID_RESET_TOKEN');
    }

    const passwordHash = await hashPassword(data.password);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, tokenVersion: { increment: 1 } },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    clearSessionCookie(res);
    await logActivity({
      actorId: record.userId,
      action: 'PASSWORD_RESET',
      entity: 'User',
      entityId: record.userId,
      ip: req.ip,
    });

    res.json({ message: 'Contraseña actualizada. Ya puedes iniciar sesión.' });
  }),
);

router.get('/roles', (_req, res) => {
  res.json({ roles: ROLES });
});

export default router;
