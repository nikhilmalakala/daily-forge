import { Router } from 'express';
import { z } from 'zod';
import { CalendarEntry, FocusSession, JournalEntry, SleepLog, WaterLog } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, isDateKey, ok, pagination, todayKey, isDuplicateKey } from '../utils/http';
import { awardReward, rewardConfig } from '../services/rewards';
import { checkAchievements, touchStreak } from '../services/progress';

export const focusRouter = Router();
const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// --- Focus / pomodoro / study / reading ---
focusRouter.post('/sessions', validateBody(z.object({
  type: z.enum(['pomodoro', 'study', 'reading']).default('pomodoro'),
  title: z.string().max(200).optional(), plannedMinutes: z.number().int().min(1).max(600).optional(),
}).strip()), asyncHandler(async (req, res) => {
  const session = await FocusSession.create({ ...req.body, userId: uid(req), status: 'active', date: todayKey() });
  ok(res, { session }, 201);
}));
async function ownFocus(req: any) {
  const s = await FocusSession.findOne({ _id: req.params.id, userId: uid(req) });
  if (!s) throw new HttpError(404, 'NOT_FOUND', 'Focus session not found');
  return s;
}
focusRouter.post('/sessions/:id/pause', asyncHandler(async (req, res) => {
  const s = await ownFocus(req);
  if (s.status !== 'active') throw new HttpError(409, 'INVALID_STATE', `Cannot pause a ${s.status} session`);
  s.status = 'paused'; await s.save(); ok(res, { session: s });
}));
focusRouter.post('/sessions/:id/resume', asyncHandler(async (req, res) => {
  const s = await ownFocus(req);
  if (s.status !== 'paused') throw new HttpError(409, 'INVALID_STATE', `Cannot resume a ${s.status} session`);
  s.status = 'active'; await s.save(); ok(res, { session: s });
}));
focusRouter.post('/sessions/:id/complete', validateBody(z.object({ actualMinutes: z.number().int().min(0).max(1440).optional() }).strip()), asyncHandler(async (req, res) => {
  const s = await ownFocus(req);
  if (s.status === 'completed') { ok(res, { session: s, alreadyCompleted: true, reward: { xp: 0, coins: 0 } }); return; }
  if (s.status === 'abandoned') throw new HttpError(409, 'INVALID_STATE', 'Session was abandoned');
  s.status = 'completed'; s.completedAt = new Date();
  s.actualMinutes = req.body.actualMinutes ?? s.plannedMinutes ?? 25;
  const cfg = await rewardConfig();
  s.xpAwarded = cfg.focusSession.xp; s.coinsAwarded = cfg.focusSession.coins;
  await s.save();
  const award = await awardReward(uid(req), cfg.focusSession, 'focus', `focus-session:${s._id}`);
  await touchStreak(uid(req));
  ok(res, { session: s, alreadyCompleted: award.alreadyClaimed, reward: { xp: award.xp, coins: award.coins }, stats: award.stats, achievementsUnlocked: await checkAchievements(uid(req)) });
}));
focusRouter.get('/sessions', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const filter: any = { userId: uid(req) };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.status) filter.status = req.query.status;
  const [sessions, total] = await Promise.all([FocusSession.find(filter).sort({ startedAt: -1 }).skip(skip).limit(limit).lean(), FocusSession.countDocuments(filter)]);
  ok(res, { sessions, page, limit, total });
}));

// --- Journal (reward once per day) ---
focusRouter.post('/journal', validateBody(z.object({
  date: dateStr.optional(), title: z.string().max(200).optional(),
  content: z.string().min(1).max(10000), mood: z.string().max(40).optional(),
  gratitude: z.array(z.string().max(200)).max(10).optional(),
}).strip()), asyncHandler(async (req, res) => {
  const date = req.body.date ?? todayKey();
  const entry = await JournalEntry.create({ ...req.body, date, userId: uid(req) });
  const cfg = await rewardConfig();
  const award = await awardReward(uid(req), cfg.journal, 'journal', `journal:${uid(req)}:${date}`);
  await touchStreak(uid(req), date);
  ok(res, { entry, reward: { xp: award.xp, coins: award.coins }, stats: award.stats }, 201);
}));
focusRouter.get('/journal', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const [entries, total] = await Promise.all([
    JournalEntry.find({ userId: uid(req) }).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    JournalEntry.countDocuments({ userId: uid(req) }),
  ]);
  ok(res, { entries, page, limit, total });
}));
focusRouter.delete('/journal/:id', asyncHandler(async (req, res) => {
  const e = await JournalEntry.findOneAndDelete({ _id: req.params.id, userId: uid(req) });
  if (!e) throw new HttpError(404, 'NOT_FOUND', 'Journal entry not found');
  ok(res, { deleted: true });
}));

