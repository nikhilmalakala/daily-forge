import { Router } from 'express';
import { z } from 'zod';
import { Achievement, AnimeCollection, Challenge, Notification, RewardConfig, Theme, Transaction, User, Wallet, WorkoutPlan } from '../models';
import { requireAdmin, uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, ok, pagination } from '../utils/http';
import { publicUser } from './auth';
import { rewardConfig } from '../services/rewards';

export const adminRouter = Router();
adminRouter.use(requireAdmin);

adminRouter.get('/stats', asyncHandler(async (_req, res) => {
  const [users, admins, collections, themes, publishedThemes, suspicious, wallets] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'admin' }), AnimeCollection.countDocuments(),
    Theme.countDocuments(), Theme.countDocuments({ isPublished: true }),
    Transaction.countDocuments({ suspicious: true }),
    Wallet.aggregate([{ $group: { _id: null, coins: { $sum: '$coins' }, xp: { $sum: '$totalXp' } } }]),
  ]);
  ok(res, { users, admins, collections, themes, publishedThemes, suspiciousTransactions: suspicious, totalCoinsInWallets: wallets[0]?.coins ?? 0, totalXp: wallets[0]?.xp ?? 0 });
}));

// Users
adminRouter.get('/users', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) filter.$or = [{ email: new RegExp(String(req.query.search), 'i') }, { username: new RegExp(String(req.query.search), 'i') }];
  const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), User.countDocuments(filter)]);
  ok(res, { users: users.map(publicUser), page, limit, total });
}));
adminRouter.get('/users/:id', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  ok(res, { user: publicUser(user), wallet: await Wallet.findOne({ userId: user._id }).lean() });
}));
adminRouter.patch('/users/:id', validateBody(z.object({ role: z.enum(['user', 'admin']).optional(), isSuspended: z.boolean().optional() }).strip()), asyncHandler(async (req, res) => {
  if (req.params.id === uid(req) && req.body.role === 'user') throw new HttpError(422, 'VALIDATION_ERROR', 'You cannot demote yourself');
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  ok(res, { user: publicUser(user) });
}));

// Collections & themes CRUD + publish + price
const collectionSchema = z.object({ slug: z.string().min(1).max(80), name: z.string().min(1).max(120), description: z.string().max(1000).optional(), coverImage: z.string().max(500).optional(), isPublished: z.boolean().optional(), sortOrder: z.number().int().optional() }).strip();
adminRouter.get('/collections', asyncHandler(async (_req, res) => ok(res, { collections: await AnimeCollection.find().sort({ sortOrder: 1 }).lean() })));
adminRouter.post('/collections', validateBody(collectionSchema), asyncHandler(async (req, res) => ok(res, { collection: await AnimeCollection.create(req.body) }, 201)));
adminRouter.put('/collections/:id', validateBody(collectionSchema.partial()), asyncHandler(async (req, res) => {
  const c = await AnimeCollection.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!c) throw new HttpError(404, 'NOT_FOUND', 'Collection not found');
  ok(res, { collection: c });
}));
adminRouter.delete('/collections/:id', asyncHandler(async (req, res) => {
  const c = await AnimeCollection.findByIdAndDelete(req.params.id);
  if (!c) throw new HttpError(404, 'NOT_FOUND', 'Collection not found');
  ok(res, { deleted: true });
}));
adminRouter.post('/collections/:id/publish', validateBody(z.object({ isPublished: z.boolean().default(true) }).strip()), asyncHandler(async (req, res) => {
  const c = await AnimeCollection.findByIdAndUpdate(req.params.id, { isPublished: req.body.isPublished }, { new: true });
  if (!c) throw new HttpError(404, 'NOT_FOUND', 'Collection not found');
  await Theme.updateMany({ collectionId: c._id }, { isPublished: req.body.isPublished });
  ok(res, { collection: c });
}));

const themeSchema = z.object({
  slug: z.string().min(1).max(80), name: z.string().min(1).max(120), description: z.string().max(1000).optional(),
  collectionId: z.string().optional(), rarity: z.enum(['common', 'rare', 'epic', 'legendary', 'mythic']).optional(),
  priceCoins: z.number().int().min(0).max(1000000), colors: z.record(z.string()).optional(),
  assets: z.record(z.string()).optional(), preview: z.record(z.any()).optional(),
  isPublished: z.boolean().optional(), sortOrder: z.number().int().optional(),
}).strip();
adminRouter.get('/themes', asyncHandler(async (_req, res) => ok(res, { themes: await Theme.find().sort({ sortOrder: 1 }).lean() })));
adminRouter.post('/themes', validateBody(themeSchema), asyncHandler(async (req, res) => ok(res, { theme: await Theme.create(req.body) }, 201)));
adminRouter.put('/themes/:id', validateBody(themeSchema.partial()), asyncHandler(async (req, res) => {
  const t = await Theme.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!t) throw new HttpError(404, 'NOT_FOUND', 'Theme not found');
  ok(res, { theme: t });
}));
adminRouter.patch('/themes/:id/price', validateBody(z.object({ priceCoins: z.number().int().min(0).max(1000000) }).strip()), asyncHandler(async (req, res) => {
  const t = await Theme.findByIdAndUpdate(req.params.id, { priceCoins: req.body.priceCoins }, { new: true });
  if (!t) throw new HttpError(404, 'NOT_FOUND', 'Theme not found');
  ok(res, { theme: t });
}));
adminRouter.post('/themes/:id/publish', validateBody(z.object({ isPublished: z.boolean().default(true) }).strip()), asyncHandler(async (req, res) => {
  const t = await Theme.findByIdAndUpdate(req.params.id, { isPublished: req.body.isPublished }, { new: true });
  if (!t) throw new HttpError(404, 'NOT_FOUND', 'Theme not found');
  ok(res, { theme: t });
}));
adminRouter.delete('/themes/:id', asyncHandler(async (req, res) => {
  const t = await Theme.findByIdAndDelete(req.params.id);
  if (!t) throw new HttpError(404, 'NOT_FOUND', 'Theme not found');
  ok(res, { deleted: true });
}));

