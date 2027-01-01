import { Router } from 'express';
import { z } from 'zod';
import { Notification, User } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, ok, pagination } from '../utils/http';

export const notificationsRouter = Router();
notificationsRouter.get('/', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = { userId: uid(req) };
  if (req.query.unread === 'true') filter.isRead = false;
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter), Notification.countDocuments({ userId: uid(req), isRead: false }),
  ]);
  ok(res, { notifications, page, limit, total, unreadCount });
}));
notificationsRouter.post('/:id/read', asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, userId: uid(req) }, { isRead: true, readAt: new Date() }, { new: true });
  if (!n) throw new HttpError(404, 'NOT_FOUND', 'Notification not found');
  ok(res, { notification: n });
}));
notificationsRouter.post('/read-all', asyncHandler(async (req, res) => {
  const r = await Notification.updateMany({ userId: uid(req), isRead: false }, { isRead: true, readAt: new Date() });
  ok(res, { updated: r.modifiedCount });
}));
notificationsRouter.get('/preferences', asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req)).lean();
  ok(res, { preferences: user?.notificationPreferences ?? {} });
}));
notificationsRouter.put('/preferences', validateBody(z.object({
  taskReminders: z.boolean().optional(), workoutReminders: z.boolean().optional(),
  streakReminders: z.boolean().optional(), marketing: z.boolean().optional(),
}).strip()), asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req));
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  user.notificationPreferences = { ...(user.notificationPreferences ?? {}), ...req.body };
  await user.save();
  ok(res, { preferences: user.notificationPreferences });
}));
notificationsRouter.post('/register-push-token', validateBody(z.object({
  token: z.string().min(5).max(500), platform: z.enum(['android', 'ios', 'web']).default('android'),
}).strip()), asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req));
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  (user as any).pushTokens = [...(user.pushTokens ?? []).filter((t: any) => t.token !== req.body.token), { token: req.body.token, platform: req.body.platform, updatedAt: new Date() }];
  await user.save();
  ok(res, { registered: true, pushTokenCount: user.pushTokens.length });
}));