// --- Water (goal reward once per day) ---
focusRouter.post('/water', validateBody(z.object({ date: dateStr.optional(), amountMl: z.number().int().min(1).max(5000), goalMl: z.number().int().min(500).max(10000).optional() }).strip()), asyncHandler(async (req, res) => {
  const date = req.body.date ?? todayKey();
  const log = await WaterLog.create({ userId: uid(req), date, amountMl: req.body.amountMl, goalMl: req.body.goalMl ?? 2500 });
  const rows = await WaterLog.find({ userId: uid(req), date }).lean();
  const totalMl = rows.reduce((s: number, r: any) => s + r.amountMl, 0);
  const goalMl = req.body.goalMl ?? 2500;
  let reward = { xp: 0, coins: 0 }; let stats: any;
  if (totalMl >= goalMl) {
    const cfg = await rewardConfig();
    const award = await awardReward(uid(req), cfg.waterGoal, 'water_goal', `water-goal:${uid(req)}:${date}`);
    reward = { xp: award.xp, coins: award.coins }; stats = award.stats;
  }
  ok(res, { log, date, totalMl, goalMl, goalReached: totalMl >= goalMl, reward, stats }, 201);
}));
focusRouter.get('/water', asyncHandler(async (req, res) => {
  const date = isDateKey(req.query.date) ? req.query.date : todayKey();
  const rows = await WaterLog.find({ userId: uid(req), date }).lean();
  ok(res, { date, logs: rows, totalMl: rows.reduce((s: number, r: any) => s + r.amountMl, 0), goalMl: rows[0]?.goalMl ?? 2500 });
}));

// --- Sleep (reward once per day) ---
focusRouter.post('/sleep', validateBody(z.object({
  date: dateStr.optional(), bedTime: z.string().max(10).optional(), wakeTime: z.string().max(10).optional(),
  durationMinutes: z.number().int().min(0).max(1440).optional(), quality: z.number().int().min(1).max(5).optional(),
}).strip()), asyncHandler(async (req, res) => {
  const date = req.body.date ?? todayKey();
  let duration = req.body.durationMinutes;
  if (duration === undefined && req.body.bedTime && req.body.wakeTime) {
    const [bh, bm] = req.body.bedTime.split(':').map(Number); const [wh, wm] = req.body.wakeTime.split(':').map(Number);
    duration = ((wh * 60 + wm) - (bh * 60 + bm) + 1440) % 1440;
  }
  let log: any;
  try { log = await SleepLog.create({ ...req.body, date, durationMinutes: duration, userId: uid(req) }); }
  catch (e) {
    if (!isDuplicateKey(e)) throw e;
    log = await SleepLog.findOneAndUpdate({ userId: uid(req), date }, { ...req.body, durationMinutes: duration }, { new: true });
  }
  const cfg = await rewardConfig();
  const award = await awardReward(uid(req), cfg.sleepLog, 'sleep_log', `sleep:${uid(req)}:${date}`);
  ok(res, { log, reward: { xp: award.xp, coins: award.coins }, stats: award.stats }, 201);
}));
focusRouter.get('/sleep', asyncHandler(async (req, res) => {
  const { limit, skip, page } = pagination(req);
  const [logs, total] = await Promise.all([
    SleepLog.find({ userId: uid(req) }).sort({ date: -1 }).skip(skip).limit(limit).lean(),
    SleepLog.countDocuments({ userId: uid(req) }),
  ]);
  ok(res, { logs, page, limit, total });
}));

// --- Calendar entries ---
focusRouter.post('/calendar', validateBody(z.object({
  date: dateStr, title: z.string().min(1).max(200), type: z.string().max(40).optional(),
  startTime: z.string().max(10).optional(), endTime: z.string().max(10).optional(),
  notes: z.string().max(1000).optional(), relatedId: z.string().max(100).optional(),
}).strip()), asyncHandler(async (req, res) => {
  ok(res, { entry: await CalendarEntry.create({ ...req.body, userId: uid(req) }) }, 201);
}));
focusRouter.get('/calendar', asyncHandler(async (req, res) => {
  const filter: any = { userId: uid(req) };
  if (isDateKey(req.query.from) || isDateKey(req.query.to)) filter.date = { ...(isDateKey(req.query.from) ? { $gte: req.query.from } : {}), ...(isDateKey(req.query.to) ? { $lte: req.query.to } : {}) };
  else if (isDateKey(req.query.date)) filter.date = req.query.date;
  ok(res, { entries: await CalendarEntry.find(filter).sort({ date: 1, startTime: 1 }).limit(500).lean() });
}));
focusRouter.delete('/calendar/:id', asyncHandler(async (req, res) => {
  const e = await CalendarEntry.findOneAndDelete({ _id: req.params.id, userId: uid(req) });
  if (!e) throw new HttpError(404, 'NOT_FOUND', 'Calendar entry not found');
  ok(res, { deleted: true });
}));
