import { Achievement, FocusSession, Notification, StepRecord, Streak, TaskCompletion, UserAchievement, UserTheme, Wallet, WorkoutSession } from '../models';
import { awardReward } from './rewards';
import { todayKey } from '../utils/http';

/** Touch daily streak (UTC date keys). Returns streak doc. */
export async function touchStreak(userId: string, date = todayKey()) {
  const s = await Streak.findOneAndUpdate({ userId }, { $setOnInsert: { userId, currentStreak: 0, longestStreak: 0 } }, { upsert: true, new: true });
  if (s.lastActiveDate === date) return s;
  const yesterday = todayKey(new Date(Date.parse(date) - 86400000));
  s.currentStreak = s.lastActiveDate === yesterday ? s.currentStreak + 1 : 1;
  s.longestStreak = Math.max(s.longestStreak, s.currentStreak);
  s.lastActiveDate = date;
  await s.save();
  return s;
}

async function metricValue(userId: string, metric: string): Promise<number> {
  switch (metric) {
    case 'tasks_completed': return TaskCompletion.countDocuments({ userId });
    case 'workouts_completed': return WorkoutSession.countDocuments({ userId, status: 'completed' });
    case 'focus_sessions': return FocusSession.countDocuments({ userId, status: 'completed' });
    case 'themes_owned': return UserTheme.countDocuments({ userId });
    case 'total_steps': { const r = await StepRecord.aggregate([{ $match: { userId: new (await import('mongoose')).Types.ObjectId(userId) } }, { $group: { _id: null, total: { $sum: '$steps' } } }]); return r[0]?.total ?? 0; }
    case 'max_daily_steps': { const top = await StepRecord.findOne({ userId }).sort({ steps: -1 }).lean(); return top?.steps ?? 0; }
    case 'streak_days': { const s = await Streak.findOne({ userId }).lean(); return s?.longestStreak ?? 0; }
    case 'total_xp': { const w = await Wallet.findOne({ userId }).lean(); return w?.totalXp ?? 0; }
    default: return 0;
  }
}

/** Evaluate achievements; unlock + reward each at most once (unique user+achievement). */
export async function checkAchievements(userId: string): Promise<string[]> {
  const unlocked: string[] = [];
  const all = await Achievement.find({ isPublished: true }).lean();
  for (const a of all) {
    const criteria: any = a.criteria ?? {};
    if (!criteria.metric || !criteria.threshold) continue;
    if (await UserAchievement.exists({ userId, achievementId: a._id })) continue;
    const value = await metricValue(userId, criteria.metric);
    if (value < criteria.threshold) continue;
    try {
      await UserAchievement.create({ userId, achievementId: a._id, xpAwarded: a.reward?.xp ?? 0, coinsAwarded: a.reward?.coins ?? 0 });
    } catch { continue; } // duplicate -> already unlocked concurrently
    await awardReward(userId, { xp: a.reward?.xp ?? 0, coins: a.reward?.coins ?? 0 }, 'achievement', `achievement:${userId}:${a.key}`);
    await Notification.create({ userId, title: 'Achievement unlocked', body: a.title, type: 'achievement', data: { achievementKey: a.key } }).catch(() => undefined);
    unlocked.push(a.key);
  }
  return unlocked;
}
