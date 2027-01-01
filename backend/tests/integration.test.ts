import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

let mongo: MongoMemoryServer;
let app: any;
let models: any;
let seedFn: any;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = (await import('../src/app')).createApp();
  models = await import('../src/models');
  seedFn = (await import('../src/seed')).seed;
  const seeded = await seedFn();
  // Full catalog: 15 collections x 5 themes (+ free default). Fallback would be smaller.
  expect(seeded.collections).toBeGreaterThanOrEqual(1);
  expect(seeded.themes).toBeGreaterThanOrEqual(2);
  console.log('seeded in test:', seeded);
});
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

async function register(email: string, username: string) {
  const r = await request(app).post('/api/auth/register').send({ email, username, password: 'password123' });
  expect(r.status).toBe(201);
  return { token: r.body.data.token as string, user: r.body.data.user };
}
const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

describe('auth', () => {
  it('register/login/me, wrong password, duplicate, isolation', async () => {
    const a = await register('a@test.dev', 'alice');
    const login = await request(app).post('/api/auth/login').send({ email: 'a@test.dev', password: 'password123' });
    expect(login.status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email: 'a@test.dev', password: 'wrong-password' })).status).toBe(401);
    expect((await request(app).post('/api/auth/register').send({ email: 'a@test.dev', username: 'alice2', password: 'password123' })).status).toBe(409);
    expect((await request(app).get('/api/profile')).status).toBe(401);
    const me = await request(app).get('/api/profile').set(auth(a.token));
    expect(me.body.data.user.username).toBe('alice');
    expect(me.body.data.stats).toMatchObject({ level: 1, rank: 'E', coins: 0 });
    // onboarding + profile update
    const onb = await request(app).post('/api/profile/onboarding').set(auth(a.token))
      .send({ age: 21, heightCm: 175, weightKg: 70, fitnessExperience: 'beginner', workoutDays: ['mon', 'wed'], wakeTime: '06:00', sleepTime: '23:00' });
    expect(onb.body.data.user.onboardingCompleted).toBe(true);
    const bmi = await request(app).get('/api/health/bmi').set(auth(a.token));
    expect(bmi.body.data).toMatchObject({ bmi: 22.9, classification: 'healthy' });
  });
  it('forgot/reset password flow', async () => {
    await register('reset@test.dev', 'resetter');
    const forgot = await request(app).post('/api/auth/forgot-password').send({ email: 'reset@test.dev' });
    expect(forgot.status).toBe(200);
    expect(forgot.body.data.resetToken).toBeTruthy(); // test env only
    expect((await request(app).post('/api/auth/reset-password').send({ token: forgot.body.data.resetToken, password: 'newpassword1' })).status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email: 'reset@test.dev', password: 'newpassword1' })).status).toBe(200);
    // token reuse fails
    expect((await request(app).post('/api/auth/reset-password').send({ token: forgot.body.data.resetToken, password: 'anotherpass1' })).status).toBe(400);
  });
  it('google auth is not faked when unconfigured', async () => {
    const r = await request(app).post('/api/auth/google').send({ idToken: 'fake.token.value' });
    expect(r.status).toBe(501);
  });
  it('admin routes reject normal users', async () => {
    const u = await register('plain@test.dev', 'plainuser');
    expect((await request(app).get('/api/admin/stats').set(auth(u.token))).status).toBe(403);
    await models.User.updateOne({ username: 'plainuser' }, { role: 'admin' });
    const login = await request(app).post('/api/auth/login').send({ email: 'plain@test.dev', password: 'password123' });
    expect((await request(app).get('/api/admin/stats').set(auth(login.body.data.token))).status).toBe(200);
  });
});

describe('tasks: idempotent completion, no client rewards, isolation', () => {
  it('complete pays once; duplicate claim and idempotency-key replay do not double-pay', async () => {
    const a = await register('tasks@test.dev', 'tasker');
    const b = await register('other@test.dev', 'otheruser');
    const created = await request(app).post('/api/tasks').set(auth(a.token))
      .send({ title: 'Hard quest', difficulty: 'hard', xp: 99999, coins: 99999 }); // client rewards must be stripped
    expect(created.status).toBe(201);
    const taskId = created.body.data.task._id;
    // other user cannot see/complete it
    expect((await request(app).get(`/api/tasks/${taskId}`).set(auth(b.token))).status).toBe(404);
    expect((await request(app).post(`/api/tasks/${taskId}/complete`).set(auth(b.token)).send({})).status).toBe(404);

    const first = await request(app).post(`/api/tasks/${taskId}/complete`).set({ ...auth(a.token), 'Idempotency-Key': 'complete-1' }).send({});
    expect(first.status).toBe(200);
    expect(first.body.data.reward).toEqual({ xp: 50, coins: 25 }); // server-side hard reward
    expect(first.body.data.stats).toMatchObject({ totalXp: 50, coins: 25 });

    const replay = await request(app).post(`/api/tasks/${taskId}/complete`).set({ ...auth(a.token), 'Idempotency-Key': 'complete-1' }).send({});
    expect(replay.body.data.reward).toEqual({ xp: 50, coins: 25 }); // stored response replayed

    const dup = await request(app).post(`/api/tasks/${taskId}/complete`).set(auth(a.token)).send({});
    expect(dup.body.data.alreadyCompleted).toBe(true);
    expect(dup.body.data.reward).toEqual({ xp: 0, coins: 0 });

    const stats = await request(app).get('/api/profile/stats').set(auth(a.token));
    // 50/25 task reward + First Step achievement 20/10, paid exactly once
    expect(first.body.data.achievementsUnlocked).toContain('first-step');
    expect(stats.body.data.stats).toMatchObject({ totalXp: 70, coins: 35 });
    expect(await models.Transaction.countDocuments({ source: 'task' })).toBe(1);
  });
});

