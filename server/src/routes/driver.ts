import { Router } from 'express';
import { z } from 'zod';
import type { Filter } from 'mongodb';
import { databaseCollections, withTransaction } from '../db';
import {
  newDocumentId,
  serializeDocument,
  timestamps,
  type ServiceRequestDocument,
} from '../db/models';
import { AppError, asyncHandler } from '../lib/http';
import { requireActiveDriver, requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination } from '../lib/utils';

const router = Router();
router.use(requireAuth, requireRole('DRIVER'), requireActiveDriver);

const ACTIVE_STATUSES = ['PENDING', 'ACCEPTED', 'ASSIGNED', 'IN_PROGRESS'] as const satisfies readonly ServiceRequestDocument['status'][];
const POOL_STATUSES = ['PENDING', 'ACCEPTED'] as const satisfies readonly ServiceRequestDocument['status'][];

async function requestWithRelations(
  collections: Awaited<ReturnType<typeof databaseCollections>>,
  request: ServiceRequestDocument,
) {
  const [merchant, product, customer] = await Promise.all([
    request.merchantId
      ? collections.merchants.findOne({ _id: request.merchantId })
      : null,
    request.productId
      ? collections.products.findOne({ _id: request.productId })
      : null,
    collections.users.findOne({ _id: request.customerId }),
  ]);
  return {
    ...serializeDocument(request),
    merchant: merchant
      ? serializeDocument({
          _id: merchant._id,
          name: merchant.name,
          slug: merchant.slug,
          address: merchant.address,
          phone: merchant.phone,
        })
      : null,
    product: product
      ? serializeDocument({
          _id: product._id,
          name: product.name,
          price: product.price,
        })
      : null,
    customer: customer
      ? {
          firstName: customer.firstName,
          lastName: customer.lastName,
          phone: customer.phone,
        }
      : null,
  };
}

async function poolRequest(
  collections: Awaited<ReturnType<typeof databaseCollections>>,
  request: ServiceRequestDocument,
) {
  const [merchant, product] = await Promise.all([
    request.merchantId
      ? collections.merchants.findOne({ _id: request.merchantId })
      : null,
    request.productId
      ? collections.products.findOne({ _id: request.productId })
      : null,
  ]);
  return {
    ...serializeDocument({
      _id: request._id,
      reference: request.reference,
      type: request.type,
      status: request.status,
      total: request.total,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    }),
    merchant: merchant ? { name: merchant.name } : null,
    product: product
      ? serializeDocument({ _id: product._id, name: product.name, price: product.price })
      : null,
  };
}

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const collections = await databaseCollections();
    const driverId = req.user!.id;
    const [user, assigned, pool, completedCount, unread, history] = await Promise.all([
      collections.users.findOne({ _id: driverId }, { projection: { isAvailable: 1 } }),
      collections.serviceRequests
        .find({ driverId, status: { $in: [...ACTIVE_STATUSES] } })
        .sort({ updatedAt: -1 })
        .limit(5)
        .toArray(),
      collections.serviceRequests
        .find({ driverId: null, status: { $in: [...POOL_STATUSES] } })
        .sort({ createdAt: 1 })
        .limit(5)
        .toArray(),
      collections.serviceRequests.countDocuments({ driverId, status: 'COMPLETED' }),
      collections.notifications.countDocuments({ userId: driverId, read: false }),
      collections.serviceRequests
        .find({ driverId, status: { $in: ['COMPLETED', 'CANCELLED'] } })
        .sort({ updatedAt: -1 })
        .limit(5)
        .toArray(),
    ]);
    if (!user) throw new AppError(404, 'Conductor no encontrado.', 'NOT_FOUND');
    res.json({
      stats: {
        isAvailable: user.isAvailable,
        assignedCount: assigned.length,
        poolCount: pool.length,
        completedCount,
        unread,
      },
      assigned: await Promise.all(assigned.map((request) => requestWithRelations(collections, request))),
      pool: await Promise.all(pool.map((request) => poolRequest(collections, request))),
      history: await Promise.all(history.map((request) => requestWithRelations(collections, request))),
    });
  }),
);

