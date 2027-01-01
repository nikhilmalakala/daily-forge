/** Shared contracts for Daily Forge mobile + backend. Plain TS, no dependencies. */
export type Role = 'user' | 'admin';
export type TaskDifficulty = 'easy' | 'medium' | 'hard';
export type TaskCategory = 'productivity' | 'fitness' | 'health' | 'study' | 'personal' | 'other';
export type Recurrence = 'none' | 'daily' | 'weekly';
export type FitnessExperience = 'beginner' | 'intermediate' | 'advanced';
export type ThemeRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type StepSource = 'health_connect' | 'google_fit' | 'device' | 'manual' | 'other';
export type FocusType = 'pomodoro' | 'study' | 'reading' | 'water' | 'sleep' | 'journal';
export interface Reward { xp: number; coins: number }
export interface PlayerStats {
  level: number; rank: string; totalXp: number; xpIntoLevel: number;
  xpForNextLevel: number; xpRemaining: number; progressPercent: number; coins: number;
}
export interface ThemeDefinition {
  slug: string; name: string; description?: string; rarity?: ThemeRarity;
  priceCoins: number; preview?: Record<string, unknown>;
  colors?: Record<string, string>; assets?: Record<string, string>;
  collectionSlug?: string; isPublished?: boolean; sortOrder?: number;
}
export interface ThemeCollectionDefinition {
  slug: string; name: string; description?: string; coverImage?: string;
  isPublished?: boolean; sortOrder?: number; themes: ThemeDefinition[];
}
export interface ApiSuccess<T> { success: true; data: T }
export interface ApiError { success: false; error: { code: string; message: string; details?: unknown } }
export interface UserProfile {
  id: string; email: string; username: string; role: Role; avatar?: string;
  age?: number; heightCm?: number; weightKg?: number;
  fitnessExperience?: FitnessExperience; fitnessGoals?: string[]; equipment?: string[];
  location?: string; workoutDays?: string[]; wakeTime?: string; sleepTime?: string;
  productivityGoals?: string[]; onboardingCompleted: boolean; activeThemeSlug?: string;
}
