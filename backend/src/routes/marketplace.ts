import { Router } from 'express';
import { z } from 'zod';
import { AnimeCollection, Theme, User, UserTheme } from '../models';
import { uid } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { asyncHandler, HttpError, ok, isDuplicateKey } from '../utils/http';
import { getWallet, refundCoins, spendCoins, statsFor } from '../services/rewards';
import { checkAchievements } from '../services/progress';

export const marketplaceRouter = Router();
async function ownedIds(userId: string): Promise<Set<string>> {
  const rows = await UserTheme.find({ userId }).lean();
  return new Set(rows.map((r: any) => String(r.themeId)));
}
marketplaceRouter.get('/collections', asyncHandler(async (req, res) => {
  const [collections, themes, owned, wallet] = await Promise.all([
    AnimeCollection.find({ isPublished: true }).sort({ sortOrder: 1, name: 1 }).lean(),
    Theme.find({ isPublished: true }).sort({ sortOrder: 1, name: 1 }).lean(),
    ownedIds(uid(req)), getWallet(uid(req)),
  ]);
  ok(res, {
    coins: wallet.coins,
    collections: collections.map((c: any) => ({
      ...c,
      themes: themes.filter((t: any) => String(t.collectionId) === String(c._id))
        .map((t: any) => ({ ...t, owned: owned.has(String(t._id)) })),
    })),
  });
}));
marketplaceRouter.get('/collections/:id', asyncHandler(async (req, res) => {
  const c = await AnimeCollection.findOne({ $or: [{ slug: req.params.id }, ...(req.params.id.length === 24 ? [{ _id: req.params.id }] : [])], isPublished: true }).lean();
  if (!c) throw new HttpError(404, 'NOT_FOUND', 'Collection not found');
  const [themes, owned] = await Promise.all([Theme.find({ collectionId: c._id, isPublished: true }).sort({ sortOrder: 1 }).lean(), ownedIds(uid(req))]);
  ok(res, { collection: { ...c, themes: themes.map((t: any) => ({ ...t, owned: owned.has(String(t._id)) })) } });
}));
/** Collections are NOT purchasable as a bundle — themes are bought individually. */
marketplaceRouter.post('/collections/:id/purchase', asyncHandler(async (_req, _res) => {
  throw new HttpError(422, 'COLLECTION_PURCHASE_NOT_ALLOWED', 'Collections cannot be purchased; buy themes individually');
}));
marketplaceRouter.get('/themes', asyncHandler(async (req, res) => {
  const filter: any = { isPublished: true };
  if (req.query.rarity) filter.rarity = req.query.rarity;
  const [themes, owned] = await Promise.all([Theme.find(filter).sort({ sortOrder: 1, name: 1 }).lean(), ownedIds(uid(req))]);
  ok(res, { themes: themes.map((t: any) => ({ ...t, owned: owned.has(String(t._id)) })) });
}));
marketplaceRouter.get('/themes/:id', asyncHandler(async (req, res) => {
  const theme = await Theme.findOne({ $or: [{ slug: req.params.id }, ...(req.params.id.length === 24 ? [{ _id: req.params.id }] : [])], isPublished: true }).lean();
  if (!theme) throw new HttpError(404, 'NOT_FOUND', 'Theme not found');
  const owned = await UserTheme.exists({ userId: uid(req), themeId: theme._id });
  ok(res, { theme: { ...theme, owned: !!owned }, preview: theme.preview ?? { colors: theme.colors, assets: theme.assets } });
}));
marketplaceRouter.get('/owned', asyncHandler(async (req, res) => {
  const rows = await UserTheme.find({ userId: uid(req) }).sort({ acquiredAt: -1 }).lean();
  const themes = await Theme.find({ _id: { $in: rows.map((r: any) => r.themeId) } }).lean();
  const user = await User.findById(uid(req)).lean();
  ok(res, { themes, activeThemeId: user?.activeTheme ? String(user.activeTheme) : null });
}));

/** Buy ONE theme. Atomic conditional coin spend; duplicate ownership refunds. */
marketplaceRouter.post('/themes/:id/purchase', validateBody(z.object({}).strip()), asyncHandler(async (req, res) => {
  const theme = await Theme.findOne({ $or: [{ slug: req.params.id }, ...(req.params.id.length === 24 ? [{ _id: req.params.id }] : [])], isPublished: true });
  if (!theme) throw new HttpError(404, 'NOT_FOUND', 'Theme not found');
  if (await UserTheme.exists({ userId: uid(req), themeId: theme._id })) {
    throw new HttpError(409, 'ALREADY_OWNED', 'Theme already owned');
  }
  const reference = `theme-purchase:${uid(req)}:${theme._id}`;
  const balanceAfter = await spendCoins(uid(req), theme.priceCoins, 'theme_purchase', reference); // 402 if insufficient
  try {
    const ownership = await UserTheme.create({ userId: uid(req), themeId: theme._id, pricePaid: theme.priceCoins });
    const achievementsUnlocked = await checkAchievements(uid(req));
    ok(res, { theme, ownership, coins: balanceAfter, stats: await statsFor(uid(req)), achievementsUnlocked }, 201);
  } catch (err) {
    await refundCoins(uid(req), theme.priceCoins, 'theme_purchase_refund', `${reference}:refund`);
    if (isDuplicateKey(err)) throw new HttpError(409, 'ALREADY_OWNED', 'Theme already owned');
    throw err;
  }
}));
marketplaceRouter.post('/themes/:id/apply', asyncHandler(async (req, res) => {
  const theme = await Theme.findOne({ $or: [{ slug: req.params.id }, ...(req.params.id.length === 24 ? [{ _id: req.params.id }] : [])] });
  if (!theme) throw new HttpError(404, 'NOT_FOUND', 'Theme not found');
  if (theme.priceCoins > 0 && !(await UserTheme.exists({ userId: uid(req), themeId: theme._id }))) { // free/default theme is always owned
    throw new HttpError(403, 'NOT_OWNED', 'Purchase this theme before applying it');
  }
  await User.updateOne({ _id: uid(req) }, { activeTheme: theme._id });
  ok(res, { activeTheme: theme });
}));