router.patch(
  '/availability',
  asyncHandler(async (req, res) => {
    const { isAvailable } = z.object({ isAvailable: z.boolean() }).parse(req.body);
    const collections = await databaseCollections();
    const updated = await collections.users.findOneAndUpdate(
      { _id: req.user!.id },
      { $set: { isAvailable, updatedAt: new Date() } },
      { projection: { isAvailable: 1 }, returnDocument: 'after' },
    );
    if (!updated) throw new AppError(404, 'Conductor no encontrado.', 'NOT_FOUND');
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
    const where: Filter<ServiceRequestDocument> =
      scope === 'available'
        ? { driverId: null, status: { $in: [...POOL_STATUSES] } }
        : scope === 'history'
          ? { driverId: req.user!.id, status: { $in: ['COMPLETED', 'CANCELLED'] } }
          : { driverId: req.user!.id, status: { $in: [...ACTIVE_STATUSES] } };
    const collections = await databaseCollections();
    const [requests, total] = await Promise.all([
      collections.serviceRequests
        .find(where)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(take)
        .toArray(),
      collections.serviceRequests.countDocuments(where),
    ]);
    res.json({
      requests: await Promise.all(
        requests.map((request) =>
          scope === 'available'
            ? poolRequest(collections, request)
            : requestWithRelations(collections, request),
        ),
      ),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }),
);

router.post(
  '/requests/:id/claim',
  asyncHandler(async (req, res) => {
    const updated = await withTransaction(async (collections, session) => {
      const request = await collections.serviceRequests.findOne(
        { _id: req.params.id },
        { session },
      );
      if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
      const claimed = await collections.serviceRequests.findOneAndUpdate(
        {
          _id: request._id,
          driverId: null,
          status: { $in: [...POOL_STATUSES] },
        },
        {
          $set: { driverId: req.user!.id, status: 'ASSIGNED', updatedAt: new Date() },
        },
        { returnDocument: 'after', session },
      );
      if (!claimed) {
        throw new AppError(409, 'La solicitud ya fue tomada por otro conductor.', 'ALREADY_CLAIMED');
      }
      await collections.notifications.insertOne(
        {
          _id: newDocumentId(),
          userId: request.customerId,
          title: 'Solicitud asignada',
          body: `La solicitud ${request.reference} ya tiene un conductor asignado.`,
          type: 'SUCCESS',
          link: '/app/solicitudes',
          read: false,
          ...timestamps(),
        },
        { session },
      );
      return requestWithRelations(collections, claimed);
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'CLAIM_REQUEST',
      entity: 'ServiceRequest',
      entityId: req.params.id,
      ip: req.ip,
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
    const updated = await withTransaction(async (collections, session) => {
      const request = await collections.serviceRequests.findOne(
        { _id: req.params.id, driverId: req.user!.id },
        { session },
      );
      if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
      if (['COMPLETED', 'CANCELLED'].includes(request.status)) {
        throw new AppError(409, 'La solicitud ya está cerrada.', 'INVALID_STATUS');
      }
      if (status === 'IN_PROGRESS' && request.status === 'PENDING') {
        throw new AppError(409, 'Primero debes tomar la solicitud.', 'INVALID_STATUS');
      }
      const eligibleStatuses: readonly ServiceRequestDocument['status'][] = status === 'IN_PROGRESS'
        ? ['ACCEPTED', 'ASSIGNED', 'IN_PROGRESS']
        : [...ACTIVE_STATUSES];
      const result = await collections.serviceRequests.findOneAndUpdate(
        {
          _id: request._id,
          driverId: req.user!.id,
          status: { $in: eligibleStatuses },
        },
        { $set: { status, updatedAt: new Date() } },
        { returnDocument: 'after', session },
      );
      if (!result) {
        throw new AppError(409, 'La solicitud ya está cerrada.', 'INVALID_STATUS');
      }
      await collections.notifications.insertOne(
        {
          _id: newDocumentId(),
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
          read: false,
          ...timestamps(),
        },
        { session },
      );
      return requestWithRelations(collections, result);
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'DRIVER_UPDATE_REQUEST',
      entity: 'ServiceRequest',
      entityId: req.params.id,
      meta: { status },
      ip: req.ip,
    });
    res.json({ request: updated });
  }),
);

export default router;
