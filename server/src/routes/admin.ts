import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination, slugify } from '../lib/utils';
import { REQUEST_STATUSES, ROLES } from '../lib/constants';

const router = Router();
const requireAdmin = requireRole('ADMIN');
const requireContentAccess = requireRole('ADMIN', 'EDITOR');

router.use(requireAuth);

router.get(
  '/stats',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const [
      usersByRole,
      merchantsByStatus,
      requestsByStatus,
      products,
      newContacts,
      publishedNews,
      recentLogs,
      recentRequests,
    ] = await Promise.all([
      prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
      prisma.merchant.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.serviceRequest.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.product.count(),
      prisma.contactMessage.count({ where: { status: 'NEW' } }),
      prisma.newsPost.count({ where: { status: 'PUBLISHED' } }),
      prisma.activityLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: { actor: { select: { firstName: true, lastName: true, email: true } } },
      }),
      prisma.serviceRequest.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: {
          customer: { select: { firstName: true, lastName: true } },
          merchant: { select: { name: true } },
        },
      }),
    ]);
    res.json({
      stats: {
        usersByRole: Object.fromEntries(usersByRole.map((r) => [r.role, r._count._all])),
        merchantsByStatus: Object.fromEntries(merchantsByStatus.map((r) => [r.status, r._count._all])),
        requestsByStatus: Object.fromEntries(requestsByStatus.map((r) => [r.status, r._count._all])),
        products,
        newContacts,
        publishedNews,
      },
      recentLogs,
      recentRequests,
    });
  }),
);

router.get(
  '/users',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const role = typeof req.query.role === 'string' ? req.query.role : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const where = {
      ...(role ? { role } : {}),
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { email: { contains: search } },
              { firstName: { contains: search } },
              { lastName: { contains: search } },
            ],
          }
        : {}),
    };
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          status: true,
          isAvailable: true,
          createdAt: true,
          lastLoginAt: true,
          merchant: { select: { id: true, name: true, status: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);
    res.json({ users, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

const updateUserSchema = z.object({
  role: z.enum(ROLES).optional(),
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']).optional(),
});

router.patch(
  '/users/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = updateUserSchema.parse(req.body);
    const target = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { merchant: true },
    });
    if (!target) throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');

    if (target.id === req.user!.id && (data.role || data.status)) {
      throw new AppError(400, 'No puedes cambiar tu propio rol o estado.', 'SELF_UPDATE_FORBIDDEN');
    }

    if (target.role === 'ADMIN' && (data.role !== 'ADMIN' || data.status === 'SUSPENDED')) {
      const admins = await prisma.user.count({ where: { role: 'ADMIN', status: 'ACTIVE' } });
      if (admins <= 1) {
        throw new AppError(400, 'Debe existir al menos un administrador activo.', 'LAST_ADMIN');
      }
    }

    const roleChanged = data.role && data.role !== target.role;
    const updated = await prisma.$transaction(async (tx) => {
      if (roleChanged && data.role === 'MERCHANT' && !target.merchant) {
        const base = slugify(`${target.firstName}-${target.lastName}`) || `comercio-${Date.now()}`;
        let slug = base;
        let n = 1;
        while (await tx.merchant.findUnique({ where: { slug } })) slug = `${base}-${n++}`;
        await tx.merchant.create({
          data: {
            ownerId: target.id,
            name: `${target.firstName} ${target.lastName}`,
            slug,
            category: 'General',
            status: 'PENDING',
          },
        });
      }
      return tx.user.update({
        where: { id: target.id },
        data: {
          ...(data.role ? { role: data.role } : {}),
          ...(data.status ? { status: data.status } : {}),
          ...(data.status === 'SUSPENDED' || roleChanged ? { tokenVersion: { increment: 1 } } : {}),
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
        },
      });
    });

    await prisma.notification.create({
      data: {
        userId: target.id,
        title: 'Tu cuenta fue actualizada',
        body: `Un administrador actualizó tu cuenta. Rol: ${updated.role}. Estado: ${updated.status}.`,
        type: 'INFO',
      },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'ADMIN_UPDATE_USER',
      entity: 'User',
      entityId: target.id,
      meta: data,
      ip: req.ip,
    });
    res.json({ user: updated });
  }),
);

