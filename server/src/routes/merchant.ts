import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination } from '../lib/utils';
import { REQUEST_STATUSES } from '../lib/constants';

const router = Router();
router.use(requireAuth, requireRole('MERCHANT'));

async function currentMerchant(userId: string) {
  const merchant = await prisma.merchant.findUnique({ where: { ownerId: userId } });
  if (!merchant) throw new AppError(404, 'Perfil de comercio no encontrado.', 'NOT_FOUND');
  return merchant;
}

const productSchema = z.object({
  name: z.string().trim().min(2, 'Ingresa el nombre del producto.').max(120),
  description: z.string().trim().max(1000).optional().or(z.literal('')),
  price: z.coerce.number().min(0, 'El precio no puede ser negativo.').max(100_000_000),
  categoryId: z.string().min(5).optional().or(z.literal('')),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === '' || v.startsWith('/uploads/') || v.startsWith('/assets/') || /^https?:\/\//.test(v), {
      message: 'Imagen inválida.',
    })
    .optional()
    .or(z.literal('')),
  available: z.boolean().optional(),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  category: z.string().trim().min(2).max(60).optional(),
  address: z.string().trim().max(300).nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  logoUrl: z.string().trim().max(500).nullable().optional(),
  coverUrl: z.string().trim().max(500).nullable().optional(),
  isOpen: z.boolean().optional(),
});

const requestInclude = {
  customer: { select: { firstName: true, lastName: true, email: true, phone: true } },
  product: { select: { id: true, name: true, price: true } },
  driver: { select: { firstName: true, lastName: true, phone: true } },
};

router.get(
  '/profile',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    res.json({ merchant });
  }),
);

router.patch(
  '/profile',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const data = profileSchema.parse(req.body);
    const updated = await prisma.merchant.update({
      where: { id: merchant.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined ? { description: data.description || null } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.address !== undefined ? { address: data.address || null } : {}),
        ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
        ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl || null } : {}),
        ...(data.coverUrl !== undefined ? { coverUrl: data.coverUrl || null } : {}),
        ...(data.isOpen !== undefined ? { isOpen: data.isOpen } : {}),
      },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'UPDATE_MERCHANT',
      entity: 'Merchant',
      entityId: merchant.id,
      ip: req.ip,
    });
    res.json({ merchant: updated });
  }),
);

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const [productCount, availableCount, pending, active, completed, unread, recent, earnings] =
      await Promise.all([
        prisma.product.count({ where: { merchantId: merchant.id } }),
        prisma.product.count({ where: { merchantId: merchant.id, available: true } }),
        prisma.serviceRequest.count({ where: { merchantId: merchant.id, status: 'PENDING' } }),
        prisma.serviceRequest.count({
          where: { merchantId: merchant.id, status: { in: ['ACCEPTED', 'ASSIGNED', 'IN_PROGRESS'] } },
        }),
        prisma.serviceRequest.count({ where: { merchantId: merchant.id, status: 'COMPLETED' } }),
        prisma.notification.count({ where: { userId: req.user!.id, read: false } }),
        prisma.serviceRequest.findMany({
          where: { merchantId: merchant.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: requestInclude,
        }),
        prisma.serviceRequest.aggregate({
          where: { merchantId: merchant.id, status: 'COMPLETED' },
          _sum: { total: true },
        }),
      ]);
    res.json({
      merchant,
      stats: {
        productCount,
        availableCount,
        pending,
        active,
        completed,
        unread,
        completedTotal: earnings._sum.total ?? 0,
      },
      recentRequests: recent,
    });
  }),
);

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    });
    res.json({ categories });
  }),
);

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = {
      merchantId: merchant.id,
      ...(search ? { name: { contains: search } } : {}),
    };
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: { category: { select: { id: true, name: true } } },
      }),
      prisma.product.count({ where }),
    ]);
    res.json({ products, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.post(
  '/products',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    if (merchant.status !== 'APPROVED') {
      throw new AppError(403, 'Tu comercio debe ser aprobado antes de publicar productos.', 'MERCHANT_PENDING');
    }
    const data = productSchema.parse(req.body);
    await assertCategory(data.categoryId);
    const product = await prisma.product.create({
      data: {
        merchantId: merchant.id,
        name: data.name,
        description: data.description || null,
        price: data.price,
        categoryId: data.categoryId || null,
        imageUrl: data.imageUrl || null,
        available: data.available ?? true,
      },
      include: { category: { select: { id: true, name: true } } },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'CREATE_PRODUCT',
      entity: 'Product',
      entityId: product.id,
      meta: { merchantId: merchant.id },
      ip: req.ip,
    });
    res.status(201).json({ product });
  }),
);

