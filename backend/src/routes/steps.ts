import { Router } from 'express';
import { z } from 'zod';
import { StepMilestoneClaim, StepRecord } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, isDateKey, ok, pagination, todayKey, isDuplicateKey } from '../utils/http';
import { awardReward, rewardConfig } from '../services/rewards';
import { checkAchievements, touchStreak } from '../services/progress';

export const stepsRouter = Router();
const syncSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  steps: z.number().int().min(0).max(200000),
  source: z.enum(['health_connect', 'google_fit', 'device', 'other']).default('health_connect'),
  distanceMeters: z.number().min(0).optional(), calories: z.number().min(0).optional(),
}).strip();
const manualSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  steps: z.number().int().min(0).max(200000),
}).strip();

async function upsertSteps(userId: string, date: string, steps: number, source: string, verified: boolean, extra: any = {}) {
  if (date > todayKey()) throw new HttpError(422, 'VALIDATION_ERROR', 'Cannot log steps in the future');
  // Dedup by (user,date,source); a sync never lowers an already-recorded count for that source.
  const existing = await StepRecord.findOne({ userId, date, source });
  if (existing) {
    if (steps > existing.steps) { existing.steps = steps; Object.assign(existing, extra); await existing.save(); }
    return existing;
  }
  try { return await StepRecord.create({ userId, date, steps, source, verified, ...extra }); }
  catch (e) { if (isDuplicateKey(e)) return StepRecord.findOne({ userId, date, source }); throw e; }
}
async function dayTotal(userId: string, date: string): Promise<{ total: number; verifiedTotal: number }> {
  const rows = await StepRecord.find({ userId, date }).lean();
  // Verified device data wins over manual to avoid double counting the same walk.
  const verifiedTotal = rows.filter((r: any) => r.verified).reduce((m: number, r: any) => Math.max(m, r.steps), 0);
  const manual = rows.filter((r: any) => !r.verified).reduce((m: number, r: any) => Math.max(m, r.steps), 0);
  return { total: Math.max(verifiedTotal, manual), verifiedTotal };
}

/** Sync verified steps from Health Connect / Google Fit / device (client-attested; see README limitation). */
stepsRouter.post('/sync', validateBody(syncSchema), asyncHandler(async (req, res) => {
  const date = req.body.date ?? todayKey();
  const record = await upsertSteps(uid(req), date, req.body.steps, req.body.source, true, { distanceMeters: req.body.distanceMeters, calories: req.body.calories });
  ok(res, { record, ...(await dayTotal(uid(req), date)), date });
}));
stepsRouter.post('/manual', validateBody(manualSchema), asyncHandler(async (req, res) => {
  const date = req.body.date ?? todayKey();
  const record = await upsertSteps(uid(req), date, req.body.steps, 'manual', false);
  ok(res, { record, ...(await dayTotal(uid(req), date)), date }, 201);
}));
stepsRouter.get('/', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = { userId: uid(req) };
  if (isDateKey(req.query.from) || isDateKey(req.query.to)) filter.date = { ...(isDateKey(req.query.from) ? { $gte: req.query.from } : {}), ...(isDateKey(req.query.to) ? { $lte: req.query.to } : {}) };
  if (req.query.verified !== undefined) filter.verified = req.query.verified === 'true';
  const [records, total] = await Promise.all([
    StepRecord.find(filter).sort({ date: -1 }).skip(skip).limit(limit).lean(), StepRecord.countDocuments(filter),
  ]);
  const date = isDateKey(req.query.date) ? req.query.date : todayKey();
  ok(res, { records, page, limit, total, today: { date, ...(await dayTotal(uid(req), date)) } });
}));
stepsRouter.get('/milestones', asyncHandler(async (req, res) => {
  const date = isDateKey(req.query.date) ? req.query.date : todayKey();
  const cfg = await rewardConfig();
  const { total } = await dayTotal(uid(req), date);
  const claims = await StepMilestoneClaim.find({ userId: uid(req), date }).lean();
  const claimed = new Set(claims.map((c: any) => c.milestoneSteps));
  ok(res, {
    date, totalSteps: total,
    milestones: cfg.stepMilestones.map((m) => ({ steps: m.steps, reward: m.reward, achieved: total >= m.steps, claimed: claimed.has(m.steps) })),
  });
}));
/** Claim all achieved, unclaimed milestones for a day. Each milestone pays once per day. */
stepsRouter.post('/milestones/claim', validateBody(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }).strip()), asyncHandler(async (req, res) => {
  const date = req.body.date ?? todayKey();
  const cfg = await rewardConfig();
  const { total } = await dayTotal(uid(req), date);
  const claimedNow: any[] = []; let xp = 0; let coins = 0; let stats: any;
  for (const m of cfg.stepMilestones.filter((x) => total >= x.steps)) {
    try {
      await StepMilestoneClaim.create({ userId: uid(req), date, milestoneSteps: m.steps, xpAwarded: m.reward.xp, coinsAwarded: m.reward.coins });
    } catch (e) { if (isDuplicateKey(e)) continue; throw e; }
    const award = await awardReward(uid(req), m.reward, 'step_milestone', `step-milestone:${uid(req)}:${date}:${m.steps}`);
    xp += award.xp; coins += award.coins; stats = award.stats;
    claimedNow.push({ steps: m.steps, reward: m.reward });
  }
  if (claimedNow.length) { await touchStreak(uid(req), date); }
  const achievementsUnlocked = claimedNow.length ? await checkAchievements(uid(req)) : [];
  ok(res, { date, totalSteps: total, claimed: claimedNow, reward: { xp, coins }, stats, achievementsUnlocked });
}));
