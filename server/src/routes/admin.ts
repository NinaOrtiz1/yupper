import { Router } from 'express';
import type { Filter } from 'mongodb';
import { z } from 'zod';
import { databaseCollections, withTransaction } from '../db';
import {
  newDocumentId,
  serializeDocument,
  timestamps,
  type ActivityLogDocument,
  type CategoryDocument,
  type Collections,
  type MerchantDocument,
  type NewsPostDocument,
  type ProductDocument,
  type ServiceDocument,
  type ServiceRequestDocument,
  type UserDocument,
} from '../db/models';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth, requireRole } from '../middleware/auth';
import { logActivity } from '../lib/audit';
import { pagination, slugify } from '../lib/utils';
import { REQUEST_STATUSES, ROLES } from '../lib/constants';

const router = Router();
const requireAdmin = requireRole('ADMIN');
const requireContentAccess = requireRole('ADMIN', 'EDITOR');

router.use(requireAuth);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function asId<T extends { _id: string }>(document: T) {
  return serializeDocument(document);
}

async function usersById(collections: Collections, ids: string[]) {
  if (!ids.length) return new Map<string, UserDocument>();
  const users = await collections.users.find({ _id: { $in: ids } }).toArray();
  return new Map(users.map((user) => [user._id, user]));
}

async function merchantsById(collections: Collections, ids: string[]) {
  if (!ids.length) return new Map<string, MerchantDocument>();
  const merchants = await collections.merchants.find({ _id: { $in: ids } }).toArray();
  return new Map(merchants.map((merchant) => [merchant._id, merchant]));
}

async function productsById(collections: Collections, ids: string[]) {
  if (!ids.length) return new Map<string, ProductDocument>();
  const products = await collections.products.find({ _id: { $in: ids } }).toArray();
  return new Map(products.map((product) => [product._id, product]));
}

