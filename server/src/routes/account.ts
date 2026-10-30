import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth } from '../middleware/auth';
import { pagination } from '../lib/utils';

const router = Router();
router.use(requireAuth);

router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const unreadOnly = req.query.unread === 'true';
    const where = { userId: req.user!.id, ...(unreadOnly ? { read: false } : {}) };
    const [notifications, total, unread] = await Promise.all([
      prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId: req.user!.id, read: false } }),
    ]);
    res.json({ notifications, unread, meta: { page, pageSize, total } });
  }),
);

router.patch(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => {
    const notification = await prisma.notification.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (!notification) throw new AppError(404, 'Notificación no encontrada.', 'NOT_FOUND');
    const updated = await prisma.notification.update({
      where: { id: notification.id },
      data: { read: true },
    });
    res.json({ notification: updated });
  }),
);

router.post(
  '/notifications/read-all',
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, read: false },
      data: { read: true },
    });
    res.json({ ok: true });
  }),
);

router.get(
  '/activity',
  asyncHandler(async (req, res) => {
    const { skip, take, page, pageSize } = pagination(req.query as Record<string, unknown>);
    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where: { actorId: req.user!.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.activityLog.count({ where: { actorId: req.user!.id } }),
    ]);
    res.json({ logs, meta: { page, pageSize, total } });
  }),
);

export default router;