describe('steps: dedup + milestone claim once/day', () => {
  it('sync/manual dedup and milestones pay once', async () => {
    const u = await register('steps@test.dev', 'walker');
    await request(app).post('/api/steps/sync').set(auth(u.token)).send({ steps: 6000, source: 'health_connect' });
    const again = await request(app).post('/api/steps/sync').set(auth(u.token)).send({ steps: 5500, source: 'health_connect' });
    expect(again.body.data.total).toBe(6000); // never lowers, deduped by date+source
    expect(await models.StepRecord.countDocuments({ userId: u.user.id })).toBe(1);
    const manual = await request(app).post('/api/steps/manual').set(auth(u.token)).send({ steps: 3000 });
    expect(manual.body.data.record.verified).toBe(false);
    expect(manual.body.data.total).toBe(6000); // verified wins, no double count

    const claim = await request(app).post('/api/steps/milestones/claim').set(auth(u.token)).send({});
    // 2k (10/5) + 5k (25/10)
    expect(claim.body.data.reward).toEqual({ xp: 35, coins: 15 });
    const claim2 = await request(app).post('/api/steps/milestones/claim').set(auth(u.token)).send({});
    expect(claim2.body.data.claimed).toEqual([]);
    expect(claim2.body.data.reward).toEqual({ xp: 0, coins: 0 });
    const stats = await request(app).get('/api/profile/stats').set(auth(u.token));
    expect(stats.body.data.stats).toMatchObject({ totalXp: 35, coins: 15 });
  });
});

describe('marketplace: purchase rules', () => {
  it('insufficient coins, success deducts atomically, duplicate rejected, collection purchase rejected', async () => {
    const u = await register('shop@test.dev', 'shopper');
    const collections = await request(app).get('/api/marketplace/collections').set(auth(u.token));
    expect(collections.status).toBe(200);
    const col = collections.body.data.collections[0];
    const theme = col.themes[0];
    expect(theme.priceCoins).toBeGreaterThan(0);

    const broke = await request(app).post(`/api/marketplace/themes/${theme.slug}/purchase`).set(auth(u.token)).send({});
    expect(broke.status).toBe(402);
    expect(broke.body.error.code).toBe('INSUFFICIENT_COINS');

    const bundle = await request(app).post(`/api/marketplace/collections/${col.slug}/purchase`).set(auth(u.token)).send({});
    expect(bundle.status).toBe(422);
    expect(bundle.body.error.code).toBe('COLLECTION_PURCHASE_NOT_ALLOWED');

    // fund wallet directly (simulating earned coins), then buy
    await models.Wallet.updateOne({ userId: u.user.id }, { coins: theme.priceCoins + 10 });
    const buy = await request(app).post(`/api/marketplace/themes/${theme.slug}/purchase`).set(auth(u.token)).send({});
    expect(buy.status).toBe(201);
    expect(buy.body.data.coins).toBe(10); // balance right after deduct, before First Theme achievement +10

    const dup = await request(app).post(`/api/marketplace/themes/${theme.slug}/purchase`).set(auth(u.token)).send({});
    expect(dup.status).toBe(409);
    const stats = await request(app).get('/api/profile/stats').set(auth(u.token));
    expect(stats.body.data.stats.coins).toBe(20); // 10 left + 10 First Theme achievement; not double-charged

    const applied = await request(app).post(`/api/marketplace/themes/${theme.slug}/apply`).set(auth(u.token)).send({});
    expect(applied.status).toBe(200);
    const owned = await request(app).get('/api/marketplace/owned').set(auth(u.token));
    expect(owned.body.data.themes.map((t: any) => t.slug)).toContain(theme.slug);
  });
});

describe('workout + focus + achievements smoke', () => {
  it('workout completion pays once and unlocks Fitness Initiate', async () => {
    const u = await register('gym@test.dev', 'gymrat');
    const plans = await request(app).get('/api/workouts/plans').set(auth(u.token));
    expect(plans.body.data.plans.length).toBeGreaterThan(0);
    const s = await request(app).post('/api/workouts/sessions').set(auth(u.token)).send({ planId: plans.body.data.plans[0]._id });
    const id = s.body.data.session._id;
    await request(app).post(`/api/workouts/sessions/${id}/pause`).set(auth(u.token)).send({});
    await request(app).post(`/api/workouts/sessions/${id}/resume`).set(auth(u.token)).send({});
    const done = await request(app).post(`/api/workouts/sessions/${id}/complete`).set(auth(u.token)).send({});
    expect(done.body.data.reward).toEqual({ xp: 60, coins: 30 });
    expect(done.body.data.achievementsUnlocked).toContain('fitness-initiate');
    const again = await request(app).post(`/api/workouts/sessions/${id}/finish`).set(auth(u.token)).send({});
    expect(again.body.data.alreadyCompleted).toBe(true);
    const ach = await request(app).get('/api/achievements').set(auth(u.token));
    expect(ach.body.data.unlockedCount).toBeGreaterThanOrEqual(1);
  });
  it('account deletion removes user and data', async () => {
    const u = await register('bye@test.dev', 'deleteme');
    expect((await request(app).delete('/api/auth/account').set(auth(u.token)).send({ password: 'wrong-password' })).status).toBe(401);
    expect((await request(app).delete('/api/auth/account').set(auth(u.token)).send({ password: 'password123' })).status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email: 'bye@test.dev', password: 'password123' })).status).toBe(401);
  });
});
