import { Router } from 'express';
import { z } from 'zod';
import { AppError, asyncHandler } from '../lib/http';
import { pagination } from '../lib/utils';
import { publicWriteLimiter } from '../middleware/security';
import { logActivity } from '../lib/audit';
import { databaseCollections, databaseHealth } from '../db';
import { newDocumentId, serializeDocument, timestamps, type MerchantDocument, type NewsPostDocument } from '../db/models';
import type { Filter } from 'mongodb';

const router = Router();

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    await databaseCollections();
    await databaseHealth();
    res.json({
      status: 'ok',
      service: 'yupper-api',
      database: 'connected',
      time: new Date().toISOString(),
    });
  }),
);

router.get(
  '/services',
  asyncHandler(async (_req, res) => {
    const { services } = await databaseCollections();
    const documents = await services.find().sort({ sortOrder: 1, name: 1 }).toArray();
    res.json({
      services: documents.map((document) => ({
        ...serializeDocument(document),
        features: safeParseArray(document.features),
      })),
    });
  }),
);

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const { categories, products } = await databaseCollections();
    const documents = await categories.find({ active: true }).sort({ name: 1 }).toArray();
    const counts = await products
      .aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
      ])
      .toArray();
    const productCounts = new Map(counts.map(({ _id, count }) => [_id, count]));
    res.json({
      categories: documents.map((document) => ({
        ...serializeDocument(document),
        _count: { products: productCounts.get(document._id) ?? 0 },
      })),
    });
  }),
);

router.get(
  '/news',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const where: Filter<NewsPostDocument> = {
      status: 'PUBLISHED',
      publishedAt: { $lte: new Date() },
      ...(typeof req.query.category === 'string' && req.query.category
        ? { category: req.query.category }
        : {}),
    };
    const { newsPosts, users } = await databaseCollections();
    const [posts, total] = await Promise.all([
      newsPosts.find(where).sort({ publishedAt: -1 }).skip(skip).limit(take).toArray(),
      newsPosts.countDocuments(where),
    ]);
    const authorIds = [...new Set(posts.map((post) => post.authorId).filter((id): id is string => id !== null))];
    const authors = await users.find({ _id: { $in: authorIds } }, { projection: { firstName: 1, lastName: 1 } }).toArray();
    const authorsById = new Map(authors.map((author) => [author._id, author]));
    res.json({
      posts: posts.map((post) => {
        const author = post.authorId ? authorsById.get(post.authorId) : undefined;
        return {
          id: post._id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          category: post.category,
          publishedAt: post.publishedAt,
          author: author ? { firstName: author.firstName, lastName: author.lastName } : null,
        };
      }),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }),
);

router.get(
  '/news/:slug',
  asyncHandler(async (req, res) => {
    const { newsPosts, users } = await databaseCollections();
    const document = await newsPosts.findOne({
      slug: req.params.slug,
      status: 'PUBLISHED',
      publishedAt: { $lte: new Date() },
    });
    const author = document?.authorId ? await users.findOne(
      { _id: document.authorId },
      { projection: { firstName: 1, lastName: 1 } },
    ) : null;
    const post = document
      ? {
          ...serializeDocument(document),
          author: author ? { firstName: author.firstName, lastName: author.lastName } : null,
        }
      : null;
    if (!post) throw new AppError(404, 'Publicación no encontrada.', 'NOT_FOUND');
    res.json({ post });
  }),
);

router.get(
  '/content',
  asyncHandler(async (_req, res) => {
    const { siteContent } = await databaseCollections();
    const rows = await siteContent.find().toArray();
    const content: Record<string, unknown> = {};
    for (const row of rows) {
      content[row.key] = safeParseJson(row.value);
    }
    res.json({ content });
  }),
);

