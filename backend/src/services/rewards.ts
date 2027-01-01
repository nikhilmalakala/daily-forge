import { Experience, RewardConfig, Transaction, Wallet } from '../models';
import { DEFAULT_REWARDS, STEP_MILESTONES } from '../../../shared/rewards';
import { playerStats } from '../../../shared/level';
import { HttpError, isDuplicateKey } from '../utils/http';
import type { Reward } from '../../../shared/types';

/**
 * Atomicity strategy (works on standalone MongoDB, no replica-set session needed):
 * - Earn: claim the unique ledger `reference` first (Transaction + Experience). A duplicate
 *   reference means this reward was already granted -> return alreadyClaimed, never double-pay.
 *   Then $inc the wallet (single-document atomic). If the wallet update somehow fails, the
 *   ledger rows are removed as compensation.
 * - Spend: conditional atomic update { coins: { $gte: amount } } + $inc:-amount, so the
 *   balance can never go negative under concurrency. Callers refund on later failure.
 * On a replica set these could be wrapped in a session transaction; the unique-reference
 * and conditional-update guards remain correct either way.
 */
export async function getWallet(userId: string) {
  return Wallet.findOneAndUpdate({ userId }, { $setOnInsert: { userId, coins: 0, totalXp: 0 } }, { upsert: true, new: true });
}
export async function statsFor(userId: string) {
  const w = await getWallet(userId);
  return { ...playerStats(w.totalXp, w.coins), walletId: String(w._id) };
}
export interface AwardResult { alreadyClaimed: boolean; xp: number; coins: number; stats: ReturnType<typeof playerStats> }

export async function awardReward(userId: string, reward: Reward, source: string, reference: string): Promise<AwardResult> {
  const xp = Math.max(0, Math.floor(reward.xp)); const coins = Math.max(0, Math.floor(reward.coins));
  let tx: any = null; let xpRow: any = null;
  try {
    if (coins > 0 || xp === 0) tx = await Transaction.create({ userId, type: 'earn', amount: coins, source, reference });
    if (xp > 0) xpRow = await Experience.create({ userId, amount: xp, source, reference });
  } catch (err) {
    if (isDuplicateKey(err)) {
      // Partial claim from a crashed attempt: if only one ledger exists, complete the other is
      // unsafe to guess; treat as claimed (conservative, never double-pays).
      const w = await getWallet(userId);
      return { alreadyClaimed: true, xp: 0, coins: 0, stats: playerStats(w.totalXp, w.coins) };
    }
    throw err;
  }
  try {
    const w = await Wallet.findOneAndUpdate(
      { userId },
      { $inc: { coins, totalXp: xp, lifetimeCoinsEarned: coins }, $setOnInsert: { userId } },
      { upsert: true, new: true },
    );
    if (tx) await Transaction.updateOne({ _id: tx._id }, { balanceAfter: w.coins });
    if (xpRow) await Experience.updateOne({ _id: xpRow._id }, { totalXpAfter: w.totalXp });
    return { alreadyClaimed: false, xp, coins, stats: playerStats(w.totalXp, w.coins) };
  } catch (err) {
    if (tx) await Transaction.deleteOne({ _id: tx._id }).catch(() => undefined);
    if (xpRow) await Experience.deleteOne({ _id: xpRow._id }).catch(() => undefined);
    throw err;
  }
}

/** Conditional atomic spend. Throws 402 INSUFFICIENT_COINS. Returns new balance. */
export async function spendCoins(userId: string, amount: number, source: string, reference: string): Promise<number> {
  const amt = Math.floor(amount);
  if (amt < 0) throw new HttpError(422, 'VALIDATION_ERROR', 'amount must be >= 0');
  await getWallet(userId);
  if (amt === 0) {
    try { await Transaction.create({ userId, type: 'spend', amount: 0, source, reference }); }
    catch (e) { if (!isDuplicateKey(e)) throw e; throw new HttpError(409, 'ALREADY_CLAIMED', 'Already processed'); }
    return (await getWallet(userId)).coins;
  }
  const w = await Wallet.findOneAndUpdate(
    { userId, coins: { $gte: amt } },
    { $inc: { coins: -amt, lifetimeCoinsSpent: amt } },
    { new: true },
  );
  if (!w) throw new HttpError(402, 'INSUFFICIENT_COINS', 'Insufficient coins');
  try {
    await Transaction.create({ userId, type: 'spend', amount: -amt, balanceAfter: w.coins, source, reference });
  } catch (err) {
    await Wallet.updateOne({ userId }, { $inc: { coins: amt, lifetimeCoinsSpent: -amt } }).catch(() => undefined);
    if (isDuplicateKey(err)) throw new HttpError(409, 'ALREADY_CLAIMED', 'Already processed');
    throw err;
  }
  return w.coins;
}

export async function refundCoins(userId: string, amount: number, source: string, reference: string): Promise<void> {
  if (amount <= 0) return;
  try { await Transaction.create({ userId, type: 'refund', amount, source, reference }); }
  catch (e) { if (isDuplicateKey(e)) return; throw e; }
  await Wallet.updateOne({ userId }, { $inc: { coins: amount, lifetimeCoinsSpent: -amount } });
}

/** Reward amounts: admin RewardConfig overrides shared defaults. Server-side only. */
export async function rewardConfig(): Promise<typeof DEFAULT_REWARDS & { stepMilestones: typeof STEP_MILESTONES }> {
  const doc = await RewardConfig.findOne({ key: 'rewards' }).lean();
  const v: any = doc?.value ?? {};
  return {
    ...DEFAULT_REWARDS, ...v,
    task: { ...DEFAULT_REWARDS.task, ...(v.task ?? {}) },
    stepMilestones: Array.isArray(v.stepMilestones) && v.stepMilestones.length ? v.stepMilestones : STEP_MILESTONES,
  };
}
