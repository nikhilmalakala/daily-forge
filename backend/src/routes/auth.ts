import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { ALL_USER_MODELS, User, Wallet } from '../models';
import { requireAuth, signToken, uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, ok } from '../utils/http';
import { env } from '../config/env';

export const authRouter = Router();
const email = z.string().email().max(254);
const password = z.string().min(8).max(128);
const registerSchema = z.object({ email, username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/), password }).strip();
const loginSchema = z.object({ email, password: z.string().min(1).max(128) }).strip();

export function publicUser(u: any) {
  return {
    id: String(u._id), email: u.email, username: u.username, role: u.role, avatar: u.avatar,
    age: u.age, heightCm: u.heightCm, weightKg: u.weightKg, fitnessExperience: u.fitnessExperience,
    fitnessGoals: u.fitnessGoals ?? [], equipment: u.equipment ?? [], location: u.location,
    workoutDays: u.workoutDays ?? [], wakeTime: u.wakeTime, sleepTime: u.sleepTime,
    productivityGoals: u.productivityGoals ?? [], onboardingCompleted: !!u.onboardingCompleted,
    activeThemeId: u.activeTheme ? String(u.activeTheme) : undefined,
    notificationPreferences: u.notificationPreferences, createdAt: u.createdAt,
  };
}
async function issue(user: any) {
  await Wallet.findOneAndUpdate({ userId: user._id }, { $setOnInsert: { userId: user._id, coins: 0, totalXp: 0 } }, { upsert: true });
  return { token: signToken({ id: String(user._id), role: user.role, email: user.email }), user: publicUser(user) };
}

authRouter.post('/register', validateBody(registerSchema), asyncHandler(async (req, res) => {
  const { email: e, username, password: p } = req.body;
  if (await User.exists({ $or: [{ email: e.toLowerCase() }, { username }] })) {
    throw new HttpError(409, 'ALREADY_EXISTS', 'Email or username already in use');
  }
  const user = await User.create({ email: e, username, passwordHash: await bcrypt.hash(p, 12), role: 'user' });
  ok(res, await issue(user), 201);
}));

authRouter.post('/login', validateBody(loginSchema), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+passwordHash');
  if (!user || !user.passwordHash || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }
  if (user.isSuspended) throw new HttpError(403, 'SUSPENDED', 'Account suspended');
  ok(res, await issue(user));
}));

/**
 * Google Sign-In: client sends a Google ID token; server verifies it with Google
 * (tokeninfo) and checks audience === GOOGLE_CLIENT_ID, expiry and verified email.
 * Without GOOGLE_CLIENT_ID this returns 501 — it never fakes success.
 */
authRouter.post('/google', validateBody(z.object({ idToken: z.string().min(10) }).strip()), asyncHandler(async (req, res) => {
  if (!env.googleClientId) throw new HttpError(501, 'GOOGLE_AUTH_NOT_CONFIGURED', 'Set GOOGLE_CLIENT_ID to enable Google sign-in');
  const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(req.body.idToken)}`);
  if (!resp.ok) throw new HttpError(401, 'INVALID_GOOGLE_TOKEN', 'Google ID token verification failed');
  const info: any = await resp.json();
  if (info.aud !== env.googleClientId || Number(info.exp) * 1000 < Date.now() || String(info.email_verified) !== 'true' || !info.email) {
    throw new HttpError(401, 'INVALID_GOOGLE_TOKEN', 'Google ID token verification failed');
  }
  let user = await User.findOne({ $or: [{ googleId: info.sub }, { email: String(info.email).toLowerCase() }] });
  if (!user) {
    const base = String(info.email).split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 24) || 'player';
    let username = base; let n = 1;
    while (await User.exists({ username })) username = `${base}${++n}`;
    user = await User.create({ email: info.email, username, googleId: info.sub, avatar: info.picture, role: 'user' });
  } else if (!user.googleId) { user.googleId = info.sub; await user.save(); }
  if (user.isSuspended) throw new HttpError(403, 'SUSPENDED', 'Account suspended');
  ok(res, await issue(user));
}));

authRouter.post('/forgot-password', validateBody(z.object({ email }).strip()), asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  let devToken: string | undefined;
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenExpiresAt = new Date(Date.now() + 3600 * 1000);
    await user.save();
    // TODO: email `token` via transactional provider. Never return it in production.
    if (env.nodeEnv === 'test') devToken = token;
    else console.info(`[password-reset] token generated for ${user.email} (email delivery not configured)`);
  }
  ok(res, { message: 'If that email exists, a reset link has been sent.', ...(devToken ? { resetToken: devToken } : {}) });
}));

authRouter.post('/reset-password', validateBody(z.object({ token: z.string().min(10), password }).strip()), asyncHandler(async (req, res) => {
  const hash = crypto.createHash('sha256').update(req.body.token).digest('hex');
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpiresAt: { $gt: new Date() } }).select('+resetTokenHash');
  if (!user) throw new HttpError(400, 'INVALID_RESET_TOKEN', 'Reset token is invalid or expired');
  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.resetTokenHash = undefined; user.resetTokenExpiresAt = undefined;
  await user.save();
  ok(res, { message: 'Password updated. Please log in.' });
}));

authRouter.get('/me', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req));
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  ok(res, { user: publicUser(user) });
}));

/** Account deletion: password confirmation (Google-only accounts send confirm:"DELETE"). */
authRouter.delete('/account', requireAuth, validateBody(z.object({ password: z.string().optional(), confirm: z.string().optional() }).strip()), asyncHandler(async (req, res) => {
  const user = await User.findById(uid(req)).select('+passwordHash');
  if (!user) throw new HttpError(404, 'NOT_FOUND', 'User not found');
  if (user.passwordHash) {
    if (!req.body.password || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Password confirmation required');
    }
  } else if (req.body.confirm !== 'DELETE') throw new HttpError(422, 'VALIDATION_ERROR', 'Send confirm:"DELETE"');
  for (const model of ALL_USER_MODELS) await model.deleteMany({ userId: user._id });
  await User.deleteOne({ _id: user._id });
  ok(res, { deleted: true });
}));
