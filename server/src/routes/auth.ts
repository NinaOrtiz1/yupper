import { Router } from 'express';
import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import { databaseCollections, withTransaction } from '../db';
import { newDocumentId, serializeDocument, timestamps, type UserDocument } from '../db/models';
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
import { isMailConfigured, sendPasswordResetEmail } from '../services/mail';
import { env } from '../config/env';

const router = Router();
const googleClient = new OAuth2Client();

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

const googleLoginSchema = z.object({
  credential: z.string().min(20).max(8192),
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

    const collections = await databaseCollections();
    const existing = await collections.users.findOne({ email: data.email });
    if (existing) {
      throw new AppError(409, 'Ya existe una cuenta con este correo.', 'EMAIL_IN_USE');
    }

    const passwordHash = await hashPassword(data.password);
    const baseSlug = slugify(data.businessName ?? `${data.firstName}-${data.lastName}`);
    let slug = baseSlug || `negocio-${Date.now()}`;
    let suffix = 1;
    while (await collections.merchants.findOne({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const user = await withTransaction(async (tx, session) => {
      const created: UserDocument = {
        _id: newDocumentId(),
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || null,
        passwordHash,
        role: data.role,
        status: data.role === 'DRIVER' ? 'PENDING' : 'ACTIVE',
        avatarUrl: null,
        isAvailable: false,
        tokenVersion: 0,
        lastLoginAt: null,
        ...timestamps(),
      };
      await tx.users.insertOne(created, { session });

      if (data.role === 'MERCHANT') {
        const now = timestamps();
        await tx.merchants.insertOne({
            _id: newDocumentId(),
            ownerId: created._id,
            name: data.businessName!,
            slug,
            category: data.businessCategory || 'General',
            status: 'PENDING',
            description: null,
            address: null,
            phone: null,
            logoUrl: null,
            coverUrl: null,
            isOpen: false,
            ...now,
          }, { session });
      }

      await tx.notifications.insertOne({
          _id: newDocumentId(),
          userId: created._id,
          title: 'Bienvenido a YUPPER',
          body:
            data.role === 'DRIVER'
              ? 'Tu cuenta de conductor queda pendiente de aprobación administrativa antes de acceder a las solicitudes.'
              : data.role === 'MERCHANT'
                ? 'Tu cuenta fue creada. El perfil del comercio queda pendiente de revisión.'
                : 'Tu cuenta fue creada correctamente. Explora las funciones disponibles en YUPPER Web.',
          type: 'SUCCESS',
          link: null,
          read: false,
          ...timestamps(),
        }, { session });

      return created;
    });

    await logActivity({
      actorId: user._id,
      action: 'REGISTER',
      entity: 'User',
      entityId: user._id,
      meta: { role: data.role },
      ip: req.ip,
    });

    const token = createSessionToken({
      sub: user._id,
      role: user.role,
      tokenVersion: user.tokenVersion,
    });
    setSessionCookie(res, token);

    res.status(201).json({ user: publicUser(serializeDocument(user)) });
  }),
);

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);

    const collections = await databaseCollections();
    const user = await collections.users.findOne({ email: data.email });
    const isValid = user?.passwordHash
      ? await verifyPassword(data.password, user.passwordHash)
      : (await verifyPassword(data.password, dummyHash), false);

    if (!user || !isValid) {
      throw new AppError(401, 'Correo o contraseña incorrectos.', 'INVALID_CREDENTIALS');
    }
    if (user.status === 'SUSPENDED') {
      throw new AppError(403, 'Tu cuenta está suspendida. Contacta a soporte.', 'ACCOUNT_SUSPENDED');
    }

    await collections.users.updateOne(
      { _id: user._id },
      { $set: { lastLoginAt: new Date(), updatedAt: new Date() } },
    );
    await logActivity({
      actorId: user._id,
      action: 'LOGIN',
      entity: 'User',
      entityId: user._id,
      ip: req.ip,
    });

    const token = createSessionToken({
      sub: user._id,
      role: user.role,
      tokenVersion: user.tokenVersion,
    });
    setSessionCookie(res, token);

    res.json({ user: publicUser(serializeDocument(user)) });
  }),
);

