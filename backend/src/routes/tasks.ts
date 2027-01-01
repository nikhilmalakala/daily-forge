import { Router } from 'express';
import { z } from 'zod';
import { Task, TaskCompletion } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, isDateKey, ok, pagination, todayKey, isDuplicateKey } from '../utils/http';
import { awardReward, rewardConfig } from '../services/rewards';
import { checkAchievements, touchStreak } from '../services/progress';

export const tasksRouter = Router();
const taskSchema = z.object({
  title: z.string().min(1).max(200), description: z.string().max(1000).optional(),
  category: z.enum(['productivity', 'fitness', 'health', 'study', 'personal', 'other']).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  recurrence: z.enum(['none', 'daily', 'weekly']).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), scheduledTime: z.string().max(10).optional(),
}).strip(); // xp/coins from client are stripped: rewards are server-side only

tasksRouter.get('/', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const date = isDateKey(req.query.date) ? req.query.date : todayKey();
  const filter: any = { userId: uid(req), isActive: true };
  if (req.query.category) filter.category = req.query.category;
  const [tasks, total, completions] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Task.countDocuments(filter),
    TaskCompletion.find({ userId: uid(req), date: { $in: [date, 'once'] } }).lean(),
  ]);
  const done = new Set(completions.map((c: any) => String(c.taskId)));
  ok(res, { tasks: tasks.map((t: any) => ({ ...t, completedToday: done.has(String(t._id)) })), page, limit, total, date });
}));
tasksRouter.post('/', validateBody(taskSchema), asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, userId: uid(req) });
  ok(res, { task }, 201);
}));
tasksRouter.get('/templates', asyncHandler(async (_req, res) => {
  ok(res, { templates: await Task.find({ isQuestTemplate: true, isActive: true }).lean() });
}));
tasksRouter.get('/:id', asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: uid(req) }).lean();
  if (!task) throw new HttpError(404, 'NOT_FOUND', 'Task not found');
  ok(res, { task });
}));
tasksRouter.put('/:id', validateBody(taskSchema.partial()), asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: uid(req) }, req.body, { new: true });
  if (!task) throw new HttpError(404, 'NOT_FOUND', 'Task not found');
  ok(res, { task });
}));
tasksRouter.delete('/:id', asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: uid(req) }, { isActive: false }, { new: true });
  if (!task) throw new HttpError(404, 'NOT_FOUND', 'Task not found');
  ok(res, { deleted: true });
}));

/** Complete a task. Idempotent: same task+period can only ever pay out once. */
tasksRouter.post('/:id/complete', validateBody(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }).strip()), asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: uid(req), isActive: true });
  if (!task) throw new HttpError(404, 'NOT_FOUND', 'Task not found');
  const date = req.body.date ?? todayKey();
  if (date > todayKey()) throw new HttpError(422, 'VALIDATION_ERROR', 'Cannot complete a task in the future');
  const period = task.recurrence === 'none' ? 'once' : task.recurrence === 'weekly' ? `week:${date.slice(0, 4)}-${weekOf(date)}` : date;
  const completionKey = `${uid(req)}:${task._id}:${period}`;
  const cfg = await rewardConfig();
  const reward = cfg.task[task.difficulty as 'easy' | 'medium' | 'hard'] ?? cfg.task.easy;
  let completion: any;
  try {
    completion = await TaskCompletion.create({
      userId: uid(req), taskId: task._id, date: period === 'once' ? 'once' : date,
      completionKey, xpAwarded: reward.xp, coinsAwarded: reward.coins,
    });
  } catch (err) {
    if (isDuplicateKey(err)) {
      const existing = await TaskCompletion.findOne({ completionKey }).lean();
      ok(res, { alreadyCompleted: true, completion: existing, reward: { xp: 0, coins: 0 } });
      return;
    }
    throw err;
  }
  const award = await awardReward(uid(req), reward, 'task', `task-completion:${completionKey}`);
  await touchStreak(uid(req), date);
  const achievementsUnlocked = await checkAchievements(uid(req));
  ok(res, { alreadyCompleted: award.alreadyClaimed, completion, reward: { xp: award.xp, coins: award.coins }, stats: award.stats, achievementsUnlocked });
}));
tasksRouter.get('/history/completions', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = { userId: uid(req) };
  if (isDateKey(req.query.from) || isDateKey(req.query.to)) filter.date = { ...(isDateKey(req.query.from) ? { $gte: req.query.from } : {}), ...(isDateKey(req.query.to) ? { $lte: req.query.to } : {}) };
  const [completions, total] = await Promise.all([
    TaskCompletion.find(filter).sort({ completedAt: -1 }).skip(skip).limit(limit).lean(), TaskCompletion.countDocuments(filter),
  ]);
  ok(res, { completions, page, limit, total });
}));
function weekOf(dateKey: string): number {
  const d = new Date(`${dateKey}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3);
  const first = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d.getTime() - first.getTime()) / 86400000 - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
}
