import { Router } from 'express';
import type { Filter } from 'mongodb';
import { z } from 'zod';
import { databaseCollections, withTransaction } from '../db';
import {
  newDocumentId,
  serializeDocument,
  timestamps,
  type CategoryDocument,
  type Collections,
  type MerchantDocument,
  type ProductDocument,
  type ServiceRequestDocument,
  type UserDocument,
} from '../db/models';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination } from '../lib/utils';
import { REQUEST_STATUSES } from '../lib/constants';

const router = Router();
router.use(requireAuth, requireRole('MERCHANT'));

function asId<T extends { _id: string }>(document: T) {
  return serializeDocument(document);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function currentMerchant(userId: string): Promise<MerchantDocument> {
  const collections = await databaseCollections();
  const merchant = await collections.merchants.findOne({ ownerId: userId });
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

async function relatedRequests(collections: Collections, requests: ServiceRequestDocument[]) {
  const customerIds = [...new Set(requests.map((request) => request.customerId))];
  const driverIds = [...new Set(requests.flatMap((request) => (request.driverId ? [request.driverId] : [])))];
  const productIds = [...new Set(requests.flatMap((request) => (request.productId ? [request.productId] : [])))];
  const [customers, drivers, products] = await Promise.all([
    customerIds.length ? collections.users.find({ _id: { $in: customerIds } }).toArray() : [],
    driverIds.length ? collections.users.find({ _id: { $in: driverIds } }).toArray() : [],
    productIds.length ? collections.products.find({ _id: { $in: productIds } }).toArray() : [],
  ]);
  const customerById = new Map(customers.map((user) => [user._id, user]));
  const driverById = new Map(drivers.map((user) => [user._id, user]));
  const productById = new Map(products.map((product) => [product._id, product]));
  return requests.map((request) => {
    const customer = customerById.get(request.customerId);
    const driver = request.driverId ? driverById.get(request.driverId) : undefined;
    const product = request.productId ? productById.get(request.productId) : undefined;
    return {
      ...asId(request),
      customer: customer
        ? { firstName: customer.firstName, lastName: customer.lastName, email: customer.email, phone: customer.phone }
        : null,
      product: product ? { id: product._id, name: product.name, price: product.price } : null,
      driver: driver ? { firstName: driver.firstName, lastName: driver.lastName, phone: driver.phone } : null,
    };
  });
}

async function assertCategory(collections: Collections, categoryId?: string): Promise<void> {
  if (!categoryId) return;
  const category = await collections.categories.findOne({ _id: categoryId, active: true });
  if (!category) throw new AppError(422, 'Categoría inválida.', 'VALIDATION_ERROR');
}

router.get(
  '/profile',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    res.json({ merchant: asId(merchant) });
  }),
);

