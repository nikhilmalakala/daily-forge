import type { Reward, TaskDifficulty } from './types';
export const DEFAULT_REWARDS = {
  task: { easy: { xp: 10, coins: 5 }, medium: { xp: 25, coins: 10 }, hard: { xp: 50, coins: 25 } } as Record<TaskDifficulty, Reward>,
  workout: { xp: 60, coins: 30 } as Reward,
  stepMilestone: { xp: 50, coins: 25 } as Reward,
  weeklyChallenge: { xp: 150, coins: 75 } as Reward,
  focusSession: { xp: 20, coins: 10 } as Reward,
  journal: { xp: 10, coins: 5 } as Reward,
  waterGoal: { xp: 10, coins: 5 } as Reward,
  sleepLog: { xp: 10, coins: 5 } as Reward,
};
export interface StepMilestone { steps: number; reward: Reward }
export const STEP_MILESTONES: StepMilestone[] = [
  { steps: 2000, reward: { xp: 10, coins: 5 } },
  { steps: 5000, reward: { xp: 25, coins: 10 } },
  { steps: 8000, reward: { xp: 40, coins: 20 } },
  { steps: 10000, reward: { xp: 50, coins: 25 } },
  { steps: 15000, reward: { xp: 75, coins: 40 } },
];
export function rewardForTask(d: TaskDifficulty): Reward { return { ...DEFAULT_REWARDS.task[d] }; }
export function achievedStepMilestones(steps: number): StepMilestone[] {
  return STEP_MILESTONES.filter((m) => steps >= m.steps);
}
