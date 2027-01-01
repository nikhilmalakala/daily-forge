import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { requireAuth } from './middleware/auth';
import { idempotency } from './middleware/idempotency';
import { errorHandler, notFound } from './middleware/validate';
import { authRouter } from './routes/auth';
import { profileRouter } from './routes/profile';
import { tasksRouter } from './routes/tasks';
import { stepsRouter } from './routes/steps';
import { healthRouter } from './routes/health';
import { workoutsRouter } from './routes/workouts';
import { marketplaceRouter } from './routes/marketplace';
import { achievementsRouter, streaksRouter } from './routes/achievements';
import { focusRouter } from './routes/focus';
import { analyticsRouter } from './routes/analytics';
import { notificationsRouter } from './routes/notifications';
import { adminRouter } from './routes/admin';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({
    origin: env.corsOrigins.length ? env.corsOrigins : false, // mobile apps don't need CORS; set CORS_ORIGINS for web
    credentials: true,
  }));
  app.use(express.json({ limit: '1mb' }));

  const isTest = env.nodeEnv === 'test';
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: isTest ? 10000 : 600, standardHeaders: true, legacyHeaders: false }));
  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: isTest ? 10000 : 30, standardHeaders: true, legacyHeaders: false });

  app.get('/health', (_req, res) => res.json({ success: true, data: { status: 'ok', app: 'Daily Forge', tagline: 'Forge Your Life. Earn Your Power.' } }));
  app.use('/api/auth', authLimiter, authRouter);

  const authed = express.Router();
  authed.use(requireAuth, idempotency);
  authed.use('/profile', profileRouter);
  authed.use('/tasks', tasksRouter);
  authed.use('/steps', stepsRouter);
  authed.use('/health', healthRouter);
  authed.use('/workouts', workoutsRouter);
  authed.use('/marketplace', marketplaceRouter);
  authed.use('/achievements', achievementsRouter);
  authed.use('/streaks', streaksRouter);
  authed.use('/challenges', streaksRouter); // alias: /api/challenges/* == /api/streaks/challenges/*
  authed.use('/focus', focusRouter);
  authed.use('/analytics', analyticsRouter);
  authed.use('/notifications', notificationsRouter);
  authed.use('/admin', adminRouter);
  app.use('/api', authed);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
export default createApp;
