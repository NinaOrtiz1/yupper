import { Router } from 'express';
import { z } from 'zod';
import type { Filter } from 'mongodb';
import { databaseCollections, withTransaction } from '../db';
import {
  newDocumentId,
  serializeDocument,
  timestamps,
  type MerchantDocument,
  type ProductDocument,
  type ServiceRequestDocument,
} from '../db/models';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination, requestReference } from '../lib/utils';
import { REQUEST_STATUSES } from '../lib/constants';

const router = Router();
router.use(requireAuth, requireRole('CUSTOMER'));

async function requestWithRelations(
  collections: Awaited<ReturnType<typeof databaseCollections>>,
  request: ServiceRequestDocument,
) {
  const [merchant, product, driver] = await Promise.all([
    request.merchantId
      ? collections.merchants.findOne({ _id: request.merchantId })
      : null,
    request.productId
      ? collections.products.findOne({ _id: request.productId })
      : null,
    request.driverId
      ? collections.users.findOne({ _id: request.driverId })
      : null,
  ]);
  return {
    ...serializeDocument(request),
    merchant: merchant
      ? serializeDocument({
          _id: merchant._id,
          name: merchant.name,
          slug: merchant.slug,
          logoUrl: merchant.logoUrl,
          category: merchant.category,
        })
      : null,
    product: product
      ? serializeDocument({
          _id: product._id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
        })
      : null,
    driver: driver
      ? serializeDocument({
          _id: driver._id,
          firstName: driver.firstName,
          lastName: driver.lastName,
        })
      : null,
  };
}

async function merchantProductCounts(
  collections: Awaited<ReturnType<typeof databaseCollections>>,
  merchants: MerchantDocument[],
) {
  return Promise.all(
    merchants.map(async (merchant) => ({
      merchantId: merchant._id,
      count: await collections.products.countDocuments({ merchantId: merchant._id }),
    })),
  );
}

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const collections = await databaseCollections();
    const userId = req.user!.id;
    const [recent, activeCount, completedCount, unread, merchants] = await Promise.all([
      collections.serviceRequests
        .find({ customerId: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray(),
      collections.serviceRequests.countDocuments({
        customerId: userId,
        status: { $in: ['PENDING', 'ACCEPTED', 'ASSIGNED', 'IN_PROGRESS'] },
      }),
      collections.serviceRequests.countDocuments({ customerId: userId, status: 'COMPLETED' }),
      collections.notifications.countDocuments({ userId, read: false }),
      collections.merchants
        .find({ status: 'APPROVED', isOpen: true })
        .sort({ createdAt: -1 })
        .limit(3)
        .toArray(),
    ]);
    const [recentRequests, counts] = await Promise.all([
      Promise.all(recent.map((request) => requestWithRelations(collections, request))),
      merchantProductCounts(collections, merchants),
    ]);
    const countByMerchant = new Map(counts.map(({ merchantId, count }) => [merchantId, count]));

    res.json({
      stats: { activeCount, completedCount, unread, totalRequests: activeCount + completedCount },
      recentRequests,
      recommended: merchants.map((merchant) => ({
        ...serializeDocument({
          _id: merchant._id,
          name: merchant.name,
          slug: merchant.slug,
          description: merchant.description,
          category: merchant.category,
          logoUrl: merchant.logoUrl,
          coverUrl: merchant.coverUrl,
        }),
        _count: { products: countByMerchant.get(merchant._id) ?? 0 },
      })),
    });
  }),
);

router.get(
  '/merchants',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const where: Filter<MerchantDocument> = {
      status: 'APPROVED',
      ...(category ? { category } : {}),
      ...(search
        ? {
            $or: [
              { name: { $regex: escapedSearch } },
              { description: { $regex: escapedSearch } },
              { category: { $regex: escapedSearch } },
            ],
          }
        : {}),
    };
    const collections = await databaseCollections();
    const [merchants, total, categories] = await Promise.all([
      collections.merchants.find(where).sort({ name: 1 }).skip(skip).limit(take).toArray(),
      collections.merchants.countDocuments(where),
      collections.merchants
        .distinct('category', { status: 'APPROVED' })
        .then((values) => values.sort()),
    ]);
    const counts = await merchantProductCounts(collections, merchants);
    const countByMerchant = new Map(counts.map(({ merchantId, count }) => [merchantId, count]));
    res.json({
      merchants: merchants.map((merchant) => ({
        ...serializeDocument({
          _id: merchant._id,
          name: merchant.name,
          slug: merchant.slug,
          description: merchant.description,
          category: merchant.category,
          address: merchant.address,
          logoUrl: merchant.logoUrl,
          coverUrl: merchant.coverUrl,
          isOpen: merchant.isOpen,
        }),
        _count: { products: countByMerchant.get(merchant._id) ?? 0 },
      })),
      categories,
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }),
);