router.post(
  '/google',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { credential } = googleLoginSchema.parse(req.body);
    if (!env.GOOGLE_CLIENT_ID) {
      throw new AppError(503, 'El inicio con Google no está configurado.', 'GOOGLE_NOT_CONFIGURED');
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      throw new AppError(401, 'La credencial de Google no es válida.', 'INVALID_GOOGLE_CREDENTIAL');
    }

    if (
      !payload?.sub ||
      !payload.email ||
      payload.email_verified !== true ||
      !payload.given_name ||
      !payload.family_name
    ) {
      throw new AppError(401, 'Google no proporcionó un perfil verificado válido.', 'INVALID_GOOGLE_PROFILE');
    }

    const email = payload.email.trim().toLowerCase();
    const collections = await databaseCollections();
    let user = await collections.users.findOne({ googleSubject: payload.sub });
    if (!user) {
      const existing = await collections.users.findOne({ email });
      if (existing?.googleSubject && existing.googleSubject !== payload.sub) {
        throw new AppError(409, 'Esta cuenta ya está vinculada con otra cuenta de Google.', 'GOOGLE_ACCOUNT_LINKED');
      }

      if (existing) {
        await collections.users.updateOne(
          { _id: existing._id, email, $or: [{ googleSubject: { $exists: false } }, { googleSubject: null }] },
          { $set: { googleSubject: payload.sub, updatedAt: new Date() } },
        );
        user = await collections.users.findOne({ _id: existing._id });
      } else {
        const [firstName, ...lastNameParts] = payload.name?.trim().split(/\s+/) ?? [];
        const resolvedLastName = payload.family_name ?? lastNameParts.join(' ') ?? '';
        const created: UserDocument = {
          _id: newDocumentId(),
          email,
          passwordHash: null,
          googleSubject: payload.sub,
          firstName: payload.given_name ?? firstName ?? 'Usuario',
          lastName: resolvedLastName || 'YUPPER',
          phone: null,
          role: 'CUSTOMER',
          status: 'ACTIVE',
          avatarUrl: payload.picture ?? null,
          isAvailable: false,
          tokenVersion: 0,
          lastLoginAt: new Date(),
          ...timestamps(),
        };
        try {
          user = await withTransaction(async (tx, session) => {
            await tx.users.insertOne(created, { session });
            await tx.notifications.insertOne(
              {
                _id: newDocumentId(),
                userId: created._id,
                title: 'Bienvenido a YUPPER',
                body: 'Tu cuenta de cliente fue creada con Google.',
                type: 'SUCCESS',
                link: null,
                read: false,
                ...timestamps(),
              },
              { session },
            );
            return created;
          });
        } catch (error) {
          const mongoError = error as { code?: number };
          if (mongoError.code !== 11000) throw error;
          user = await collections.users.findOne({ $or: [{ googleSubject: payload.sub }, { email }] });
          if (!user) throw error;
          if (user.googleSubject && user.googleSubject !== payload.sub) {
            throw new AppError(409, 'Esta cuenta ya está vinculada con otra cuenta de Google.', 'GOOGLE_ACCOUNT_LINKED');
          }
          if (!user.googleSubject) {
            await collections.users.updateOne(
              { _id: user._id, $or: [{ googleSubject: { $exists: false } }, { googleSubject: null }] },
              { $set: { googleSubject: payload.sub, updatedAt: new Date() } },
            );
            user = await collections.users.findOne({ _id: user._id });
          }
        }
      }
    }

    if (!user) throw new AppError(401, 'No fue posible verificar la cuenta de Google.', 'INVALID_GOOGLE_CREDENTIAL');
    if (user.status === 'SUSPENDED') {
      throw new AppError(403, 'Tu cuenta está suspendida. Contacta a soporte.', 'ACCOUNT_SUSPENDED');
    }
    if (user.googleSubject !== payload.sub) {
      throw new AppError(409, 'No fue posible vincular de forma segura la cuenta de Google.', 'GOOGLE_ACCOUNT_LINKED');
    }

    const lastLoginAt = new Date();
    await collections.users.updateOne(
      { _id: user._id, googleSubject: payload.sub },
      { $set: { lastLoginAt, updatedAt: lastLoginAt } },
    );
    await logActivity({
      actorId: user._id,
      action: 'LOGIN_GOOGLE',
      entity: 'User',
      entityId: user._id,
      ip: req.ip,
    });

    setSessionCookie(
      res,
      createSessionToken({ sub: user._id, role: user.role, tokenVersion: user.tokenVersion }),
    );
    res.json({
      user: publicUser({
        ...serializeDocument(user),
        lastLoginAt,
      }),
    });
  }),
);

router.post(
  '/logout',
  requireAuth,
  asyncHandler(async (req, res) => {
    await (await databaseCollections()).users.updateOne(
      { _id: req.user!.id },
      { $inc: { tokenVersion: 1 }, $set: { updatedAt: new Date() } },
    );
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
    const collections = await databaseCollections();
    const user = await collections.users.findOne({ _id: req.user!.id });
    if (!user) throw new AppError(401, 'La sesión ya no es válida.', 'UNAUTHENTICATED');
    const merchant = await collections.merchants.findOne({ ownerId: user._id });
    res.json({
      user: {
        ...publicUser(serializeDocument(user)),
        merchant: merchant ? serializeDocument(merchant) : null,
      },
    });
  }),
);

