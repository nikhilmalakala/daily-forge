import type { PlayerStats } from './types';
/** XP required to advance FROM `level` to level+1. */
export function xpRequiredForLevel(level: number): number {
  if (!Number.isFinite(level) || level < 1) throw new RangeError('level must be >= 1');
  const l = Math.floor(level);
  if (l <= 5) return 100;
  if (l <= 10) return 200;
  if (l <= 20) return 350;
  if (l <= 30) return 500;
  if (l <= 50) return 750;
  return 1000;
}
export function cumulativeXpForLevel(level: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) total += xpRequiredForLevel(l);
  return total;
}
export function levelFromTotalXp(totalXp: number): { level: number; xpIntoLevel: number; xpForNextLevel: number; xpRemaining: number; progressPercent: number } {
  const xp = Math.max(0, Math.floor(totalXp || 0));
  let level = 1; let remaining = xp;
  while (remaining >= xpRequiredForLevel(level)) { remaining -= xpRequiredForLevel(level); level++; }
  const need = xpRequiredForLevel(level);
  return { level, xpIntoLevel: remaining, xpForNextLevel: need, xpRemaining: need - remaining, progressPercent: Math.round((remaining / need) * 10000) / 100 };
}
export const RANK_MILESTONES: ReadonlyArray<{ minLevel: number; rank: string }> = [
  { minLevel: 90, rank: 'Mythic' }, { minLevel: 75, rank: 'National Level' },
  { minLevel: 60, rank: 'SSS' }, { minLevel: 50, rank: 'SS' }, { minLevel: 40, rank: 'S' },
  { minLevel: 30, rank: 'A' }, { minLevel: 20, rank: 'B' }, { minLevel: 10, rank: 'C' },
  { minLevel: 5, rank: 'D' }, { minLevel: 1, rank: 'E' },
];
export function rankForLevel(level: number): string {
  return (RANK_MILESTONES.find((r) => level >= r.minLevel) ?? RANK_MILESTONES[RANK_MILESTONES.length - 1]).rank;
}
export function playerStats(totalXp: number, coins: number): PlayerStats {
  const p = levelFromTotalXp(totalXp);
  return { ...p, rank: rankForLevel(p.level), totalXp: Math.max(0, Math.floor(totalXp || 0)), coins: Math.max(0, Math.floor(coins || 0)) };
}
