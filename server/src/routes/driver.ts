import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AppError, asyncHandler } from '../lib/http';
import { requireActiveDriver, requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination } from '../lib/utils';

const router = Router();
router.use(requireAuth, requireRole('DRIVER'), requireActiveDriver);

const requestInclude = {
  merchant: { select: { id: true, name: true, slug: true, address: true, phone: true } },
  product: { select: { id: true, name: true, price: true } },
  customer: { select: { firstName: true, lastName: true, phone: true } },
};

const poolRequestSelect = {
  id: true,
  reference: true,
  type: true,
  status: true,
  total: true,
  createdAt: true,
  updatedAt: true,
  merchant: { select: { name: true } },
  product: { select: { id: true, name: true, price: true } },
};

const ACTIVE_STATUSES = ['PENDING', 'ACCEPTED', 'ASSIGNED', 'IN_PROGRESS'];

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const driverId = req.user!.id;
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: driverId },
      select: { isAvailable: true },
    });
    const [assigned, pool, completedCount, unread, history] = await Promise.all([
      prisma.serviceRequest.findMany({
        where: { driverId, status: { in: ACTIVE_STATUSES } },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: requestInclude,
      }),
      prisma.serviceRequest.findMany({
        where: { driverId: null, status: { in: ['PENDING', 'ACCEPTED'] } },
        orderBy: { createdAt: 'asc' },
        take: 5,
        select: poolRequestSelect,
      }),
      prisma.serviceRequest.count({ where: { driverId, status: 'COMPLETED' } }),
      prisma.notification.count({ where: { userId: driverId, read: false } }),
      prisma.serviceRequest.findMany({
        where: { driverId, status: { in: ['COMPLETED', 'CANCELLED'] } },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: requestInclude,
      }),
    ]);
    res.json({
      stats: {
        isAvailable: user.isAvailable,
        assignedCount: assigned.length,
        poolCount: pool.length,
        completedCount,
        unread,
      },
      assigned,
      pool,
      history,
    });
  }),
);

router.patch(
  '/availability',
  asyncHandler(async (req, res) => {
    const { isAvailable } = z.object({ isAvailable: z.boolean() }).parse(req.body);
    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: { isAvailable },
      select: { id: true, isAvailable: true },
    });
    await logActivity({
      actorId: req.user!.id,
      action: isAvailable ? 'DRIVER_AVAILABLE' : 'DRIVER_UNAVAILABLE',
      entity: 'User',
      entityId: req.user!.id,
      ip: req.ip,
    });
    res.json({ isAvailable: updated.isAvailable });
  }),
);

router.get(
  '/requests',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const scope = typeof req.query.scope === 'string' ? req.query.scope : 'assigned';
    const where =
      scope === 'available'
        ? { driverId: null, status: { in: ['PENDING', 'ACCEPTED'] } }
        : scope === 'history'
          ? { driverId: req.user!.id, status: { in: ['COMPLETED', 'CANCELLED'] } }
          : { driverId: req.user!.id, status: { in: ACTIVE_STATUSES } };

    const requestQuery =
      scope === 'available'
        ? prisma.serviceRequest.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip,
            take,
            select: poolRequestSelect,
          })
        : prisma.serviceRequest.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip,
            take,
            include: requestInclude,
          });
    const [requests, total] = await Promise.all([
      requestQuery,
      prisma.serviceRequest.count({ where }),
    ]);
    res.json({ requests, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.post(
  '/requests/:id/claim',
  asyncHandler(async (req, res) => {
    const request = await prisma.serviceRequest.findUnique({
      where: { id: req.params.id },
      select: { id: true, customerId: true, reference: true },
    });
    if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');

    const result = await prisma.serviceRequest.updateMany({
      where: {
        id: request.id,
        driverId: null,
        status: { in: ['PENDING', 'ACCEPTED'] },
      },
      data: { driverId: req.user!.id, status: 'ASSIGNED' },
    });
    if (result.count === 0) {
      throw new AppError(409, 'La solicitud ya fue tomada por otro conductor.', 'ALREADY_CLAIMED');
    }

    await prisma.notification.create({
      data: {
        userId: request.customerId,
        title: 'Solicitud asignada',
        body: `La solicitud ${request.reference} ya tiene un conductor asignado.`,
        type: 'SUCCESS',
        link: '/app/solicitudes',
      },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'CLAIM_REQUEST',
      entity: 'ServiceRequest',
      entityId: request.id,
      ip: req.ip,
    });

    const updated = await prisma.serviceRequest.findUnique({
      where: { id: request.id },
      include: requestInclude,
    });
    res.json({ request: updated });
  }),
);

const statusSchema = z.object({
  status: z.enum(['IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
});

router.patch(
  '/requests/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = statusSchema.parse(req.body);
    const request = await prisma.serviceRequest.findFirst({
      where: { id: req.params.id, driverId: req.user!.id },
    });
    if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
    if (['COMPLETED', 'CANCELLED'].includes(request.status)) {
      throw new AppError(409, 'La solicitud ya está cerrada.', 'INVALID_STATUS');
    }
    if (status === 'IN_PROGRESS' && request.status === 'PENDING') {
      throw new AppError(409, 'Primero debes tomar la solicitud.', 'INVALID_STATUS');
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
          status === 'COMPLETED'
            ? 'Servicio completado'
            : status === 'CANCELLED'
              ? 'Solicitud cancelada por el conductor'
              : 'Servicio en curso',
        body: `La solicitud ${request.reference} cambió de estado.`,
        type: status === 'CANCELLED' ? 'WARNING' : 'INFO',
        link: '/app/solicitudes',
      },
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'DRIVER_UPDATE_REQUEST',
      entity: 'ServiceRequest',
      entityId: request.id,
      meta: { status },
      ip: req.ip,
    });
    res.json({ request: updated });
  }),
);

export default router;