router.get(
  '/merchants',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = {
      ...(status ? { status } : {}),
      ...(search
        ? { OR: [{ name: { contains: search } }, { category: { contains: search } }] }
        : {}),
    };
    const [merchants, total] = await Promise.all([
      prisma.merchant.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          owner: { select: { id: true, email: true, firstName: true, lastName: true, status: true } },
          _count: { select: { products: true, requests: true } },
        },
      }),
      prisma.merchant.count({ where }),
    ]);
    res.json({ merchants, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

const merchantAdminSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'SUSPENDED']).optional(),
  name: z.string().trim().min(2).max(100).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  address: z.string().trim().max(300).nullable().optional(),
  isOpen: z.boolean().optional(),
});

router.patch(
  '/merchants/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = merchantAdminSchema.parse(req.body);
    const merchant = await prisma.merchant.findUnique({ where: { id: req.params.id } });
    if (!merchant) throw new AppError(404, 'Comercio no encontrado.', 'NOT_FOUND');
    const updated = await prisma.merchant.update({
      where: { id: merchant.id },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.name ? { name: data.name } : {}),
        ...(data.category ? { category: data.category } : {}),
        ...(data.address !== undefined ? { address: data.address || null } : {}),
        ...(data.isOpen !== undefined ? { isOpen: data.isOpen } : {}),
      },
    });
    if (data.status && data.status !== merchant.status) {
      await prisma.notification.create({
        data: {
          userId: merchant.ownerId,
          title: 'Estado de comercio actualizado',
          body:
            data.status === 'APPROVED'
              ? 'Tu comercio fue aprobado. Ya puedes publicar productos en YUPPER.'
              : data.status === 'SUSPENDED'
                ? 'Tu comercio fue suspendido. Revisa el centro de ayuda.'
                : 'El estado de tu comercio cambió a pendiente de revisión.',
          type: data.status === 'APPROVED' ? 'SUCCESS' : 'WARNING',
          link: '/app/negocio',
        },
      });
    }
    await logActivity({
      actorId: req.user!.id,
      action: 'ADMIN_UPDATE_MERCHANT',
      entity: 'Merchant',
      entityId: merchant.id,
      meta: data,
      ip: req.ip,
    });
    res.json({ merchant: updated });
  }),
);

const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).optional().or(z.literal('')),
  icon: z.string().trim().max(60).optional().or(z.literal('')),
  active: z.boolean().optional(),
});

router.get(
  '/categories',
  requireContentAccess,
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    res.json({ categories });
  }),
);

router.post(
  '/categories',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = categorySchema.parse(req.body);
    const slug = await uniqueSlug('category', data.name);
    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        icon: data.icon || null,
        active: data.active ?? true,
      },
    });
    await logActivity({ actorId: req.user!.id, action: 'CREATE_CATEGORY', entity: 'Category', entityId: category.id, ip: req.ip });
    res.status(201).json({ category });
  }),
);

router.patch(
  '/categories/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = categorySchema.partial().parse(req.body);
    const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Categoría no encontrada.', 'NOT_FOUND');
    const category = await prisma.category.update({
      where: { id: existing.id },
      data: {
        ...(data.name ? { name: data.name, slug: await uniqueSlug('category', data.name, existing.id) } : {}),
        ...(data.description !== undefined ? { description: data.description || null } : {}),
        ...(data.icon !== undefined ? { icon: data.icon || null } : {}),
        ...(data.active !== undefined ? { active: data.active } : {}),
      },
    });
    await logActivity({ actorId: req.user!.id, action: 'UPDATE_CATEGORY', entity: 'Category', entityId: category.id, ip: req.ip });
    res.json({ category });
  }),
);

router.delete(
  '/categories/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Categoría no encontrada.', 'NOT_FOUND');
    await prisma.category.delete({ where: { id: existing.id } });
    await logActivity({ actorId: req.user!.id, action: 'DELETE_CATEGORY', entity: 'Category', entityId: existing.id, ip: req.ip });
    res.json({ ok: true });
  }),
);

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(80),
  shortDescription: z.string().trim().min(5).max(300),
  description: z.string().trim().min(10).max(5000),
  icon: z.string().trim().max(60).optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'COMING_SOON', 'IN_DEVELOPMENT', 'DISABLED']).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  features: z.array(z.string().trim().min(1).max(160)).max(20).optional(),
});