router.patch(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const existing = await prisma.product.findFirst({
      where: { id: req.params.id, merchantId: merchant.id },
    });
    if (!existing) throw new AppError(404, 'Producto no encontrado.', 'NOT_FOUND');
    const data = productSchema.partial().parse(req.body);
    if (data.categoryId) await assertCategory(data.categoryId);
    const product = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined ? { description: data.description || null } : {}),
        ...(data.price !== undefined ? { price: data.price } : {}),
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId || null } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
        ...(data.available !== undefined ? { available: data.available } : {}),
      },
      include: { category: { select: { id: true, name: true } } },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'UPDATE_PRODUCT',
      entity: 'Product',
      entityId: product.id,
      ip: req.ip,
    });
    res.json({ product });
  }),
);

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const existing = await prisma.product.findFirst({
      where: { id: req.params.id, merchantId: merchant.id },
    });
    if (!existing) throw new AppError(404, 'Producto no encontrado.', 'NOT_FOUND');
    await prisma.product.delete({ where: { id: existing.id } });
    await logActivity({
      actorId: req.user!.id,
      action: 'DELETE_PRODUCT',
      entity: 'Product',
      entityId: existing.id,
      meta: { merchantId: merchant.id },
      ip: req.ip,
    });
    res.json({ ok: true });
  }),
);

router.get(
  '/requests',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    if (status && !REQUEST_STATUSES.includes(status as (typeof REQUEST_STATUSES)[number])) {
      throw new AppError(422, 'Estado inválido.', 'VALIDATION_ERROR');
    }
    const where = { merchantId: merchant.id, ...(status ? { status } : {}) };
    const [requests, total] = await Promise.all([
      prisma.serviceRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        include: requestInclude,
      }),
      prisma.serviceRequest.count({ where }),
    ]);
    res.json({ requests, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

const updateStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
});

router.patch(
  '/requests/:id/status',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const { status } = updateStatusSchema.parse(req.body);
    const request = await prisma.serviceRequest.findFirst({
      where: { id: req.params.id, merchantId: merchant.id },
    });
    if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
    if (['COMPLETED', 'CANCELLED'].includes(request.status)) {
      throw new AppError(409, 'La solicitud ya está cerrada.', 'INVALID_STATUS');
    }
    if (request.status === 'PENDING' && !['ACCEPTED', 'CANCELLED'].includes(status)) {
      throw new AppError(409, 'Primero debes aceptar la solicitud.', 'INVALID_STATUS');
    }
    const updated = await prisma.serviceRequest.update({
      where: { id: request.id },
      data: { status },
      include: requestInclude,
    });
    await prisma.notification.create({
      data: {
        userId: request.customerId,
        title:
          status === 'ACCEPTED'
            ? 'Solicitud aceptada'
            : status === 'COMPLETED'
              ? 'Solicitud completada'
              : status === 'CANCELLED'
                ? 'Solicitud cancelada por el comercio'
                : 'Solicitud en curso',
        body: `${merchant.name} actualizó la solicitud ${request.reference}.`,
        type: status === 'CANCELLED' ? 'WARNING' : 'INFO',
        link: '/app/solicitudes',
      },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'MERCHANT_UPDATE_REQUEST',
      entity: 'ServiceRequest',
      entityId: request.id,
      meta: { status },
      ip: req.ip,
    });
    res.json({ request: updated });
  }),
);

async function assertCategory(categoryId?: string) {
  if (!categoryId) return;
  const category = await prisma.category.findFirst({
    where: { id: categoryId, active: true },
  });
  if (!category) throw new AppError(422, 'Categoría inválida.', 'VALIDATION_ERROR');
}

export default router;