router.get(
  '/stats',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const collections = await databaseCollections();
    const [usersByRole, merchantsByStatus, requestsByStatus, products, newContacts, publishedNews, logs, requests] =
      await Promise.all([
        collections.users.aggregate<{ _id: string; count: number }>([
          { $group: { _id: '$role', count: { $sum: 1 } } },
        ]).toArray(),
        collections.merchants.aggregate<{ _id: string; count: number }>([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]).toArray(),
        collections.serviceRequests.aggregate<{ _id: string; count: number }>([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]).toArray(),
        collections.products.countDocuments(),
        collections.contactMessages.countDocuments({ status: 'NEW' }),
        collections.newsPosts.countDocuments({ status: 'PUBLISHED' }),
        collections.activityLogs.find().sort({ createdAt: -1 }).limit(8).toArray(),
        collections.serviceRequests.find().sort({ createdAt: -1 }).limit(6).toArray(),
      ]);
    const actors = await usersById(collections, logs.flatMap((log) => (log.actorId ? [log.actorId] : [])));
    const customers = await usersById(collections, requests.map((request) => request.customerId));
    const requestMerchants = await merchantsById(
      collections,
      requests.flatMap((request) => (request.merchantId ? [request.merchantId] : [])),
    );
    res.json({
      stats: {
        usersByRole: Object.fromEntries(usersByRole.map(({ _id, count }) => [_id, count])),
        merchantsByStatus: Object.fromEntries(merchantsByStatus.map(({ _id, count }) => [_id, count])),
        requestsByStatus: Object.fromEntries(requestsByStatus.map(({ _id, count }) => [_id, count])),
        products,
        newContacts,
        publishedNews,
      },
      recentLogs: logs.map((log) => {
        const actor = log.actorId ? actors.get(log.actorId) : undefined;
        return {
          ...asId(log),
          actor: actor ? { firstName: actor.firstName, lastName: actor.lastName, email: actor.email } : null,
        };
      }),
      recentRequests: requests.map((request) => {
        const customer = customers.get(request.customerId);
        const merchant = request.merchantId ? requestMerchants.get(request.merchantId) : undefined;
        return {
          ...asId(request),
          customer: customer ? { firstName: customer.firstName, lastName: customer.lastName } : null,
          merchant: merchant ? { name: merchant.name } : null,
        };
      }),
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
    const where: Filter<UserDocument> = {
      ...(role ? { role: role as UserDocument['role'] } : {}),
      ...(status ? { status: status as UserDocument['status'] } : {}),
      ...(search
        ? {
            $or: [
              { email: { $regex: escapeRegex(search), $options: 'i' } },
              { firstName: { $regex: escapeRegex(search), $options: 'i' } },
              { lastName: { $regex: escapeRegex(search), $options: 'i' } },
            ],
          }
        : {}),
    };
    const collections = await databaseCollections();
    const [users, total] = await Promise.all([
      collections.users.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.users.countDocuments(where),
    ]);
    const merchantRows = await collections.merchants
      .find({ ownerId: { $in: users.map((user) => user._id) } })
      .toArray();
    const merchants = new Map(merchantRows.map((merchant) => [merchant.ownerId, merchant]));
    res.json({
      users: users.map((user) => {
        const merchant = merchants.get(user._id);
        return {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isAvailable: user.isAvailable,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt,
          merchant: merchant ? { id: merchant._id, name: merchant.name, status: merchant.status } : null,
        };
      }),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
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
    const collections = await databaseCollections();
    const target = await collections.users.findOne({ _id: req.params.id });
    if (!target) throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');
    const merchant = await collections.merchants.findOne({ ownerId: target._id });
    if (target._id === req.user!.id && (data.role || data.status)) {
      throw new AppError(400, 'No puedes cambiar tu propio rol o estado.', 'SELF_UPDATE_FORBIDDEN');
    }

    if (target.role === 'ADMIN' && (data.role !== 'ADMIN' || data.status === 'SUSPENDED')) {
      const admins = await collections.users.countDocuments({ role: 'ADMIN', status: 'ACTIVE' });
      if (admins <= 1) {
        throw new AppError(400, 'Debe existir al menos un administrador activo.', 'LAST_ADMIN');
      }
    }

    const roleChanged = data.role !== undefined && data.role !== target.role;
    const updated = await withTransaction(async (tx, session) => {
      if (roleChanged && data.role === 'MERCHANT' && !merchant) {
        const base = slugify(`${target.firstName}-${target.lastName}`) || `comercio-${Date.now()}`;
        let slug = base;
        let n = 1;
        while (await tx.merchants.findOne({ slug }, { session })) slug = `${base}-${n++}`;
        const now = timestamps();
        await tx.merchants.insertOne(
          {
            _id: newDocumentId(),
            ownerId: target._id,
            name: `${target.firstName} ${target.lastName}`,
            slug,
            description: null,
            category: 'General',
            address: null,
            phone: null,
            logoUrl: null,
            coverUrl: null,
            status: 'PENDING',
            isOpen: true,
            ...now,
          },
          { session },
        );
      }
      await tx.users.updateOne(
        { _id: target._id },
        {
          $set: {
            ...(data.role ? { role: data.role } : {}),
            ...(data.status ? { status: data.status } : {}),
            updatedAt: new Date(),
          },
          ...(data.status === 'SUSPENDED' || roleChanged ? { $inc: { tokenVersion: 1 } } : {}),
        },
        { session },
      );
      const user = await tx.users.findOne({ _id: target._id }, { session });
      if (!user) throw new AppError(404, 'Usuario no encontrado.', 'NOT_FOUND');
      return {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
      };
    });

    await collections.notifications.insertOne({
      _id: newDocumentId(),
      userId: target._id,
      title: 'Tu cuenta fue actualizada',
      body: `Un administrador actualizó tu cuenta. Rol: ${updated.role}. Estado: ${updated.status}.`,
      type: 'INFO',
      link: null,
      read: false,
      createdAt: new Date(),
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'ADMIN_UPDATE_USER',
      entity: 'User',
      entityId: target._id,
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
    const where: Filter<MerchantDocument> = {
      ...(status ? { status: status as MerchantDocument['status'] } : {}),
      ...(search
        ? {
            $or: [
              { name: { $regex: escapeRegex(search), $options: 'i' } },
              { category: { $regex: escapeRegex(search), $options: 'i' } },
            ],
          }
        : {}),
    };
    const collections = await databaseCollections();
    const [merchants, total] = await Promise.all([
      collections.merchants.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.merchants.countDocuments(where),
    ]);
    const owners = await usersById(collections, merchants.map((merchant) => merchant.ownerId));
    const merchantIds = merchants.map((merchant) => merchant._id);
    const [productCounts, requestCounts] = await Promise.all([
      collections.products.aggregate<{ _id: string; count: number }>([
        { $match: { merchantId: { $in: merchantIds } } },
        { $group: { _id: '$merchantId', count: { $sum: 1 } } },
      ]).toArray(),
      collections.serviceRequests.aggregate<{ _id: string; count: number }>([
        { $match: { merchantId: { $in: merchantIds } } },
        { $group: { _id: '$merchantId', count: { $sum: 1 } } },
      ]).toArray(),
    ]);
    const productCountByMerchant = new Map(productCounts.map(({ _id, count }) => [_id, count]));
    const requestCountByMerchant = new Map(requestCounts.map(({ _id, count }) => [_id, count]));
    res.json({
      merchants: merchants.map((merchant) => {
        const owner = owners.get(merchant.ownerId);
        return {
          ...asId(merchant),
          owner: owner
            ? {
                id: owner._id,
                email: owner.email,
                firstName: owner.firstName,
                lastName: owner.lastName,
                status: owner.status,
              }
            : null,
          _count: {
            products: productCountByMerchant.get(merchant._id) ?? 0,
            requests: requestCountByMerchant.get(merchant._id) ?? 0,
          },
        };
      }),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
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
    const collections = await databaseCollections();
    const merchant = await collections.merchants.findOne({ _id: req.params.id });
    if (!merchant) throw new AppError(404, 'Comercio no encontrado.', 'NOT_FOUND');
    const updated = await withTransaction(async (tx, session) => {
      await tx.merchants.updateOne(
        { _id: merchant._id },
        {
          $set: {
            ...(data.status ? { status: data.status } : {}),
            ...(data.name ? { name: data.name } : {}),
            ...(data.category ? { category: data.category } : {}),
            ...(data.address !== undefined ? { address: data.address || null } : {}),
            ...(data.isOpen !== undefined ? { isOpen: data.isOpen } : {}),
            updatedAt: new Date(),
          },
        },
        { session },
      );
      if (data.status && data.status !== merchant.status) {
        await tx.notifications.insertOne(
          {
            _id: newDocumentId(),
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
            read: false,
            createdAt: new Date(),
          },
          { session },
        );
      }
      const result = await tx.merchants.findOne({ _id: merchant._id }, { session });
      if (!result) throw new AppError(404, 'Comercio no encontrado.', 'NOT_FOUND');
      return asId(result);
    });
    await logActivity({
      actorId: req.user!.id,
      action: 'ADMIN_UPDATE_MERCHANT',
      entity: 'Merchant',
      entityId: merchant._id,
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
    const collections = await databaseCollections();
    const categories = await collections.categories.find().sort({ name: 1 }).toArray();
    const counts = await collections.products.aggregate<{ _id: string; count: number }>([
      { $match: { categoryId: { $in: categories.map((category) => category._id) } } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]).toArray();
    const countByCategory = new Map(counts.map(({ _id, count }) => [_id, count]));
    res.json({
      categories: categories.map((category) => ({
        ...asId(category),
        _count: { products: countByCategory.get(category._id) ?? 0 },
      })),
    });
  }),
);

router.post(
  '/categories',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = categorySchema.parse(req.body);
    const collections = await databaseCollections();
    const slug = await uniqueSlug(collections, 'category', data.name);
    const category: CategoryDocument = {
      _id: newDocumentId(),
      name: data.name,
      slug,
      description: data.description || null,
      icon: data.icon || null,
      active: data.active ?? true,
      ...timestamps(),
    };
    await collections.categories.insertOne(category);
    const serialized = asId(category);
    await logActivity({ actorId: req.user!.id, action: 'CREATE_CATEGORY', entity: 'Category', entityId: category._id, ip: req.ip });
    res.status(201).json({ category: serialized });
  }),
);

router.patch(
  '/categories/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = categorySchema.partial().parse(req.body);
    const collections = await databaseCollections();
    const existing = await collections.categories.findOne({ _id: req.params.id });
    if (!existing) throw new AppError(404, 'Categoría no encontrada.', 'NOT_FOUND');
    const slug = data.name ? await uniqueSlug(collections, 'category', data.name, existing._id) : undefined;
    await collections.categories.updateOne(
      { _id: existing._id },
      {
        $set: {
          ...(data.name ? { name: data.name, slug } : {}),
          ...(data.description !== undefined ? { description: data.description || null } : {}),
          ...(data.icon !== undefined ? { icon: data.icon || null } : {}),
          ...(data.active !== undefined ? { active: data.active } : {}),
          updatedAt: new Date(),
        },
      },
    );
    const category = await collections.categories.findOne({ _id: existing._id });
    if (!category) throw new AppError(404, 'Categoría no encontrada.', 'NOT_FOUND');
    await logActivity({ actorId: req.user!.id, action: 'UPDATE_CATEGORY', entity: 'Category', entityId: category._id, ip: req.ip });
    res.json({ category: asId(category) });
  }),
);

router.delete(
  '/categories/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const collections = await databaseCollections();
    const existing = await collections.categories.findOne({ _id: req.params.id });
    if (!existing) throw new AppError(404, 'Categoría no encontrada.', 'NOT_FOUND');
    await withTransaction(async (tx, session) => {
      await tx.products.updateMany({ categoryId: existing._id }, { $set: { categoryId: null, updatedAt: new Date() } }, { session });
      await tx.categories.deleteOne({ _id: existing._id }, { session });
    });
    await logActivity({ actorId: req.user!.id, action: 'DELETE_CATEGORY', entity: 'Category', entityId: existing._id, ip: req.ip });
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
    const collections = await databaseCollections();
    const services = await collections.services.find().sort({ sortOrder: 1, name: 1 }).toArray();
    res.json({ services: services.map((service) => ({ ...asId(service), features: parseFeatures(service.features) })) });
  }),
);

router.post(
  '/services',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = serviceSchema.parse(req.body);
    const collections = await databaseCollections();
    const slug = await uniqueSlug(collections, 'service', data.name);
    const service: ServiceDocument = {
      _id: newDocumentId(),
      name: data.name,
      slug,
      shortDescription: data.shortDescription,
      description: data.description,
      icon: data.icon || null,
      status: data.status ?? 'ACTIVE',
      sortOrder: data.sortOrder ?? 0,
      features: JSON.stringify(data.features ?? []),
      ...timestamps(),
    };
    await collections.services.insertOne(service);
    await logActivity({ actorId: req.user!.id, action: 'CREATE_SERVICE', entity: 'Service', entityId: service._id, ip: req.ip });
    res.status(201).json({ service: { ...asId(service), features: parseFeatures(service.features) } });
  }),
);

router.patch(
  '/services/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = serviceSchema.partial().parse(req.body);
    const collections = await databaseCollections();
    const existing = await collections.services.findOne({ _id: req.params.id });
    if (!existing) throw new AppError(404, 'Servicio no encontrado.', 'NOT_FOUND');
    const slug = data.name ? await uniqueSlug(collections, 'service', data.name, existing._id) : undefined;
    await collections.services.updateOne(
      { _id: existing._id },
      {
        $set: {
          ...(data.name ? { name: data.name, slug } : {}),
          ...(data.shortDescription ? { shortDescription: data.shortDescription } : {}),
          ...(data.description ? { description: data.description } : {}),
          ...(data.icon !== undefined ? { icon: data.icon || null } : {}),
          ...(data.status ? { status: data.status } : {}),
          ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
          ...(data.features ? { features: JSON.stringify(data.features) } : {}),
          updatedAt: new Date(),
        },
      },
    );
    const service = await collections.services.findOne({ _id: existing._id });
    if (!service) throw new AppError(404, 'Servicio no encontrado.', 'NOT_FOUND');
    await logActivity({ actorId: req.user!.id, action: 'UPDATE_SERVICE', entity: 'Service', entityId: service._id, ip: req.ip });
    res.json({ service: { ...asId(service), features: parseFeatures(service.features) } });
  }),
);

