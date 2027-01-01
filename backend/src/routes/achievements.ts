import { Router } from 'express';
import { Achievement, Challenge, Streak, UserAchievement, UserChallenge } from '../models';
import { uid } from '../middleware/auth';
import { asyncHandler, HttpError, ok, todayKey } from '../utils/http';
import { awardReward, rewardConfig } from '../services/rewards';
import { checkAchievements } from '../services/progress';

export const achievementsRouter = Router();
achievementsRouter.get('/', asyncHandler(async (req, res) => {
  const [all, mine] = await Promise.all([
    Achievement.find({ isPublished: true }).lean(),
    UserAchievement.find({ userId: uid(req) }).lean(),
  ]);
  const unlocked = new Map(mine.map((m: any) => [String(m.achievementId), m]));
  ok(res, {
    achievements: all.map((a: any) => ({ ...a, unlocked: unlocked.has(String(a._id)), unlockedAt: unlocked.get(String(a._id))?.unlockedAt ?? null })),
    unlockedCount: mine.length, total: all.length,
  });
}));
achievementsRouter.post('/check', asyncHandler(async (req, res) => {
  ok(res, { unlocked: await checkAchievements(uid(req)) });
}));

export const streaksRouter = Router();
function periodKey(type: string, date = todayKey()): string {
  if (type === 'daily') return date;
  const d = new Date(`${date}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); // Monday
  return `week:${d.toISOString().slice(0, 10)}`;
}
streaksRouter.get('/', asyncHandler(async (req, res) => {
  const s = await Streak.findOne({ userId: uid(req) }).lean();
  ok(res, { streak: s ?? { currentStreak: 0, longestStreak: 0, lastActiveDate: null } });
}));
streaksRouter.get('/challenges', asyncHandler(async (req, res) => {
  const [challenges, mine] = await Promise.all([
    Challenge.find({ isPublished: true }).lean(),
    UserChallenge.find({ userId: uid(req) }).lean(),
  ]);
  ok(res, {
    challenges: challenges.map((c: any) => {
      const pk = periodKey(c.type);
      const row = mine.find((m: any) => String(m.challengeId) === String(c._id) && m.periodKey === pk);
      return { ...c, periodKey: pk, progress: row?.progress ?? 0, claimed: !!row?.claimedAt };
    }),
  });
}));
streaksRouter.post('/challenges/:id/progress', asyncHandler(async (req, res) => {
  const c = await Challenge.findOne({ $or: [{ key: req.params.id }, ...(req.params.id.length === 24 ? [{ _id: req.params.id }] : [])], isPublished: true });
  if (!c) throw new HttpError(404, 'NOT_FOUND', 'Challenge not found');
  const amount = Math.max(0, Math.min(100000, Number(req.body?.amount ?? 1) || 0));
  const row = await UserChallenge.findOneAndUpdate(
    { userId: uid(req), challengeId: c._id, periodKey: periodKey(c.type) },
    { $inc: { progress: amount }, $setOnInsert: { userId: uid(req), challengeId: c._id, periodKey: periodKey(c.type) } },
    { upsert: true, new: true },
  );
  ok(res, { challenge: c, progress: row.progress, target: c.target, completed: (c.target ?? 0) > 0 && row.progress >= (c.target ?? 0) });
}));
streaksRouter.post('/challenges/:id/claim', asyncHandler(async (req, res) => {
  const c = await Challenge.findOne({ $or: [{ key: req.params.id }, ...(req.params.id.length === 24 ? [{ _id: req.params.id }] : [])], isPublished: true });
  if (!c) throw new HttpError(404, 'NOT_FOUND', 'Challenge not found');
  const pk = periodKey(c.type);
  const row = await UserChallenge.findOne({ userId: uid(req), challengeId: c._id, periodKey: pk });
  if (!row || (c.target ?? 0) <= 0 || row.progress < (c.target ?? 0)) throw new HttpError(422, 'CHALLENGE_INCOMPLETE', 'Challenge target not reached');
  if (row.claimedAt) { ok(res, { alreadyClaimed: true, reward: { xp: 0, coins: 0 } }); return; }
  const cfg = await rewardConfig();
  const reward = c.reward?.xp !== undefined ? { xp: c.reward.xp, coins: c.reward.coins } : cfg.weeklyChallenge;
  // Atomic claim flag first: only the request that flips claimedAt pays out.
  const claimed = await UserChallenge.findOneAndUpdate(
    { _id: row._id, claimedAt: { $exists: false } },
    { claimedAt: new Date(), xpAwarded: reward.xp, coinsAwarded: reward.coins }, { new: true },
  );
  if (!claimed) { ok(res, { alreadyClaimed: true, reward: { xp: 0, coins: 0 } }); return; }
  const award = await awardReward(uid(req), reward, 'challenge', `challenge:${uid(req)}:${c._id}:${pk}`);
  ok(res, { alreadyClaimed: award.alreadyClaimed, reward: { xp: award.xp, coins: award.coins }, stats: award.stats });
}));