router.get(
  '/services',
  requireContentAccess,
  asyncHandler(async (_req, res) => {
    const services = await prisma.service.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
    res.json({
      services: services.map((s) => ({ ...s, features: parseFeatures(s.features) })),
    });
  }),
);

router.post(
  '/services',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = serviceSchema.parse(req.body);
    const slug = await uniqueSlug('service', data.name);
    const service = await prisma.service.create({
      data: {
        name: data.name,
        slug,
        shortDescription: data.shortDescription,
        description: data.description,
        icon: data.icon || null,
        status: data.status ?? 'ACTIVE',
        sortOrder: data.sortOrder ?? 0,
        features: JSON.stringify(data.features ?? []),
      },
    });
    await logActivity({ actorId: req.user!.id, action: 'CREATE_SERVICE', entity: 'Service', entityId: service.id, ip: req.ip });
    res.status(201).json({ service: { ...service, features: parseFeatures(service.features) } });
  }),
);

router.patch(
  '/services/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = serviceSchema.partial().parse(req.body);
    const existing = await prisma.service.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Servicio no encontrado.', 'NOT_FOUND');
    const service = await prisma.service.update({
      where: { id: existing.id },
      data: {
        ...(data.name ? { name: data.name, slug: await uniqueSlug('service', data.name, existing.id) } : {}),
        ...(data.shortDescription ? { shortDescription: data.shortDescription } : {}),
        ...(data.description ? { description: data.description } : {}),
        ...(data.icon !== undefined ? { icon: data.icon || null } : {}),
        ...(data.status ? { status: data.status } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        ...(data.features ? { features: JSON.stringify(data.features) } : {}),
      },
    });
    await logActivity({ actorId: req.user!.id, action: 'UPDATE_SERVICE', entity: 'Service', entityId: service.id, ip: req.ip });
    res.json({ service: { ...service, features: parseFeatures(service.features) } });
  }),
);

router.delete(
  '/services/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const existing = await prisma.service.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Servicio no encontrado.', 'NOT_FOUND');
    await prisma.service.delete({ where: { id: existing.id } });
    await logActivity({ actorId: req.user!.id, action: 'DELETE_SERVICE', entity: 'Service', entityId: existing.id, ip: req.ip });
    res.json({ ok: true });
  }),
);

const newsSchema = z.object({
  title: z.string().trim().min(3).max(140),
  excerpt: z.string().trim().min(10).max(400),
  body: z.string().trim().min(20).max(20000),
  category: z.string().trim().min(2).max(60).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
});

router.get(
  '/news',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const [posts, total] = await Promise.all([
      prisma.newsPost.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { author: { select: { firstName: true, lastName: true } } },
      }),
      prisma.newsPost.count(),
    ]);
    res.json({ posts, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.post(
  '/news',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = newsSchema.parse(req.body);
    const slug = await uniqueSlug('newsPost', data.title);
    const post = await prisma.newsPost.create({
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt,
        body: data.body,
        category: data.category || 'Novedades',
        status: data.status ?? 'DRAFT',
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        authorId: req.user!.id,
      },
    });
    await logActivity({ actorId: req.user!.id, action: 'CREATE_NEWS', entity: 'NewsPost', entityId: post.id, ip: req.ip });
    res.status(201).json({ post });
  }),
);

router.patch(
  '/news/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = newsSchema.partial().parse(req.body);
    const existing = await prisma.newsPost.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Publicación no encontrada.', 'NOT_FOUND');
    const post = await prisma.newsPost.update({
      where: { id: existing.id },
      data: {
        ...(data.title
          ? { title: data.title, slug: await uniqueSlug('newsPost', data.title, existing.id) }
          : {}),
        ...(data.excerpt ? { excerpt: data.excerpt } : {}),
        ...(data.body ? { body: data.body } : {}),
        ...(data.category ? { category: data.category } : {}),
        ...(data.status
          ? {
              status: data.status,
              publishedAt:
                data.status === 'PUBLISHED' ? existing.publishedAt ?? new Date() : existing.publishedAt,
            }
          : {}),
      },
    });
    await logActivity({ actorId: req.user!.id, action: 'UPDATE_NEWS', entity: 'NewsPost', entityId: post.id, ip: req.ip });
    res.json({ post });
  }),
);

