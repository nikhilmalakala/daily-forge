import { Router } from 'express';
import { z } from 'zod';
import { WorkoutPlan, WorkoutSession } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, ok, pagination, todayKey } from '../utils/http';
import { awardReward, rewardConfig } from '../services/rewards';
import { checkAchievements, touchStreak } from '../services/progress';

export const workoutsRouter = Router();
workoutsRouter.get('/plans', asyncHandler(async (req, res) => {
  const filter: any = { isPublished: true };
  if (req.query.level) filter.level = req.query.level;
  if (req.query.goal) filter.goal = req.query.goal;
  ok(res, { plans: await WorkoutPlan.find(filter).sort({ createdAt: 1 }).lean() });
}));
workoutsRouter.get('/plans/:id', asyncHandler(async (req, res) => {
  const plan = await WorkoutPlan.findOne({ $or: [{ _id: req.params.id.length === 24 ? req.params.id : undefined }, { slug: req.params.id }], isPublished: true }).lean();
  if (!plan) throw new HttpError(404, 'NOT_FOUND', 'Workout plan not found');
  ok(res, { plan });
}));
workoutsRouter.post('/sessions', validateBody(z.object({ planId: z.string().optional(), title: z.string().max(200).optional() }).strip()), asyncHandler(async (req, res) => {
  let title = req.body.title;
  if (req.body.planId) {
    const plan = await WorkoutPlan.findById(req.body.planId).lean();
    if (!plan) throw new HttpError(404, 'NOT_FOUND', 'Workout plan not found');
    title = title ?? plan.title;
  }
  const session = await WorkoutSession.create({ userId: uid(req), planId: req.body.planId, title: title ?? 'Workout', status: 'active', date: todayKey() });
  ok(res, { session }, 201);
}));
async function ownSession(req: any) {
  const s = await WorkoutSession.findOne({ _id: req.params.id, userId: uid(req) });
  if (!s) throw new HttpError(404, 'NOT_FOUND', 'Workout session not found');
  return s;
}
workoutsRouter.post('/sessions/:id/pause', asyncHandler(async (req, res) => {
  const s = await ownSession(req);
  if (s.status !== 'active') throw new HttpError(409, 'INVALID_STATE', `Cannot pause a ${s.status} session`);
  s.status = 'paused'; s.pausedAt = new Date(); await s.save();
  ok(res, { session: s });
}));
workoutsRouter.post('/sessions/:id/resume', asyncHandler(async (req, res) => {
  const s = await ownSession(req);
  if (s.status !== 'paused') throw new HttpError(409, 'INVALID_STATE', `Cannot resume a ${s.status} session`);
  s.status = 'active'; s.pausedAt = undefined; await s.save();
  ok(res, { session: s });
}));
/** Complete/finish (aliases). Reward paid once per session. */
const finish = asyncHandler(async (req, res) => {
  const s = await ownSession(req);
  if (s.status === 'completed') { ok(res, { session: s, alreadyCompleted: true, reward: { xp: 0, coins: 0 } }); return; }
  if (s.status === 'abandoned') throw new HttpError(409, 'INVALID_STATE', 'Session was abandoned');
  const body = z.object({ exercisesCompleted: z.array(z.string().max(120)).max(100).optional(), activeSeconds: z.number().int().min(0).max(86400).optional() }).strip().parse(req.body ?? {});
  s.status = 'completed'; s.completedAt = new Date();
  if (body.exercisesCompleted) s.exercisesCompleted = body.exercisesCompleted;
  if (body.activeSeconds !== undefined) s.activeSeconds = body.activeSeconds;
  const cfg = await rewardConfig();
  s.xpAwarded = cfg.workout.xp; s.coinsAwarded = cfg.workout.coins;
  await s.save();
  const award = await awardReward(uid(req), cfg.workout, 'workout', `workout-session:${s._id}`);
  await touchStreak(uid(req));
  const achievementsUnlocked = await checkAchievements(uid(req));
  ok(res, { session: s, alreadyCompleted: award.alreadyClaimed, reward: { xp: award.xp, coins: award.coins }, stats: award.stats, achievementsUnlocked });
});
workoutsRouter.post('/sessions/:id/complete', finish);
workoutsRouter.post('/sessions/:id/finish', finish);
workoutsRouter.post('/sessions/:id/abandon', asyncHandler(async (req, res) => {
  const s = await ownSession(req);
  if (s.status === 'completed') throw new HttpError(409, 'INVALID_STATE', 'Session already completed');
  s.status = 'abandoned'; await s.save();
  ok(res, { session: s });
}));
workoutsRouter.get('/sessions', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = { userId: uid(req) };
  if (req.query.status) filter.status = req.query.status;
  const [sessions, total] = await Promise.all([
    WorkoutSession.find(filter).sort({ startedAt: -1 }).skip(skip).limit(limit).lean(), WorkoutSession.countDocuments(filter),
  ]);
  ok(res, { sessions, page, limit, total });
}));
workoutsRouter.get('/history', asyncHandler(async (req, res) => {
  const sessions = await WorkoutSession.find({ userId: uid(req), status: 'completed' }).sort({ completedAt: -1 }).limit(100).lean();
  ok(res, { sessions, totalCompleted: sessions.length });
}));