router.delete(
  '/services/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const collections = await databaseCollections();
    const existing = await collections.services.findOne({ _id: req.params.id });
    if (!existing) throw new AppError(404, 'Servicio no encontrado.', 'NOT_FOUND');
    await collections.services.deleteOne({ _id: existing._id });
    await logActivity({ actorId: req.user!.id, action: 'DELETE_SERVICE', entity: 'Service', entityId: existing._id, ip: req.ip });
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
    const collections = await databaseCollections();
    const [posts, total] = await Promise.all([
      collections.newsPosts.find().sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.newsPosts.countDocuments(),
    ]);
    const authors = await usersById(collections, posts.flatMap((post) => (post.authorId ? [post.authorId] : [])));
    res.json({
      posts: posts.map((post) => {
        const author = post.authorId ? authors.get(post.authorId) : undefined;
        return {
          ...asId(post),
          author: author ? { firstName: author.firstName, lastName: author.lastName } : null,
        };
      }),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }),
);

router.post(
  '/news',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = newsSchema.parse(req.body);
    const collections = await databaseCollections();
    const slug = await uniqueSlug(collections, 'newsPost', data.title);
    const post: NewsPostDocument = {
      _id: newDocumentId(),
      title: data.title,
      slug,
      excerpt: data.excerpt,
      body: data.body,
      category: data.category || 'Novedades',
      status: data.status ?? 'DRAFT',
      publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
      authorId: req.user!.id,
      ...timestamps(),
    };
    await collections.newsPosts.insertOne(post);
    await logActivity({ actorId: req.user!.id, action: 'CREATE_NEWS', entity: 'NewsPost', entityId: post._id, ip: req.ip });
    res.status(201).json({ post: asId(post) });
  }),
);