router.patch(
  '/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = profileSchema.parse(req.body);
    const collections = await databaseCollections();
    const fields = {
      ...(data.firstName !== undefined ? { firstName: data.firstName } : {}),
      ...(data.lastName !== undefined ? { lastName: data.lastName } : {}),
      ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl || null } : {}),
      updatedAt: new Date(),
    };
    const result = await collections.users.updateOne({ _id: req.user!.id }, { $set: fields });
    if (result.matchedCount === 0) throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');
    const user = await collections.users.findOne({ _id: req.user!.id });
    if (!user) throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');
    await logActivity({
      actorId: req.user!.id,
      action: 'UPDATE_PROFILE',
      entity: 'User',
      entityId: req.user!.id,
      ip: req.ip,
    });
    res.json({ user: publicUser(serializeDocument(user)) });
  }),
);

router.patch(
  '/password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = changePasswordSchema.parse(req.body);
    const collections = await databaseCollections();
    const current = await collections.users.findOne({ _id: req.user!.id });
    if (!current) throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');
    if (!current.passwordHash || !(await verifyPassword(data.currentPassword, current.passwordHash))) {
      throw new AppError(400, 'La contraseña actual no es correcta.', 'INVALID_PASSWORD');
    }
    const passwordHash = await hashPassword(data.newPassword);
    await collections.users.updateOne(
      { _id: current._id },
      { $set: { passwordHash, updatedAt: new Date() }, $inc: { tokenVersion: 1 } },
    );
    const updated = await collections.users.findOne({ _id: current._id });
    if (!updated) throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');
    const token = createSessionToken({
      sub: updated._id,
      role: updated.role,
      tokenVersion: updated.tokenVersion,
    });
    setSessionCookie(res, token);
    await logActivity({
      actorId: updated._id,
      action: 'CHANGE_PASSWORD',
      entity: 'User',
      entityId: updated._id,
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
    if (env.isProd && !isMailConfigured()) {
      throw new AppError(
        503,
        'La recuperación por correo no está configurada. Contacta al administrador.',
        'EMAIL_NOT_CONFIGURED',
      );
    }

    const collections = await databaseCollections();
    const user = await collections.users.findOne({ email: data.email });
    let devToken: string | undefined;

    if (user && user.status !== 'SUSPENDED') {
      const token = randomToken(32);
      const now = new Date();
      await withTransaction(async (tx, session) => {
        await tx.passwordResetTokens.updateMany(
          { userId: user._id, usedAt: null },
          { $set: { usedAt: now, updatedAt: now } },
          { session },
        );
        await tx.passwordResetTokens.insertOne(
          {
            _id: newDocumentId(),
            userId: user._id,
            tokenHash: sha256(token),
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
            usedAt: null,
            ...timestamps(),
          },
          { session },
        );
      });
      if (env.isProd) {
        try {
          await sendPasswordResetEmail(user.email, token);
        } catch (error) {
          await collections.passwordResetTokens.updateMany(
            { tokenHash: sha256(token), usedAt: null },
            { $set: { usedAt: new Date(), updatedAt: new Date() } },
          );
          throw error;
        }
      } else {
        devToken = token;
      }

      await logActivity({
        actorId: user._id,
        action: 'PASSWORD_RESET_REQUEST',
        entity: 'User',
        entityId: user._id,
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
    const collections = await databaseCollections();
    const record = await collections.passwordResetTokens.findOne({ tokenHash });
    const now = new Date();

    if (!record || record.usedAt || record.expiresAt <= now) {
      throw new AppError(400, 'El enlace de recuperación no es válido o expiró.', 'INVALID_RESET_TOKEN');
    }

    const passwordHash = await hashPassword(data.password);
    await withTransaction(async (tx, session) => {
      const consumed = await tx.passwordResetTokens.updateOne(
        { _id: record._id, usedAt: null, expiresAt: { $gt: now } },
        { $set: { usedAt: now, updatedAt: now } },
        { session },
      );
      if (consumed.matchedCount !== 1) {
        throw new AppError(400, 'El enlace de recuperación no es válido o expiró.', 'INVALID_RESET_TOKEN');
      }

      const updatedUser = await tx.users.updateOne(
        { _id: record.userId },
        { $set: { passwordHash, updatedAt: now }, $inc: { tokenVersion: 1 } },
        { session },
      );
      if (updatedUser.matchedCount !== 1) {
        throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');
      }
    });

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
