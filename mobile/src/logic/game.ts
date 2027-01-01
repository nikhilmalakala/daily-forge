// Shared game rules — mirrors ../shared (levels / ranks / rewards).
// If shared/ publishes a TS catalog later, re-export from there instead.
export type Difficulty = 'easy' | 'medium' | 'hard';

export const REWARDS: Record<Difficulty | 'workout', { xp: number; coins: number }> = {
  easy: { xp: 10, coins: 5 },
  medium: { xp: 25, coins: 10 },
  hard: { xp: 50, coins: 25 },
  workout: { xp: 60, coins: 30 },
};

/** XP needed to go from `level` to level+1. 1-5:100, 6-10:200, ... 46-50:900, 51+:1000 */
export function xpForLevel(level: number): number {
  if (level >= 51) return 1000;
  return Math.ceil(level / 5) * 100;
}

export const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'Mythic'] as const;
export type Rank = (typeof RANKS)[number];

/** Rank bands by level: E 1-4, D 5-9, C 10-14, B 15-19, A 20-29, S 30-39, SS 40-49, SSS 50-59, Mythic 60+ */
export function rankForLevel(level: number): Rank {
  if (level >= 60) return 'Mythic';
  if (level >= 50) return 'SSS';
  if (level >= 40) return 'SS';
  if (level >= 30) return 'S';
  if (level >= 20) return 'A';
  if (level >= 15) return 'B';
  if (level >= 10) return 'C';
  if (level >= 5) return 'D';
  return 'E';
}

export interface GrantResult { level: number; xp: number; levelsGained: number }

/** Apply XP with multi-level carry-over. xp = progress inside current level. */
export function grantXp(level: number, xp: number, amount: number): GrantResult {
  let l = level, x = xp + amount, gained = 0;
  while (x >= xpForLevel(l)) { x -= xpForLevel(l); l += 1; gained += 1; }
  return { level: l, xp: x, levelsGained: gained };
}

export const STEP_MILESTONES = [2000, 4000, 6000, 8000, 10000, 12000, 15000];
export const milestoneReward = (steps: number) => ({ xp: Math.round(steps / 200), coins: Math.round(steps / 400) });

export function bmi(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm) return 0;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}
export function bmiClass(v: number): string {
  if (!v) return '—';
  if (v < 18.5) return 'Underweight';
  if (v < 25) return 'Healthy';
  if (v < 30) return 'Overweight';
  return 'Obese';
}
export const todayKey = (d = new Date()) => d.toISOString().slice(0, 10);
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
