import mongoose, { Schema, type Model } from 'mongoose';
const { ObjectId } = Schema.Types;
const opts = { timestamps: true } as const;
const userRef = { type: ObjectId, ref: 'User', required: true, index: true };

export const User = mongoose.model('User', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30, index: true },
  passwordHash: { type: String, select: false },
  googleId: { type: String, unique: true, sparse: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
  avatar: String, age: { type: Number, min: 5, max: 120 },
  heightCm: { type: Number, min: 50, max: 300 }, weightKg: { type: Number, min: 10, max: 500 },
  fitnessExperience: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
  fitnessGoals: [String], equipment: [String], location: String,
  workoutDays: [String], wakeTime: String, sleepTime: String,
  productivityGoals: [String], onboardingCompleted: { type: Boolean, default: false },
  activeTheme: { type: ObjectId, ref: 'Theme' },
  notificationPreferences: { type: Object, default: { taskReminders: true, workoutReminders: true, streakReminders: true, marketing: false } },
  pushTokens: [{ token: String, platform: String, updatedAt: Date }],
  resetTokenHash: { type: String, select: false }, resetTokenExpiresAt: Date,
  isSuspended: { type: Boolean, default: false },
}, opts));

export const Wallet = mongoose.model('Wallet', new Schema({
  userId: { ...userRef, unique: true },
  coins: { type: Number, default: 0, min: 0 }, totalXp: { type: Number, default: 0, min: 0 },
  lifetimeCoinsEarned: { type: Number, default: 0 }, lifetimeCoinsSpent: { type: Number, default: 0 },
}, opts));

/** Coin ledger. Unique `reference` is the idempotency / duplicate-claim guard. */
export const Transaction = mongoose.model('Transaction', new Schema({
  userId: userRef, type: { type: String, enum: ['earn', 'spend', 'refund', 'admin_adjust'], required: true },
  amount: { type: Number, required: true }, balanceAfter: Number,
  source: { type: String, required: true, index: true }, reference: { type: String, required: true, unique: true },
  metadata: Object, suspicious: { type: Boolean, default: false, index: true },
}, opts));
Transaction.schema.index({ userId: 1, createdAt: -1 });

export const Experience = mongoose.model('Experience', new Schema({
  userId: userRef, amount: { type: Number, required: true },
  source: { type: String, required: true }, reference: { type: String, required: true, unique: true },
  totalXpAfter: Number,
}, opts));
Experience.schema.index({ userId: 1, createdAt: -1 });

export const IdempotencyKey = mongoose.model('IdempotencyKey', new Schema({
  userId: userRef, key: { type: String, required: true }, route: { type: String, required: true },
  statusCode: Number, response: Object,
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 3600 * 1000), expires: 0 },
}, opts));
IdempotencyKey.schema.index({ userId: 1, key: 1, route: 1 }, { unique: true });

