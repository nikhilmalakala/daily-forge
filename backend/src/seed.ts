import bcrypt from 'bcryptjs';
import { connectDb, disconnectDb } from './config/db';
import { env } from './config/env';
import { Achievement, AnimeCollection, Challenge, RewardConfig, Task, Theme, User, WorkoutPlan } from './models';
import { ACHIEVEMENTS, CHALLENGES, QUEST_TEMPLATES, WORKOUT_PLANS } from './seedData';
import { DEFAULT_REWARDS, STEP_MILESTONES } from '../../shared/rewards';
import { normalizeThemeCatalog } from '../../shared/themes';
// Full 75-theme catalog lives in shared/themeCatalog.ts (15 collections x 5).
// A minimal fallback ships there until the catalog agent replaces it; either way
// this import + normalizeThemeCatalog handles the agreed export shapes.
import * as themeCatalogModule from '../../shared/themeCatalog';

export async function seed(): Promise<{ collections: number; themes: number; achievements: number; plans: number; quests: number }> {
  await RewardConfig.findOneAndUpdate(
    { key: 'rewards' },
    { $setOnInsert: { key: 'rewards', value: { ...DEFAULT_REWARDS, stepMilestones: STEP_MILESTONES } } },
    { upsert: true },
  );
  for (const a of ACHIEVEMENTS) await Achievement.findOneAndUpdate({ key: a.key }, { $set: a }, { upsert: true });
  for (const p of WORKOUT_PLANS) await WorkoutPlan.findOneAndUpdate({ slug: p.slug }, { $set: { ...p, isPublished: true } }, { upsert: true });
  for (const q of QUEST_TEMPLATES) {
    await Task.findOneAndUpdate({ templateKey: q.templateKey }, { $set: { ...q, isQuestTemplate: true, isActive: true } }, { upsert: true });
  }
  for (const c of CHALLENGES) await Challenge.findOneAndUpdate({ key: c.key }, { $set: { ...c, isPublished: true } }, { upsert: true });

  const collections = normalizeThemeCatalog(themeCatalogModule);
  let themeCount = 0;
  for (const [ci, c] of collections.entries()) {
    const col = await AnimeCollection.findOneAndUpdate(
      { slug: c.slug },
      { $set: { name: c.name, description: c.description, coverImage: c.coverImage, isPublished: c.isPublished ?? true, sortOrder: c.sortOrder ?? ci } },
      { upsert: true, new: true },
    );
    for (const [ti, t] of c.themes.entries()) {
      await Theme.findOneAndUpdate(
        { slug: t.slug },
        { $set: { name: t.name, description: t.description, collectionId: col._id, rarity: t.rarity ?? 'common', priceCoins: t.priceCoins ?? 0, colors: t.colors, assets: t.assets, preview: t.preview ?? { colors: t.colors }, isPublished: t.isPublished ?? true, sortOrder: t.sortOrder ?? ti } },
        { upsert: true },
      );
      themeCount++;
    }
  }

  const defaultTheme: any = (themeCatalogModule as any).DEFAULT_THEME;
  if (defaultTheme?.id) {
    await Theme.findOneAndUpdate(
      { slug: defaultTheme.id },
      { $set: { name: defaultTheme.name, description: defaultTheme.description, rarity: 'common', priceCoins: 0, colors: defaultTheme.palette, preview: { palette: defaultTheme.palette, gradient: defaultTheme.gradient, artwork: defaultTheme.artwork, tier: defaultTheme.tier, isDefault: true }, isPublished: true, sortOrder: -1 } },
      { upsert: true },
    );
    themeCount++;
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL; const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existing = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existing) {
      await User.create({ email: adminEmail, username: 'admin', passwordHash: await bcrypt.hash(adminPassword, 12), role: 'admin', onboardingCompleted: true });
      console.log(`Seeded admin ${adminEmail}`);
    }
  }
  return { collections: collections.length, themes: themeCount, achievements: ACHIEVEMENTS.length, plans: WORKOUT_PLANS.length, quests: QUEST_TEMPLATES.length };
}

if (require.main === module) {
  (async () => {
    await connectDb(env.mongoUri);
    console.log('Seeded:', await seed());
    await disconnectDb();
  })().catch((e) => { console.error(e); process.exit(1); });
}
