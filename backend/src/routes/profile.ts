import { Router } from 'express';
import { z } from 'zod';
import { Streak, Theme, User } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, ok } from '../utils/http';
import { publicUser } from './auth';
import { statsFor } from '../services/rewards';
import { bmiFor } from '../../../shared/bmi';

export const profileRouter = Router();
const profileSchema = z.object({
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/).optional(),
  avatar: z.string().max(500).optional(), age: z.number().int().min(5).max(120).optional(),
  heightCm: z.number().min(50).max(300).optional(), weightKg: z.number().min(10).max(500).optional(),
  fitnessExperience: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  fitnessGoals: z.array(z.string().max(80)).max(20).optional(),
  equipment: z.array(z.string().max(80)).max(30).optional(), location: z.string().max(120).optional(),
  workoutDays: z.array(z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])).max(7).optional(),
  wakeTime: z.string().regex(/^\d{2}:\d{2}$/).optional(), sleepTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  productivityGoals: z.array(z.string().max(80)).max(20).optional(),
}).strip();

async function updateProfile(req: any, res: any, completeOnboarding: boolean) {
  const user = await User.findById(uid(req));
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  if (req.body.username && req.body.username !== user.username && await User.exists({ username: req.body.username })) {
    throw new HttpError(409, 'ALREADY_EXISTS', 'Username already in use');
  }
  Object.assign(user, req.body);
  if (completeOnboarding) user.onboardingCompleted = true;
  await user.save();
  ok(res, { user: publicUser(user), stats: await statsFor(String(user._id)) });
}
profileRouter.get('/', asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req));
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  const [stats, streak, theme] = await Promise.all([
    statsFor(uid(req)), Streak.findOne({ userId: uid(req) }).lean(),
    user.activeTheme ? Theme.findById(user.activeTheme).lean() : null,
  ]);
  const bmi = user.weightKg && user.heightCm ? bmiFor(user.weightKg, user.heightCm, user.age ?? undefined) : null;
  ok(res, { user: publicUser(user), stats, streak: streak ?? { currentStreak: 0, longestStreak: 0 }, bmi, activeTheme: theme });
}));
profileRouter.put('/', validateBody(profileSchema), asyncHandler((req, res) => updateProfile(req, res, false)));
profileRouter.post('/onboarding', validateBody(profileSchema), asyncHandler((req, res) => updateProfile(req, res, true)));
profileRouter.get('/stats', asyncHandler(async (req, res) => ok(res, { stats: await statsFor(uid(req)) })));
