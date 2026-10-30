import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AppError, asyncHandler } from '../lib/http';
import { pagination } from '../lib/utils';
import { publicWriteLimiter } from '../middleware/security';
import { logActivity } from '../lib/audit';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'yupper-api', time: new Date().toISOString() });
});

router.get(
  '/services',
  asyncHandler(async (_req, res) => {
    const services = await prisma.service.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    res.json({
      services: services.map((service) => ({
        ...service,
        features: safeParseArray(service.features),
      })),
    });
  }),
);

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    res.json({ categories });
  }),
);

router.get(
  '/news',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const where = {
      status: 'PUBLISHED',
      publishedAt: { lte: new Date() },
      ...(typeof req.query.category === 'string' && req.query.category
        ? { category: req.query.category }
        : {}),
    };
    const [posts, total] = await Promise.all([
      prisma.newsPost.findMany({
        where,
        orderBy: { publishedAt: 'desc' },
        skip,
        take,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          category: true,
          publishedAt: true,
          author: { select: { firstName: true, lastName: true } },
        },
      }),
      prisma.newsPost.count({ where }),
    ]);
    res.json({ posts, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.get(
  '/news/:slug',
  asyncHandler(async (req, res) => {
    const post = await prisma.newsPost.findFirst({
      where: { slug: req.params.slug, status: 'PUBLISHED', publishedAt: { lte: new Date() } },
      include: { author: { select: { firstName: true, lastName: true } } },
    });
    if (!post) throw new AppError(404, 'Publicación no encontrada.', 'NOT_FOUND');
    res.json({ post });
  }),
);

router.get(
  '/content',
  asyncHandler(async (_req, res) => {
    const rows = await prisma.siteContent.findMany();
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
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          category: true,
          address: true,
          phone: true,
          logoUrl: true,
          coverUrl: true,
          isOpen: true,
          _count: { select: { products: true } },
        },
      }),
      prisma.merchant.count({ where }),
    ]);
    res.json({ merchants, meta: { page, pageSize, total, pages: Math.ceil(total / pageSize) } });
  }),
);

router.get(
  '/merchants/:slug',
  asyncHandler(async (req, res) => {
    const merchant = await prisma.merchant.findFirst({
      where: { slug: req.params.slug, status: 'APPROVED' },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        address: true,
        phone: true,
        logoUrl: true,
        coverUrl: true,
        isOpen: true,
        products: {
          where: { available: true },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            imageUrl: true,
            available: true,
            category: { select: { id: true, name: true } },
          },
        },
      },
    });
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
    const message = await prisma.contactMessage.create({
      data: { name: data.name, email: data.email, subject: data.subject, message: data.message },
    });
    await logActivity({
      action: 'CONTACT_MESSAGE',
      entity: 'ContactMessage',
      entityId: message.id,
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

export default router;