router.get(
  '/merchants/:slug',
  asyncHandler(async (req, res) => {
    const collections = await databaseCollections();
    const merchant = await collections.merchants.findOne({
      slug: req.params.slug,
      status: 'APPROVED',
    });
    if (!merchant) throw new AppError(404, 'Comercio no encontrado.', 'NOT_FOUND');
    const products = await collections.products
      .find({ merchantId: merchant._id, available: true })
      .sort({ name: 1 })
      .toArray();
    const categories = await Promise.all(
      products.map((product) =>
        product.categoryId
          ? collections.categories.findOne({ _id: product.categoryId })
          : null,
      ),
    );
    res.json({
      merchant: {
        ...serializeDocument(merchant),
        ownerId: undefined,
        products: products.map((product, index) => ({
          ...serializeDocument(product),
          category: categories[index]
            ? serializeDocument({
                _id: categories[index]!._id,
                name: categories[index]!.name,
              })
            : null,
        })),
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
    const collections = await databaseCollections();
    const merchant = await collections.merchants.findOne({
      _id: data.merchantId,
      status: 'APPROVED',
    });
    if (!merchant) throw new AppError(404, 'Comercio no disponible.', 'MERCHANT_NOT_FOUND');
    const owner = await collections.users.findOne(
      { _id: merchant.ownerId },
      { projection: { _id: 1 } },
    );
    if (!owner) throw new AppError(404, 'Comercio no disponible.', 'MERCHANT_NOT_FOUND');

    let product: ProductDocument | null = null;
    if (data.productId) {
      product = await collections.products.findOne({
        _id: data.productId,
        merchantId: merchant._id,
        available: true,
      });
      if (!product) throw new AppError(404, 'Producto no disponible.', 'PRODUCT_NOT_FOUND');
    }

    const created = await withTransaction(async (txCollections, session) => {
      const request: ServiceRequestDocument = {
        _id: newDocumentId(),
        reference: requestReference(),
        type: data.type,
        status: 'PENDING',
        customerId: req.user!.id,
        merchantId: merchant._id,
        driverId: null,
        productId: product?._id ?? null,
        address: data.address,
        notes: data.notes || null,
        total: product?.price ?? null,
        ...timestamps(),
      };
      await txCollections.serviceRequests.insertOne(request, { session });
      await txCollections.notifications.insertOne(
        {
          _id: newDocumentId(),
          userId: owner._id,
          title: 'Nueva solicitud recibida',
          body: `${req.user!.firstName} ${req.user!.lastName} envió la solicitud ${request.reference}.`,
          type: 'INFO',
          link: '/app/negocio/solicitudes',
          read: false,
          ...timestamps(),
        },
        { session },
      );
      return requestWithRelations(txCollections, request);
    });

    await logActivity({
      actorId: req.user!.id,
      action: 'CREATE_REQUEST',
      entity: 'ServiceRequest',
      entityId: created.id,
      meta: { reference: created.reference, merchantId: merchant._id },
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
    const where: Filter<ServiceRequestDocument> = {
      customerId: req.user!.id,
      ...(status ? { status: status as ServiceRequestDocument['status'] } : {}),
    };
    const collections = await databaseCollections();
    const [requests, total] = await Promise.all([
      collections.serviceRequests.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.serviceRequests.countDocuments(where),
    ]);
    res.json({
      requests: await Promise.all(requests.map((request) => requestWithRelations(collections, request))),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }),
);

router.get(
  '/requests/:id',
  asyncHandler(async (req, res) => {
    const collections = await databaseCollections();
    const request = await collections.serviceRequests.findOne({
      _id: req.params.id,
      customerId: req.user!.id,
    });
    if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
    res.json({ request: await requestWithRelations(collections, request) });
  }),
);

router.patch(
  '/requests/:id/cancel',
  asyncHandler(async (req, res) => {
    const updated = await withTransaction(async (collections, session) => {
      const request = await collections.serviceRequests.findOne({
        _id: req.params.id,
        customerId: req.user!.id,
      }, { session });
      if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
      if (!['PENDING', 'ACCEPTED'].includes(request.status)) {
        throw new AppError(409, 'Esta solicitud ya no puede cancelarse.', 'INVALID_STATUS');
      }
      const result = await collections.serviceRequests.findOneAndUpdate(
        {
          _id: request._id,
          reference: request.reference,
          customerId: req.user!.id,
          status: { $in: ['PENDING', 'ACCEPTED'] },
        },
        { $set: { status: 'CANCELLED', updatedAt: new Date() } },
        { returnDocument: 'after', session },
      );
      if (!result) throw new AppError(409, 'Esta solicitud ya no puede cancelarse.', 'INVALID_STATUS');
      if (request.merchantId) {
        const merchant = await collections.merchants.findOne(
          { _id: request.merchantId },
          { projection: { ownerId: 1 } },
        );
        if (merchant?.ownerId) {
          await collections.notifications.insertOne(
            {
              _id: newDocumentId(),
              userId: merchant.ownerId,
              title: 'Solicitud cancelada',
              body: `La solicitud ${request.reference} fue cancelada por el cliente.`,
              type: 'WARNING',
              link: null,
              read: false,
              ...timestamps(),
            },
            { session },
          );
        }
      }
      return requestWithRelations(collections, result);
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'CANCEL_REQUEST',
      entity: 'ServiceRequest',
      entityId: req.params.id,
      ip: req.ip,
    });
    res.json({ request: updated });
  }),
);

export default router;