router.patch(
  '/profile',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const data = profileSchema.parse(req.body);
    const collections = await databaseCollections();
    await collections.merchants.updateOne(
      { _id: merchant._id, ownerId: req.user!.id },
      {
        $set: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.description !== undefined ? { description: data.description || null } : {}),
          ...(data.category !== undefined ? { category: data.category } : {}),
          ...(data.address !== undefined ? { address: data.address || null } : {}),
          ...(data.phone !== undefined ? { phone: data.phone || null } : {}),
          ...(data.logoUrl !== undefined ? { logoUrl: data.logoUrl || null } : {}),
          ...(data.coverUrl !== undefined ? { coverUrl: data.coverUrl || null } : {}),
          ...(data.isOpen !== undefined ? { isOpen: data.isOpen } : {}),
          updatedAt: new Date(),
        },
      },
    );
    const updated = await collections.merchants.findOne({ _id: merchant._id, ownerId: req.user!.id });
    if (!updated) throw new AppError(404, 'Perfil de comercio no encontrado.', 'NOT_FOUND');
    await logActivity({
      actorId: req.user!.id,
      action: 'UPDATE_MERCHANT',
      entity: 'Merchant',
      entityId: merchant._id,
      ip: req.ip,
    });
    res.json({ merchant: asId(updated) });
  }),
);

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const collections = await databaseCollections();
    const merchantId = merchant._id;
    const [productCount, availableCount, pending, active, completed, unread, requests, earnings] =
      await Promise.all([
        collections.products.countDocuments({ merchantId }),
        collections.products.countDocuments({ merchantId, available: true }),
        collections.serviceRequests.countDocuments({ merchantId, status: 'PENDING' }),
        collections.serviceRequests.countDocuments({
          merchantId,
          status: { $in: ['ACCEPTED', 'ASSIGNED', 'IN_PROGRESS'] },
        }),
        collections.serviceRequests.countDocuments({ merchantId, status: 'COMPLETED' }),
        collections.notifications.countDocuments({ userId: req.user!.id, read: false }),
        collections.serviceRequests.find({ merchantId }).sort({ createdAt: -1 }).limit(5).toArray(),
        collections.serviceRequests
          .aggregate<{ total: number | null }>([
            { $match: { merchantId, status: 'COMPLETED' } },
            { $group: { _id: null, total: { $sum: { $ifNull: ['$total', 0] } } } },
          ])
          .toArray(),
      ]);
    res.json({
      merchant: asId(merchant),
      stats: {
        productCount,
        availableCount,
        pending,
        active,
        completed,
        unread,
        completedTotal: earnings[0]?.total ?? 0,
      },
      recentRequests: await relatedRequests(collections, requests),
    });
  }),
);

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const collections = await databaseCollections();
    const categories = await collections.categories
      .find({ active: true })
      .sort({ name: 1 })
      .project<{ _id: string; name: string; slug: string }>({ _id: 1, name: 1, slug: 1 })
      .toArray();
    res.json({ categories: categories.map((category) => ({ id: category._id, name: category.name, slug: category.slug })) });
  }),
);

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where: Filter<ProductDocument> = {
      merchantId: merchant._id,
      ...(search ? { name: { $regex: escapeRegex(search), $options: 'i' } } : {}),
    };
    const collections = await databaseCollections();
    const [products, total] = await Promise.all([
      collections.products.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.products.countDocuments(where),
    ]);
    const categoryIds = [...new Set(products.flatMap((product) => (product.categoryId ? [product.categoryId] : [])))];
    const categories = categoryIds.length
      ? await collections.categories.find({ _id: { $in: categoryIds } }).toArray()
      : [];
    const categoryById = new Map(categories.map((category) => [category._id, category]));
    res.json({
      products: products.map((product) => {
        const category = product.categoryId ? categoryById.get(product.categoryId) : undefined;
        return {
          ...asId(product),
          category: category ? { id: category._id, name: category.name } : null,
        };
      }),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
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
    const collections = await databaseCollections();
    await assertCategory(collections, data.categoryId);
    const now = timestamps();
    const product: ProductDocument = {
      _id: newDocumentId(),
      merchantId: merchant._id,
      name: data.name,
      description: data.description || null,
      price: data.price,
      categoryId: data.categoryId || null,
      imageUrl: data.imageUrl || null,
      available: data.available ?? true,
      ...now,
    };
    await collections.products.insertOne(product);
    const category = product.categoryId ? await collections.categories.findOne({ _id: product.categoryId }) : null;
    const responseProduct = { ...asId(product), category: category ? { id: category._id, name: category.name } : null };
    await logActivity({
      actorId: req.user!.id,
      action: 'CREATE_PRODUCT',
      entity: 'Product',
      entityId: product._id,
      meta: { merchantId: merchant._id },
      ip: req.ip,
    });
    res.status(201).json({ product: responseProduct });
  }),
);