router.patch(
  '/news/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const data = newsSchema.partial().parse(req.body);
    const collections = await databaseCollections();
    const existing = await collections.newsPosts.findOne({ _id: req.params.id });
    if (!existing) throw new AppError(404, 'Publicación no encontrada.', 'NOT_FOUND');
    const slug = data.title ? await uniqueSlug(collections, 'newsPost', data.title, existing._id) : undefined;
    await collections.newsPosts.updateOne(
      { _id: existing._id },
      {
        $set: {
          ...(data.title ? { title: data.title, slug } : {}),
          ...(data.excerpt ? { excerpt: data.excerpt } : {}),
          ...(data.body ? { body: data.body } : {}),
          ...(data.category ? { category: data.category } : {}),
          ...(data.status
            ? {
                status: data.status,
                publishedAt: data.status === 'PUBLISHED' ? existing.publishedAt ?? new Date() : existing.publishedAt,
              }
            : {}),
          updatedAt: new Date(),
        },
      },
    );
    const post = await collections.newsPosts.findOne({ _id: existing._id });
    if (!post) throw new AppError(404, 'Publicación no encontrada.', 'NOT_FOUND');
    await logActivity({ actorId: req.user!.id, action: 'UPDATE_NEWS', entity: 'NewsPost', entityId: post._id, ip: req.ip });
    res.json({ post: asId(post) });
  }),
);

