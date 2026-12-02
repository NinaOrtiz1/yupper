import { Router } from 'express';
import { AppError, asyncHandler } from '../lib/http';
import { requireAuth } from '../middleware/auth';
import { pagination } from '../lib/utils';
import { databaseCollections } from '../db';
import { serializeDocument } from '../db/models';

const router = Router();
router.use(requireAuth);

router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, take } = pagination(req.query as Record<string, unknown>);
    const unreadOnly = req.query.unread === 'true';
    const where = { userId: req.user!.id, ...(unreadOnly ? { read: false } : {}) };
    const { notifications: notificationCollection } = await databaseCollections();
    const [notifications, total, unread] = await Promise.all([
      notificationCollection.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      notificationCollection.countDocuments(where),
      notificationCollection.countDocuments({ userId: req.user!.id, read: false }),
    ]);
    res.json({
      notifications: notifications.map(serializeDocument),
      unread,
      meta: { page, pageSize, total },
    });
  }),
);

router.patch(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => {
    const { notifications } = await databaseCollections();
    const notification = await notifications.findOne({
      _id: req.params.id,
      userId: req.user!.id,
    });
    if (!notification) throw new AppError(404, 'Notificación no encontrada.', 'NOT_FOUND');
    await notifications.updateOne({ _id: notification._id, userId: req.user!.id }, { $set: { read: true } });
    const updated = await notifications.findOne({ _id: notification._id, userId: req.user!.id });
    if (!updated) throw new AppError(404, 'Notificación no encontrada.', 'NOT_FOUND');
    res.json({ notification: serializeDocument(updated) });
  }),
);

router.post(
  '/notifications/read-all',
  asyncHandler(async (req, res) => {
    const { notifications } = await databaseCollections();
    await notifications.updateMany(
      { userId: req.user!.id, read: false },
      { $set: { read: true } },
    );
    res.json({ ok: true });
  }),
);

router.get(
  '/activity',
  asyncHandler(async (req, res) => {
    const { skip, take, page, pageSize } = pagination(req.query as Record<string, unknown>);
    const { activityLogs } = await databaseCollections();
    const where = { actorId: req.user!.id };
    const [logs, total] = await Promise.all([
      activityLogs.find(where).sort({ createdAt: -1 }).skip(skip).limit(take).toArray(),
      activityLogs.countDocuments(where),
    ]);
    res.json({ logs: logs.map(serializeDocument), meta: { page, pageSize, total } });
  }),
);

export default router;
