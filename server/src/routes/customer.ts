import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination, requestReference } from '../lib/utils';
import { REQUEST_STATUSES } from '../lib/constants';

const router = Router();
router.use(requireAuth, requireRole('CUSTOMER'));

const requestInclude = {
  merchant: { select: { id: true, name: true, slug: true, logoUrl: true, category: true } },
  product: { select: { id: true, name: true, price: true, imageUrl: true } },
  driver: { select: { id: true, firstName: true, lastName: true } },
};

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const [recentRequests, activeCount, completedCount, unread, merchants] = await Promise.all([
      prisma.serviceRequest.findMany({
        where: { customerId: userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: requestInclude,
      }),
      prisma.serviceRequest.count({
        where: { customerId: userId, status: { in: ['PENDING', 'ACCEPTED', 'ASSIGNED', 'IN_PROGRESS'] } },
      }),
      prisma.serviceRequest.count({ where: { customerId: userId, status: 'COMPLETED' } }),
      prisma.notification.count({ where: { userId, read: false } }),
      prisma.merchant.findMany({
        where: { status: 'APPROVED', isOpen: true },
        orderBy: { createdAt: 'desc' },
        take: 3,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          category: true,
          logoUrl: true,
          coverUrl: true,
          _count: { select: { products: true } },
        },
      }),
    ]);

    res.json({
      stats: { activeCount, completedCount, unread, totalRequests: activeCount + completedCount },
      recentRequests,
      recommended: merchants,
    });
  }),
);

router.get(
  '/merchants',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const where = {
      status: 'APPROVED',
      ...(category ? { category } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { description: { contains: search } },
              { category: { contains: search } },
            ],
          }
        : {}),
    };
    const [merchants, total] = await Promise.all([
      prisma.merchant.findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          category: true,
          address: true,
          logoUrl: true,
          coverUrl: true,
          isOpen: true,
          _count: { select: { products: true } },
        },
      }),
      prisma.merchant.count({ where }),
    ]);
    const categories = await prisma.merchant.findMany({
      where: { status: 'APPROVED' },
      distinct: ['category'],
      select: { category: true },
      orderBy: { category: 'asc' },
    });
    res.json({
      merchants,
      categories: categories.map((c) => c.category),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }),
);

router.get(
  '/merchants/:slug',
  asyncHandler(async (req, res) => {
    const merchant = await prisma.merchant.findFirst({
      where: { slug: req.params.slug, status: 'APPROVED' },
      include: {
        products: {
          where: { available: true },
          orderBy: { name: 'asc' },
          include: { category: { select: { id: true, name: true } } },
        },
      },
    });
    if (!merchant) throw new AppError(404, 'Comercio no encontrado.', 'NOT_FOUND');
    res.json({
      merchant: {
        ...merchant,
        ownerId: undefined,
      },
    });
  }),
);

const createRequestSchema = z.object({
  merchantId: z.string().min(5),
  productId: z.string().min(5).optional().or(z.literal('')),
  type: z.enum(['ORDER', 'RESERVATION', 'QUOTE']).default('ORDER'),
  address: z.string().trim().min(8, 'Ingresa una dirección o punto de referencia.').max(300),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
});

router.post(
  '/requests',
  asyncHandler(async (req, res) => {
    const data = createRequestSchema.parse(req.body);
    const merchant = await prisma.merchant.findFirst({
      where: { id: data.merchantId, status: 'APPROVED' },
      include: { owner: { select: { id: true } } },
    });
    if (!merchant) throw new AppError(404, 'Comercio no disponible.', 'MERCHANT_NOT_FOUND');

    let product = null;
    if (data.productId) {
      product = await prisma.product.findFirst({
        where: { id: data.productId, merchantId: merchant.id, available: true },
      });
      if (!product) throw new AppError(404, 'Producto no disponible.', 'PRODUCT_NOT_FOUND');
    }

    const created = await prisma.$transaction(async (tx) => {
      const request = await tx.serviceRequest.create({
        data: {
          reference: requestReference(),
          type: data.type,
          customerId: req.user!.id,
          merchantId: merchant.id,
          productId: product?.id ?? null,
          address: data.address,
          notes: data.notes || null,
          total: product?.price ?? null,
        },
        include: requestInclude,
      });

      await tx.notification.create({
        data: {
          userId: merchant.owner.id,
          title: 'Nueva solicitud recibida',
          body: `${req.user!.firstName} ${req.user!.lastName} envió la solicitud ${request.reference}.`,
          type: 'INFO',
          link: '/app/negocio/solicitudes',
        },
      });

      return request;
    });

    await logActivity({
      actorId: req.user!.id,
      action: 'CREATE_REQUEST',
      entity: 'ServiceRequest',
      entityId: created.id,
      meta: { reference: created.reference, merchantId: merchant.id },
      ip: req.ip,
    });

    res.status(201).json({ request: created });
  }),
);

router.get(
  '/requests',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    if (status && !REQUEST_STATUSES.includes(status as (typeof REQUEST_STATUSES)[number])) {
      throw new AppError(422, 'Estado inválido.', 'VALIDATION_ERROR');
    }
    const where = { customerId: req.user!.id, ...(status ? { status } : {}) };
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

router.get(
  '/requests/:id',
  asyncHandler(async (req, res) => {
    const request = await prisma.serviceRequest.findFirst({
      where: { id: req.params.id, customerId: req.user!.id },
      include: requestInclude,
    });
    if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
    res.json({ request });
  }),
);

router.patch(
  '/requests/:id/cancel',
  asyncHandler(async (req, res) => {
    const request = await prisma.serviceRequest.findFirst({
      where: { id: req.params.id, customerId: req.user!.id },
      include: { merchant: { select: { ownerId: true } } },
    });
    if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
    if (!['PENDING', 'ACCEPTED'].includes(request.status)) {
      throw new AppError(409, 'Esta solicitud ya no puede cancelarse.', 'INVALID_STATUS');
    }
    const updated = await prisma.serviceRequest.update({
      where: { id: request.id },
      data: { status: 'CANCELLED' },
      include: requestInclude,
    });
    if (request.merchant?.ownerId) {
      await prisma.notification.create({
        data: {
          userId: request.merchant.ownerId,
          title: 'Solicitud cancelada',
          body: `La solicitud ${request.reference} fue cancelada por el cliente.`,
          type: 'WARNING',
        },
      });
    }
    await logActivity({
      actorId: req.user!.id,
      action: 'CANCEL_REQUEST',
      entity: 'ServiceRequest',
      entityId: request.id,
      ip: req.ip,
    });
    res.json({ request: updated });
  }),
);

export default router;