// Reward config
adminRouter.get('/reward-config', asyncHandler(async (_req, res) => ok(res, { rewards: await rewardConfig() })));
adminRouter.put('/reward-config', validateBody(z.object({ rewards: z.record(z.any()) }).strip()), asyncHandler(async (req, res) => {
  const doc = await RewardConfig.findOneAndUpdate({ key: 'rewards' }, { value: req.body.rewards, updatedBy: uid(req) }, { upsert: true, new: true });
  ok(res, { rewards: doc.value });
}));

// Achievements & workout plans & challenges
const achievementSchema = z.object({
  key: z.string().min(1).max(80), title: z.string().min(1).max(120), description: z.string().max(1000).optional(),
  icon: z.string().max(100).optional(), category: z.string().max(60).optional(),
  criteria: z.object({ metric: z.string(), threshold: z.number().min(0) }),
  reward: z.object({ xp: z.number().int().min(0), coins: z.number().int().min(0) }).optional(),
  isPublished: z.boolean().optional(),
}).strip();
adminRouter.get('/achievements', asyncHandler(async (_req, res) => ok(res, { achievements: await Achievement.find().lean() })));
adminRouter.post('/achievements', validateBody(achievementSchema), asyncHandler(async (req, res) => ok(res, { achievement: await Achievement.create(req.body) }, 201)));
adminRouter.put('/achievements/:id', validateBody(achievementSchema.partial()), asyncHandler(async (req, res) => {
  const a = await Achievement.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!a) throw new HttpError(404, 'NOT_FOUND', 'Achievement not found');
  ok(res, { achievement: a });
}));
adminRouter.delete('/achievements/:id', asyncHandler(async (req, res) => {
  const a = await Achievement.findByIdAndDelete(req.params.id);
  if (!a) throw new HttpError(404, 'NOT_FOUND', 'Achievement not found');
  ok(res, { deleted: true });
}));

const planSchema = z.object({
  slug: z.string().max(80).optional(), title: z.string().min(1).max(160), description: z.string().max(2000).optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(), goal: z.string().max(80).optional(),
  equipment: z.array(z.string()).optional(), durationMinutes: z.number().int().min(1).max(600).optional(),
  isPublished: z.boolean().optional(),
  exercises: z.array(z.object({ name: z.string(), sets: z.number().optional(), reps: z.string().optional(), durationSeconds: z.number().optional(), restSeconds: z.number().optional(), instructions: z.string().optional(), muscleGroup: z.string().optional() })).optional(),
}).strip();
adminRouter.get('/workout-plans', asyncHandler(async (_req, res) => ok(res, { plans: await WorkoutPlan.find().lean() })));
adminRouter.post('/workout-plans', validateBody(planSchema), asyncHandler(async (req, res) => ok(res, { plan: await WorkoutPlan.create({ ...req.body, createdBy: uid(req) }) }, 201)));
adminRouter.put('/workout-plans/:id', validateBody(planSchema.partial()), asyncHandler(async (req, res) => {
  const p = await WorkoutPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!p) throw new HttpError(404, 'NOT_FOUND', 'Workout plan not found');
  ok(res, { plan: p });
}));
adminRouter.delete('/workout-plans/:id', asyncHandler(async (req, res) => {
  const p = await WorkoutPlan.findByIdAndDelete(req.params.id);
  if (!p) throw new HttpError(404, 'NOT_FOUND', 'Workout plan not found');
  ok(res, { deleted: true });
}));

// Broadcast notification (in-app; push delivery is a separate provider integration)
adminRouter.post('/notifications/broadcast', validateBody(z.object({
  title: z.string().min(1).max(160), body: z.string().max(1000).optional(), type: z.string().max(40).optional(),
}).strip()), asyncHandler(async (req, res) => {
  const users = await User.find({ isSuspended: { $ne: true } }).select('_id').lean();
  if (users.length) await Notification.insertMany(users.map((u: any) => ({ userId: u._id, title: req.body.title, body: req.body.body, type: req.body.type ?? 'broadcast' })));
  ok(res, { sent: users.length }, 201);
}));

// Suspicious / recent transactions
adminRouter.get('/transactions', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = {};
  if (req.query.suspicious === 'true') filter.suspicious = true;
  if (req.query.userId) filter.userId = req.query.userId;
  const [transactions, total] = await Promise.all([
    Transaction.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Transaction.countDocuments(filter),
  ]);
  ok(res, { transactions, page, limit, total });
}));
adminRouter.get('/transactions/suspicious', asyncHandler(async (req, res) => {
  // Heuristic view: very large earns + flagged rows. (Flagging job is out of scope.)
  const rows = await Transaction.find({ $or: [{ suspicious: true }, { type: 'earn', amount: { $gte: 1000 } }] }).sort({ createdAt: -1 }).limit(100).lean();
  ok(res, { transactions: rows });
}));
