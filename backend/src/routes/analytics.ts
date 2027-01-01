import { Router } from 'express';
import mongoose from 'mongoose';
import { Experience, FocusSession, HealthRecord, StepRecord, Streak, Task, TaskCompletion, Transaction, UserAchievement, UserTheme, WorkoutSession } from '../models';
import { uid } from '../middleware/auth';
import { asyncHandler, isDateKey, ok, todayKey } from '../utils/http';
import { statsFor } from '../services/rewards';

export const analyticsRouter = Router();
function range(req: any): { from: string; to: string } {
  const to = isDateKey(req.query.to) ? req.query.to : todayKey();
  const from = isDateKey(req.query.from) ? req.query.from : todayKey(new Date(Date.parse(to) - 29 * 86400000));
  return { from, to };
}
const oid = (id: string) => new mongoose.Types.ObjectId(id);

analyticsRouter.get('/productivity', asyncHandler(async (req, res) => {
  const { from, to } = range(req);
  const [completions, activeTasks, focus] = await Promise.all([
    TaskCompletion.find({ userId: uid(req), date: { $gte: from, $lte: to } }).lean(),
    Task.countDocuments({ userId: uid(req), isActive: true }),
    FocusSession.find({ userId: uid(req), status: 'completed', date: { $gte: from, $lte: to } }).lean(),
  ]);
  const byDate: Record<string, number> = {};
  for (const c of completions as any[]) byDate[c.date] = (byDate[c.date] ?? 0) + 1;
  ok(res, {
    range: { from, to }, tasksCompleted: completions.length, activeTasks,
    focusSessions: focus.length, focusMinutes: (focus as any[]).reduce((s, f) => s + (f.actualMinutes ?? 0), 0),
    completionsByDate: byDate,
  });
}));
analyticsRouter.get('/fitness', asyncHandler(async (req, res) => {
  const { from, to } = range(req);
  const [steps, workouts, health] = await Promise.all([
    StepRecord.find({ userId: uid(req), date: { $gte: from, $lte: to } }).sort({ date: 1 }).lean(),
    WorkoutSession.find({ userId: uid(req), status: 'completed', date: { $gte: from, $lte: to } }).lean(),
    HealthRecord.find({ userId: uid(req), date: { $gte: from, $lte: to } }).sort({ date: 1 }).lean(),
  ]);
  const stepsByDate: Record<string, number> = {};
  for (const s of steps as any[]) stepsByDate[s.date] = Math.max(stepsByDate[s.date] ?? 0, s.steps);
  const totalSteps = Object.values(stepsByDate).reduce((a, b) => a + b, 0);
  ok(res, {
    range: { from, to }, totalSteps, avgDailySteps: Object.keys(stepsByDate).length ? Math.round(totalSteps / Object.keys(stepsByDate).length) : 0,
    stepsByDate, workoutsCompleted: workouts.length,
    weightHistory: (health as any[]).filter((h) => h.weightKg).map((h) => ({ date: h.date, weightKg: h.weightKg, bmi: h.bmi })),
  });
}));
analyticsRouter.get('/game', asyncHandler(async (req, res) => {
  const [stats, streak, achievements, themes, xpAgg, coinAgg] = await Promise.all([
    statsFor(uid(req)), Streak.findOne({ userId: uid(req) }).lean(),
    UserAchievement.countDocuments({ userId: uid(req) }), UserTheme.countDocuments({ userId: uid(req) }),
    Experience.aggregate([{ $match: { userId: oid(uid(req)) } }, { $group: { _id: '$source', xp: { $sum: '$amount' } } }]),
    Transaction.aggregate([{ $match: { userId: oid(uid(req)) } }, { $group: { _id: '$type', amount: { $sum: '$amount' }, count: { $sum: 1 } } }]),
  ]);
  ok(res, { stats, streak: streak ?? { currentStreak: 0, longestStreak: 0 }, achievementsUnlocked: achievements, themesOwned: themes, xpBySource: xpAgg, coinsByType: coinAgg });
}));
analyticsRouter.get('/overview', asyncHandler(async (req, res) => {
  const { from, to } = range(req);
  const [stats, tasksCompleted, workouts, focus] = await Promise.all([
    statsFor(uid(req)),
    TaskCompletion.countDocuments({ userId: uid(req), date: { $gte: from, $lte: to } }),
    WorkoutSession.countDocuments({ userId: uid(req), status: 'completed', date: { $gte: from, $lte: to } }),
    FocusSession.countDocuments({ userId: uid(req), status: 'completed', date: { $gte: from, $lte: to } }),
  ]);
  ok(res, { range: { from, to }, stats, tasksCompleted, workoutsCompleted: workouts, focusSessions: focus });
}));