router.get(
  '/merchants',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const where: Filter<MerchantDocument> = {
      status: 'APPROVED',
      ...(category ? { category } : {}),
      ...(search
        ? {
            $or: [
              { name: { $regex: escapeRegex(search) } },
              { description: { $regex: escapeRegex(search) } },
              { category: { $regex: escapeRegex(search) } },
            ],
          }
        : {}),
    };
    const { merchants: merchantCollection, products } = await databaseCollections();
    const [merchants, total] = await Promise.all([
      merchantCollection.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      merchantCollection.countDocuments(where),
    ]);
    const counts = await products
      .aggregate<{ _id: string; count: number }>([
        { $match: { merchantId: { $in: merchants.map((merchant) => merchant._id) } } },
        { $group: { _id: '$merchantId', count: { $sum: 1 } } },
      ])
      .toArray();
    const productCounts = new Map(counts.map(({ _id, count }) => [_id, count]));
    res.json({
      merchants: merchants.map((merchant) => ({
        id: merchant._id,
        name: merchant.name,
        slug: merchant.slug,
        description: merchant.description,
        category: merchant.category,
        address: merchant.address,
        phone: merchant.phone,
        logoUrl: merchant.logoUrl,
        coverUrl: merchant.coverUrl,
        isOpen: merchant.isOpen,
        _count: { products: productCounts.get(merchant._id) ?? 0 },
      })),
      meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }),
);

router.get(
  '/merchants/:slug',
  asyncHandler(async (req, res) => {
    const { merchants, products, categories } = await databaseCollections();
    const document = await merchants.findOne({ slug: req.params.slug, status: 'APPROVED' });
    const merchantProducts = document
      ? await products.find({ merchantId: document._id, available: true }).sort({ createdAt: -1 }).toArray()
      : [];
    const categoryIds = [...new Set(merchantProducts.map((product) => product.categoryId).filter((id): id is string => id !== null))];
    const categoryDocuments = await categories.find({ _id: { $in: categoryIds } }, { projection: { name: 1 } }).toArray();
    const categoriesById = new Map(categoryDocuments.map((category) => [category._id, category]));
    const merchant = document
      ? {
          id: document._id,
          name: document.name,
          slug: document.slug,
          description: document.description,
          category: document.category,
          address: document.address,
          phone: document.phone,
          logoUrl: document.logoUrl,
          coverUrl: document.coverUrl,
          isOpen: document.isOpen,
          products: merchantProducts.map((product) => {
            const category = product.categoryId ? categoriesById.get(product.categoryId) : undefined;
            return {
              id: product._id,
              name: product.name,
              description: product.description,
              price: product.price,
              imageUrl: product.imageUrl,
              available: product.available,
              category: category ? { id: category._id, name: category.name } : null,
            };
          }),
        }
      : null;
    if (!merchant) throw new AppError(404, 'Comercio no encontrado.', 'NOT_FOUND');
    res.json({ merchant });
  }),
);

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Ingresa tu nombre.').max(80),
  email: z.string().trim().toLowerCase().email('Correo inválido.'),
  subject: z.string().trim().min(3, 'Ingresa un asunto.').max(120),
  message: z.string().trim().min(10, 'Cuéntanos un poco más.').max(4000),
  website: z.string().optional(),
});

router.post(
  '/contact',
  publicWriteLimiter,
  asyncHandler(async (req, res) => {
    const data = contactSchema.parse(req.body);
    if (data.website) {
      res.status(201).json({ message: 'Mensaje recibido.' });
      return;
    }
    const { contactMessages } = await databaseCollections();
    const messageId = newDocumentId();
    await contactMessages.insertOne({
      _id: messageId,
      ...timestamps(),
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      status: 'NEW',
    });
    await logActivity({
      action: 'CONTACT_MESSAGE',
      entity: 'ContactMessage',
      entityId: messageId,
      meta: { email: data.email },
      ip: req.ip,
    });
    res.status(201).json({
      message: 'Mensaje recibido. El equipo de YUPPER lo revisará cuando el canal de soporte esté habilitado.',
    });
  }),
);

function safeParseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function safeParseArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default router;