router.delete(
  '/news/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const collections = await databaseCollections();
    const existing = await collections.newsPosts.findOne({ _id: req.params.id });
    if (!existing) throw new AppError(404, 'Publicación no encontrada.', 'NOT_FOUND');
    await collections.newsPosts.deleteOne({ _id: existing._id });
    await logActivity({ actorId: req.user!.id, action: 'DELETE_NEWS', entity: 'NewsPost', entityId: existing._id, ip: req.ip });
    res.json({ ok: true });
  }),
);

router.get(
  '/content',
  requireContentAccess,
  asyncHandler(async (_req, res) => {
    const collections = await databaseCollections();
    const rows = await collections.siteContent.find().sort({ key: 1 }).toArray();
    res.json({
      content: rows.map((row) => ({
        key: row.key,
        value: parseJson(row.value),
        raw: row.value,
        updatedAt: row.updatedAt,
      })),
    });
  }),
);

const contentSchema = z.object({ value: z.unknown() });

router.put(
  '/content/:key',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const key = z.string().regex(/^[a-z][a-zA-Z0-9_]{1,60}$/, 'Clave inválida.').parse(req.params.key);
    const { value } = contentSchema.parse(req.body);
    const collections = await databaseCollections();
    const serializedValue = JSON.stringify(value);
    const existing = await collections.siteContent.findOne({ key });
    const now = timestamps();
    if (existing) {
      await collections.siteContent.updateOne({ _id: existing._id }, { $set: { value: serializedValue, updatedAt: now.updatedAt } });
    } else {
      await collections.siteContent.insertOne({
        _id: newDocumentId(),
        key,
        value: serializedValue,
        ...now,
      });
    }
    const row = await collections.siteContent.findOne({ key });
    if (!row) throw new Error('No fue posible guardar el contenido.');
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
    const where = status ? { status: status as 'NEW' | 'READ' | 'ARCHIVED' } : {};
    const collections = await databaseCollections();
    const [messages, total] = await Promise.all([
      collections.contactMessages.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.contactMessages.countDocuments(where),
    ]);
    res.json({ messages: messages.map(asId), meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.patch(
  '/contacts/:id',
  requireContentAccess,
  asyncHandler(async (req, res) => {
    const { status } = z.object({ status: z.enum(['NEW', 'READ', 'ARCHIVED']) }).parse(req.body);
    const collections = await databaseCollections();
    const existing = await collections.contactMessages.findOne({ _id: req.params.id });
    if (!existing) throw new AppError(404, 'Mensaje no encontrado.', 'NOT_FOUND');
    await collections.contactMessages.updateOne({ _id: existing._id }, { $set: { status, updatedAt: new Date() } });
    const message = await collections.contactMessages.findOne({ _id: existing._id });
    if (!message) throw new AppError(404, 'Mensaje no encontrado.', 'NOT_FOUND');
    res.json({ message: asId(message) });
  }),
);

router.get(
  '/logs',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const action = typeof req.query.action === 'string' ? req.query.action : '';
    const where = action ? { action } : {};
    const collections = await databaseCollections();
    const [logs, total] = await Promise.all([
      collections.activityLogs.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.activityLogs.countDocuments(where),
    ]);
    const actors = await usersById(collections, logs.flatMap((log) => (log.actorId ? [log.actorId] : [])));
    res.json({
      logs: logs.map((log) => {
        const actor = log.actorId ? actors.get(log.actorId) : undefined;
        return {
          ...asId(log),
          actor: actor ? { firstName: actor.firstName, lastName: actor.lastName, email: actor.email } : null,
        };
      }),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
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
    const where: Filter<ServiceRequestDocument> = status
      ? { status: status as ServiceRequestDocument['status'] }
      : {};
    const collections = await databaseCollections();
    const [requests, total] = await Promise.all([
      collections.serviceRequests.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      collections.serviceRequests.countDocuments(where),
    ]);
    const [customers, requestMerchants, drivers, products] = await Promise.all([
      usersById(collections, requests.map((request) => request.customerId)),
      merchantsById(collections, requests.flatMap((request) => (request.merchantId ? [request.merchantId] : []))),
      usersById(collections, requests.flatMap((request) => (request.driverId ? [request.driverId] : []))),
      productsById(collections, requests.flatMap((request) => (request.productId ? [request.productId] : []))),
    ]);
    res.json({
      requests: requests.map((request) => {
        const customer = customers.get(request.customerId);
        const merchant = request.merchantId ? requestMerchants.get(request.merchantId) : undefined;
        const driver = request.driverId ? drivers.get(request.driverId) : undefined;
        const product = request.productId ? products.get(request.productId) : undefined;
        return {
          ...asId(request),
          customer: customer ? { firstName: customer.firstName, lastName: customer.lastName, email: customer.email } : null,
          merchant: merchant ? { name: merchant.name } : null,
          driver: driver ? { firstName: driver.firstName, lastName: driver.lastName } : null,
          product: product ? { name: product.name, price: product.price } : null,
        };
      }),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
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
    const collections = await databaseCollections();
    const users = await collections.users
      .find({ status: 'ACTIVE', ...(data.role ? { role: data.role } : {}) })
      .project<{ _id: string }>({ _id: 1 })
      .toArray();
    if (users.length === 0) throw new AppError(400, 'No hay destinatarios para este envío.', 'NO_RECIPIENTS');
    const now = new Date();
    await collections.notifications.insertMany(
      users.map((user) => ({
        _id: newDocumentId(),
        userId: user._id,
        title: data.title,
        body: data.body,
        type: 'INFO',
        link: null,
        read: false,
        createdAt: now,
      })),
    );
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
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
}

async function uniqueSlug(
  collections: Collections,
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
        ? await collections.categories.findOne({ slug: candidate })
        : model === 'service'
          ? await collections.services.findOne({ slug: candidate })
          : await collections.newsPosts.findOne({ slug: candidate });
    if (!existing || existing._id === ignoreId) return candidate;
    candidate = `${base}-${n++}`;
  }
}

export default router;