router.patch(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const collections = await databaseCollections();
    const existing = await collections.products.findOne({ _id: req.params.id, merchantId: merchant._id });
    if (!existing) throw new AppError(404, 'Producto no encontrado.', 'NOT_FOUND');
    const data = productSchema.partial().parse(req.body);
    if (data.categoryId) await assertCategory(collections, data.categoryId);
    await collections.products.updateOne(
      { _id: existing._id, merchantId: merchant._id },
      {
        $set: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.description !== undefined ? { description: data.description || null } : {}),
          ...(data.price !== undefined ? { price: data.price } : {}),
          ...(data.categoryId !== undefined ? { categoryId: data.categoryId || null } : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
          ...(data.available !== undefined ? { available: data.available } : {}),
          updatedAt: new Date(),
        },
      },
    );
    const product = await collections.products.findOne({ _id: existing._id, merchantId: merchant._id });
    if (!product) throw new AppError(404, 'Producto no encontrado.', 'NOT_FOUND');
    const category = product.categoryId ? await collections.categories.findOne({ _id: product.categoryId }) : null;
    const responseProduct = { ...asId(product), category: category ? { id: category._id, name: category.name } : null };
    await logActivity({
      actorId: req.user!.id,
      action: 'UPDATE_PRODUCT',
      entity: 'Product',
      entityId: product._id,
      ip: req.ip,
    });
    res.json({ product: responseProduct });
  }),
);

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const merchant = await currentMerchant(req.user!.id);
    const collections = await databaseCollections();
    const existing = await collections.products.findOne({ _id: req.params.id, merchantId: merchant._id });
    if (!existing) throw new AppError(404, 'Producto no encontrado.', 'NOT_FOUND');
    await withTransaction(async (tx, session) => {
      await tx.serviceRequests.updateMany(
        { productId: existing._id },
        { $set: { productId: null, updatedAt: new Date() } },
        { session },
      );
      await tx.products.deleteOne({ _id: existing._id, merchantId: merchant._id }, { session });
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'DELETE_PRODUCT',
      entity: 'Product',
      entityId: existing._id,
      meta: { merchantId: merchant._id },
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
    const where: Filter<ServiceRequestDocument> = {
      merchantId: merchant._id,
      ...(status ? { status: status as ServiceRequestDocument['status'] } : {}),
    };
    const collections = await databaseCollections();
    const [requests, total] = await Promise.all([
      collections.serviceRequests.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.serviceRequests.countDocuments(where),
    ]);
    res.json({
      requests: await relatedRequests(collections, requests),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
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
    const collections = await databaseCollections();
    const request = await collections.serviceRequests.findOne({ _id: req.params.id, merchantId: merchant._id });
    if (!request) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
    if (['COMPLETED', 'CANCELLED'].includes(request.status)) {
      throw new AppError(409, 'La solicitud ya está cerrada.', 'INVALID_STATUS');
    }
    if (request.status === 'PENDING' && !['ACCEPTED', 'CANCELLED'].includes(status)) {
      throw new AppError(409, 'Primero debes aceptar la solicitud.', 'INVALID_STATUS');
    }
    const updated = await withTransaction(async (tx, session) => {
      await tx.serviceRequests.updateOne(
        { _id: request._id, merchantId: merchant._id },
        { $set: { status, updatedAt: new Date() } },
        { session },
      );
      await tx.notifications.insertOne(
        {
          _id: newDocumentId(),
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
          read: false,
          createdAt: new Date(),
        },
        { session },
      );
      const current = await tx.serviceRequests.findOne({ _id: request._id, merchantId: merchant._id }, { session });
      if (!current) throw new AppError(404, 'Solicitud no encontrada.', 'NOT_FOUND');
      return current;
    });
    const [response] = await relatedRequests(collections, [updated]);
    await logActivity({
      actorId: req.user!.id,
      action: 'MERCHANT_UPDATE_REQUEST',
      entity: 'ServiceRequest',
      entityId: request._id,
      meta: { status },
      ip: req.ip,
    });
    res.json({ request: response });
  }),
);

export default router;