router.delete(
  '/news/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const existing = await prisma.newsPost.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Publicación no encontrada.', 'NOT_FOUND');
    await prisma.newsPost.delete({ where: { id: existing.id } });
    await logActivity({ actorId: req.user!.id, action: 'DELETE_NEWS', entity: 'NewsPost', entityId: existing.id, ip: req.ip });
    res.json({ ok: true });
  }),
);

router.get(
  '/content',
  requireContentAccess,
  asyncHandler(async (_req, res) => {
    const rows = await prisma.siteContent.findMany({ orderBy: { key: 'asc' } });
    res.json({
      content: rows.map((r) => ({
        key: r.key,
        value: parseJson(r.value),
        raw: r.value,
        updatedAt: r.updatedAt,
      })),
    });
  }),
);

const contentSchema = z.object({
  value: z.unknown(),
});

router.put(
  '/content/:key',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const key = z
      .string()
      .regex(/^[a-z][a-zA-Z0-9_]{1,60}$/, 'Clave inválida.')
      .parse(req.params.key);
    const { value } = contentSchema.parse(req.body);
    const row = await prisma.siteContent.upsert({
      where: { key },
      create: { key, value: JSON.stringify(value) },
      update: { value: JSON.stringify(value) },
    });
    await logActivity({ actorId: req.user!.id, action: 'UPDATE_CONTENT', entity: 'SiteContent', entityId: key, ip: req.ip });
    res.json({ content: { key: row.key, value: parseJson(row.value), updatedAt: row.updatedAt } });
  }),
);

router.get(
  '/contacts',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const where = status ? { status } : {};
    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
      prisma.contactMessage.count({ where }),
    ]);
    res.json({ messages, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.patch(
  '/contacts/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const { status } = z.object({ status: z.enum(['NEW', 'READ', 'ARCHIVED']) }).parse(req.body);
    const existing = await prisma.contactMessage.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Mensaje no encontrado.', 'NOT_FOUND');
    const message = await prisma.contactMessage.update({ where: { id: existing.id }, data: { status } });
    res.json({ message });
  }),
);

router.get(
  '/logs',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const action = typeof req.query.action === 'string' ? req.query.action : '';
    const where = action ? { action } : {};
    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { actor: { select: { firstName: true, lastName: true, email: true } } },
      }),
      prisma.activityLog.count({ where }),
    ]);
    res.json({ logs, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.get(
  '/requests',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    if (status && !REQUEST_STATUSES.includes(status as (typeof REQUEST_STATUSES)[number])) {
      throw new AppError(422, 'Estado inválido.', 'VALIDATION_ERROR');
    }
    const where = status ? { status } : {};
    const [requests, total] = await Promise.all([
      prisma.serviceRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: {
          customer: { select: { firstName: true, lastName: true, email: true } },
          merchant: { select: { name: true } },
          driver: { select: { firstName: true, lastName: true } },
          product: { select: { name: true, price: true } },
        },
      }),
      prisma.serviceRequest.count({ where }),
    ]);
    res.json({ requests, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

const broadcastSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(3).max(1000),
  role: z.enum(ROLES).optional(),
});

router.post(
  '/notifications',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = broadcastSchema.parse(req.body);
    const users = await prisma.user.findMany({
      where: { status: 'ACTIVE', ...(data.role ? { role: data.role } : {}) },
      select: { id: true },
    });
    if (users.length === 0) throw new AppError(400, 'No hay destinatarios para este envío.', 'NO_RECIPIENTS');
    await prisma.notification.createMany({
      data: users.map((u) => ({
        userId: u.id,
        title: data.title,
        body: data.body,
        type: 'INFO',
      })),
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'BROADCAST_NOTIFICATION',
      entity: 'Notification',
      meta: { recipients: users.length, role: data.role ?? 'ALL' },
      ip: req.ip,
    });
    res.status(201).json({ recipients: users.length });
  }),
);

function parseFeatures(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

async function uniqueSlug(
  model: 'category' | 'service' | 'newsPost',
  name: string,
  ignoreId?: string,
): Promise<string> {
  const base = slugify(name) || 'registro';
  let candidate = base;
  let n = 1;
  for (;;) {
    const existing =
      model === 'category'
        ? await prisma.category.findUnique({ where: { slug: candidate } })
        : model === 'service'
          ? await prisma.service.findUnique({ where: { slug: candidate } })
          : await prisma.newsPost.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${base}-${n++}`;
  }
}

export default router;
