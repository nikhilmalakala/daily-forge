import { describe, expect, it } from 'vitest';
import { cumulativeXpForLevel, levelFromTotalXp, playerStats, rankForLevel, xpRequiredForLevel } from '../../shared/level';
import { achievedStepMilestones, DEFAULT_REWARDS, rewardForTask, STEP_MILESTONES } from '../../shared/rewards';
import { bmiFor, calculateBmi, classifyBmi } from '../../shared/bmi';
import { normalizeThemeCatalog } from '../../shared/themes';

describe('level curve', () => {
  it('per-level XP bands', () => {
    expect([1, 5].map(xpRequiredForLevel)).toEqual([100, 100]);
    expect([6, 10].map(xpRequiredForLevel)).toEqual([200, 200]);
    expect([11, 20].map(xpRequiredForLevel)).toEqual([350, 350]);
    expect([21, 30].map(xpRequiredForLevel)).toEqual([500, 500]);
    expect([31, 50].map(xpRequiredForLevel)).toEqual([750, 750]);
    expect(xpRequiredForLevel(51)).toBe(1000);
    expect(xpRequiredForLevel(200)).toBe(1000);
  });
  it('level from total XP at boundaries', () => {
    expect(levelFromTotalXp(0).level).toBe(1);
    expect(levelFromTotalXp(99).level).toBe(1);
    expect(levelFromTotalXp(100).level).toBe(2);
    expect(cumulativeXpForLevel(6)).toBe(500); // 5 levels x 100
    expect(levelFromTotalXp(500).level).toBe(6);
    expect(levelFromTotalXp(499).level).toBe(5);
    const p = levelFromTotalXp(150);
    expect(p).toMatchObject({ level: 2, xpIntoLevel: 50, xpForNextLevel: 100, xpRemaining: 50, progressPercent: 50 });
  });
});
describe('ranks', () => {
  it('milestones', () => {
    expect(rankForLevel(1)).toBe('E'); expect(rankForLevel(5)).toBe('D');
    expect(rankForLevel(10)).toBe('C'); expect(rankForLevel(20)).toBe('B');
    expect(rankForLevel(30)).toBe('A'); expect(rankForLevel(40)).toBe('S');
    expect(rankForLevel(50)).toBe('SS'); expect(rankForLevel(60)).toBe('SSS');
    expect(rankForLevel(75)).toBe('National Level'); expect(rankForLevel(90)).toBe('Mythic');
    expect(playerStats(0, 42)).toMatchObject({ level: 1, rank: 'E', coins: 42 });
  });
});
describe('rewards', () => {
  it('defaults', () => {
    expect(rewardForTask('easy')).toEqual({ xp: 10, coins: 5 });
    expect(rewardForTask('medium')).toEqual({ xp: 25, coins: 10 });
    expect(rewardForTask('hard')).toEqual({ xp: 50, coins: 25 });
    expect(DEFAULT_REWARDS.workout).toEqual({ xp: 60, coins: 30 });
    expect(DEFAULT_REWARDS.stepMilestone).toEqual({ xp: 50, coins: 25 });
    expect(DEFAULT_REWARDS.weeklyChallenge).toEqual({ xp: 150, coins: 75 });
    expect(STEP_MILESTONES.map((m) => [m.steps, m.reward.xp, m.reward.coins])).toEqual([
      [2000, 10, 5], [5000, 25, 10], [8000, 40, 20], [10000, 50, 25], [15000, 75, 40],
    ]);
    expect(achievedStepMilestones(9999).map((m) => m.steps)).toEqual([2000, 5000, 8000]);
  });
});
describe('BMI', () => {
  it('calc + adult classification', () => {
    expect(calculateBmi(70, 175)).toBe(22.9);
    expect(bmiFor(70, 175, 25).classification).toBe('healthy');
    expect(classifyBmi(17, 30).classification).toBe('underweight');
    expect(classifyBmi(27, 30).classification).toBe('overweight');
    expect(classifyBmi(32, 30).classification).toBe('obesity-class-1');
  });
  it('age guard: no adult classification under 18 / unknown', () => {
    expect(bmiFor(70, 175, 16)).toMatchObject({ classification: 'not-applicable-under-18', isAdultClassification: false });
    expect(bmiFor(70, 175).isAdultClassification).toBe(false);
    expect(() => calculateBmi(0, 175)).toThrow(RangeError);
  });
});
describe('theme catalog normalization', () => {
  it('maps catalog tiers to rarities and keeps preview data', () => {
    const out = normalizeThemeCatalog({ THEME_COLLECTIONS: [{ id: 'c1', name: 'C1', themes: [
      { id: 't1', name: 'T1', priceCoins: 250, tier: 'basic', palette: { primary: '#fff' }, gradient: ['#000', '#fff'] },
      { id: 't2', name: 'T2', priceCoins: 600, tier: 'legendary', palette: { primary: '#000' } },
    ] }] });
    expect(out[0].slug).toBe('c1');
    expect(out[0].themes.map((t) => [t.slug, t.rarity, t.priceCoins])).toEqual([['t1', 'common', 250], ['t2', 'legendary', 600]]);
    expect(out[0].themes[0].colors).toEqual({ primary: '#fff' });
  });
});