export const Task = mongoose.model('Task', new Schema({
  userId: userRef, title: { type: String, required: true, trim: true, maxlength: 200 },
  description: String, category: { type: String, default: 'productivity' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  recurrence: { type: String, enum: ['none', 'daily', 'weekly'], default: 'daily' },
  dueDate: String, scheduledTime: String, isActive: { type: Boolean, default: true },
  isQuestTemplate: { type: Boolean, default: false }, templateKey: { type: String, sparse: true, unique: true },
}, opts));
Task.schema.index({ userId: 1, isActive: 1, createdAt: -1 });

export const TaskCompletion = mongoose.model('TaskCompletion', new Schema({
  userId: userRef, taskId: { type: ObjectId, ref: 'Task', required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD (UTC) or 'once'
  completionKey: { type: String, required: true, unique: true },
  xpAwarded: Number, coinsAwarded: Number, completedAt: { type: Date, default: Date.now },
}, opts));
TaskCompletion.schema.index({ userId: 1, date: -1 });

export const StepRecord = mongoose.model('StepRecord', new Schema({
  userId: userRef, date: { type: String, required: true },
  steps: { type: Number, required: true, min: 0, max: 200000 },
  source: { type: String, enum: ['health_connect', 'google_fit', 'device', 'manual', 'other'], required: true },
  verified: { type: Boolean, default: false }, // manual entries are never verified
  distanceMeters: Number, calories: Number,
}, opts));
StepRecord.schema.index({ userId: 1, date: 1, source: 1 }, { unique: true }); // dedup date+source
StepRecord.schema.index({ userId: 1, date: -1 });

export const StepMilestoneClaim = mongoose.model('StepMilestoneClaim', new Schema({
  userId: userRef, date: { type: String, required: true }, milestoneSteps: { type: Number, required: true },
  xpAwarded: Number, coinsAwarded: Number,
}, opts));
StepMilestoneClaim.schema.index({ userId: 1, date: 1, milestoneSteps: 1 }, { unique: true });

export const HealthRecord = mongoose.model('HealthRecord', new Schema({
  userId: userRef, date: { type: String, required: true },
  weightKg: Number, waistCm: Number, heightCm: Number, bmi: Number,
  bmiClassification: String, note: String,
}, opts));
HealthRecord.schema.index({ userId: 1, date: -1 });

export const WorkoutPlan = mongoose.model('WorkoutPlan', new Schema({
  slug: { type: String, unique: true, sparse: true }, title: { type: String, required: true },
  description: String, level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  goal: String, equipment: [String], durationMinutes: Number, isPublished: { type: Boolean, default: true, index: true },
  createdBy: { type: ObjectId, ref: 'User' },
  exercises: [{ name: { type: String, required: true }, sets: Number, reps: String, durationSeconds: Number, restSeconds: Number, instructions: String, muscleGroup: String }],
}, opts));

export const WorkoutSession = mongoose.model('WorkoutSession', new Schema({
  userId: userRef, planId: { type: ObjectId, ref: 'WorkoutPlan' }, title: String,
  status: { type: String, enum: ['active', 'paused', 'completed', 'abandoned'], default: 'active', index: true },
  startedAt: { type: Date, default: Date.now }, pausedAt: Date, completedAt: Date,
  activeSeconds: { type: Number, default: 0 }, exercisesCompleted: [String],
  xpAwarded: Number, coinsAwarded: Number, date: { type: String, index: true },
}, opts));
WorkoutSession.schema.index({ userId: 1, startedAt: -1 });

export const Achievement = mongoose.model('Achievement', new Schema({
  key: { type: String, required: true, unique: true }, title: { type: String, required: true },
  description: String, icon: String, category: String,
  criteria: { type: Object, required: true }, // { metric, threshold }
  reward: { xp: { type: Number, default: 0 }, coins: { type: Number, default: 0 } },
  isPublished: { type: Boolean, default: true },
}, opts));

export const UserAchievement = mongoose.model('UserAchievement', new Schema({
  userId: userRef, achievementId: { type: ObjectId, ref: 'Achievement', required: true },
  unlockedAt: { type: Date, default: Date.now }, xpAwarded: Number, coinsAwarded: Number,
}, opts));
UserAchievement.schema.index({ userId: 1, achievementId: 1 }, { unique: true });

export const AnimeCollection = mongoose.model('AnimeCollection', new Schema({
  slug: { type: String, required: true, unique: true }, name: { type: String, required: true },
  description: String, coverImage: String, isPublished: { type: Boolean, default: false, index: true },
  sortOrder: { type: Number, default: 0 },
}, opts));

export const Theme = mongoose.model('Theme', new Schema({
  slug: { type: String, required: true, unique: true }, name: { type: String, required: true },
  description: String, collectionId: { type: ObjectId, ref: 'AnimeCollection', index: true },
  rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary', 'mythic'], default: 'common' },
  priceCoins: { type: Number, required: true, min: 0 },
  colors: Object, assets: Object, preview: Object,
  isPublished: { type: Boolean, default: false, index: true }, sortOrder: { type: Number, default: 0 },
}, opts));

export const UserTheme = mongoose.model('UserTheme', new Schema({
  userId: userRef, themeId: { type: ObjectId, ref: 'Theme', required: true },
  acquiredAt: { type: Date, default: Date.now }, pricePaid: Number,
}, opts));
UserTheme.schema.index({ userId: 1, themeId: 1 }, { unique: true });

export const Notification = mongoose.model('Notification', new Schema({
  userId: userRef, title: { type: String, required: true }, body: String,
  type: { type: String, default: 'system', index: true }, data: Object,
  isRead: { type: Boolean, default: false, index: true }, readAt: Date,
}, opts));
Notification.schema.index({ userId: 1, createdAt: -1 });

export const RewardConfig = mongoose.model('RewardConfig', new Schema({
  key: { type: String, required: true, unique: true }, value: { type: Object, required: true },
  updatedBy: { type: ObjectId, ref: 'User' },
}, opts));

export const Challenge = mongoose.model('Challenge', new Schema({
  key: { type: String, unique: true, sparse: true }, title: { type: String, required: true },
  description: String, type: { type: String, enum: ['daily', 'weekly', 'streak'], default: 'weekly' },
  metric: String, target: Number, reward: { xp: { type: Number, default: 150 }, coins: { type: Number, default: 75 } },
  startsAt: Date, endsAt: Date, isPublished: { type: Boolean, default: true },
}, opts));

export const UserChallenge = mongoose.model('UserChallenge', new Schema({
  userId: userRef, challengeId: { type: ObjectId, ref: 'Challenge', required: true },
  periodKey: { type: String, required: true }, progress: { type: Number, default: 0 },
  claimedAt: Date, xpAwarded: Number, coinsAwarded: Number,
}, opts));
UserChallenge.schema.index({ userId: 1, challengeId: 1, periodKey: 1 }, { unique: true });

export const Streak = mongoose.model('Streak', new Schema({
  userId: { ...userRef, unique: true }, currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 }, lastActiveDate: String,
}, opts));

export const FocusSession = mongoose.model('FocusSession', new Schema({
  userId: userRef, type: { type: String, enum: ['pomodoro', 'study', 'reading'], default: 'pomodoro' },
  title: String, plannedMinutes: Number, actualMinutes: Number,
  status: { type: String, enum: ['active', 'paused', 'completed', 'abandoned'], default: 'active' },
  startedAt: { type: Date, default: Date.now }, completedAt: Date, date: { type: String, index: true },
  xpAwarded: Number, coinsAwarded: Number,
}, opts));
FocusSession.schema.index({ userId: 1, startedAt: -1 });

export const JournalEntry = mongoose.model('JournalEntry', new Schema({
  userId: userRef, date: { type: String, required: true }, title: String,
  content: { type: String, required: true, maxlength: 10000 }, mood: String, gratitude: [String],
}, opts));
JournalEntry.schema.index({ userId: 1, date: -1 });

export const WaterLog = mongoose.model('WaterLog', new Schema({
  userId: userRef, date: { type: String, required: true }, amountMl: { type: Number, required: true, min: 1, max: 5000 },
  goalMl: { type: Number, default: 2500 },
}, opts));
WaterLog.schema.index({ userId: 1, date: -1 });

export const SleepLog = mongoose.model('SleepLog', new Schema({
  userId: userRef, date: { type: String, required: true }, bedTime: String, wakeTime: String,
  durationMinutes: { type: Number, min: 0, max: 1440 }, quality: { type: Number, min: 1, max: 5 },
}, opts));
SleepLog.schema.index({ userId: 1, date: 1 }, { unique: true });

export const CalendarEntry = mongoose.model('CalendarEntry', new Schema({
  userId: userRef, date: { type: String, required: true }, title: { type: String, required: true },
  type: { type: String, default: 'event' }, startTime: String, endTime: String, notes: String, relatedId: String,
}, opts));
CalendarEntry.schema.index({ userId: 1, date: 1 });

export const ALL_USER_MODELS: Model<any>[] = [
  Wallet, Transaction, Experience, IdempotencyKey, Task, TaskCompletion, StepRecord, StepMilestoneClaim,
  HealthRecord, WorkoutSession, UserAchievement, UserTheme, Notification, UserChallenge, Streak,
  FocusSession, JournalEntry, WaterLog, SleepLog, CalendarEntry,
];
