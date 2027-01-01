import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AuthApi, isApiMode, saveToken } from '../api/client';
import { ACHIEVEMENTS } from '../data/content';
import { themeById } from '../data/themes';
import { Difficulty, REWARDS, grantXp, milestoneReward, rankForLevel, todayKey, uid } from '../logic/game';
import { ThemeConfig, withMode } from '../theme/tokens';

export interface Player {
  username: string; avatar: string; age: number; heightCm: number; weightKg: number; waistCm: number;
  level: number; xp: number; totalXp: number; coins: number; streak: number; bestStreak: number;
  role: 'user' | 'admin'; fitnessExperience: string; fitnessGoal: string; equipment: string; location: string;
  workoutDays: string[]; wakeTime: string; sleepTime: string; productivityGoal: string; stepGoal: number;
}
export interface Task {
  id: string; title: string; description: string; category: string; priority: 'low' | 'medium' | 'high';
  difficulty: Difficulty; deadline: string; schedule: string; recurrence: 'none' | 'daily' | 'weekly';
  reminder: boolean; kind: 'quest' | 'task' | 'challenge'; completed: boolean; claimed: boolean; createdAt: string;
}
export interface StepDay { date: string; steps: number; source: string; claimedMilestones: number[] }
export interface WorkoutLog { id: string; planId: string; name: string; date: string; minutes: number }
export interface BodyEntry { date: string; weightKg: number; waistCm: number }
export interface FocusLog { id: string; type: string; minutes: number; date: string }
export interface AppState {
  auth: { email: string; username: string } | null;
  onboarded: boolean;
  player: Player;
  tasks: Task[];
  steps: StepDay[];
  workouts: WorkoutLog[];
  body: BodyEntry[];
  focus: FocusLog[];
  achievements: string[];
  ownedThemes: string[];
  activeThemeId: string;
  mode: 'dark' | 'light';
  water: Record<string, number>;
  journal: { id: string; date: string; text: string }[];
  sleep: Record<string, number>;
  notif: { quests: boolean; workouts: boolean; streak: boolean; water: boolean };
  challengeClaimed: string[];
  lastActiveDate: string;
  completedCount: number;
}

const seedTasks = (): Task[] => {
  const t = todayKey();
  const mk = (title: string, category: string, difficulty: Difficulty, kind: Task['kind'], priority: Task['priority'] = 'medium'): Task => ({
    id: uid(), title, description: '', category, priority, difficulty, deadline: t, schedule: 'Today',
    recurrence: kind === 'quest' ? 'daily' : 'none', reminder: true, kind, completed: false, claimed: false, createdAt: t,
  });
  return [
    mk('Morning workout or 20-min walk', 'Fitness', 'medium', 'quest', 'high'),
    mk('Deep work: 1 focused study block', 'Study', 'medium', 'quest', 'high'),
    mk('Drink 2L of water', 'Health', 'easy', 'quest'),
    mk('Read 10 pages', 'Personal', 'easy', 'quest'),
    mk('Plan tomorrow before sleep', 'Personal', 'easy', 'quest'),
    mk('Finish portfolio project section', 'Coding', 'hard', 'task', 'high'),
    mk('Revise DSA: 5 problems', 'Study', 'medium', 'task'),
    mk('Weekly challenge: 15 tasks', 'Personal', 'hard', 'challenge', 'high'),
  ];
};

const pastSteps = (): StepDay[] => Array.from({ length: 30 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (29 - i));
  return { date: todayKey(d), steps: i === 29 ? 6420 : 3500 + ((i * 1373) % 7500), source: i === 29 ? 'demo' : 'health-connect', claimedMilestones: [] };
});

export const seedState = (): AppState => ({
  auth: null, onboarded: false,
  player: {
    username: 'Nikhil', avatar: '◆', age: 20, heightCm: 172, weightKg: 68, waistCm: 78,
    level: 3, xp: 40, totalXp: 240, coins: 650, streak: 4, bestStreak: 9, role: 'user',
    fitnessExperience: 'Beginner', fitnessGoal: 'Build strength', equipment: 'Dumbbells', location: 'Home',
    workoutDays: ['Mon', 'Wed', 'Fri', 'Sat'], wakeTime: '06:30', sleepTime: '23:00',
    productivityGoal: 'Study + build projects daily', stepGoal: 10000,
  },
  tasks: seedTasks(), steps: pastSteps(),
  workouts: [{ id: uid(), planId: 'full-body-forge', name: 'Full Body Forge', date: todayKey(), minutes: 35 }],
  body: Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (5 - i) * 7); return { date: todayKey(d), weightKg: 70 - i * 0.4, waistCm: 81 - i * 0.6 }; }),
  focus: [], achievements: [], ownedThemes: ['default'], activeThemeId: 'default',
  mode: 'dark', water: {}, journal: [], sleep: {},
  notif: { quests: true, workouts: true, streak: true, water: false },
  challengeClaimed: [], lastActiveDate: todayKey(), completedCount: 0,
});

const KEY = 'daily-forge-state-v1';

interface Ctx {
  state: AppState; ready: boolean; theme: ThemeConfig; apiMode: boolean;
  toasts: string[]; levelUp: number | null; clearLevelUp: () => void; toast: (m: string) => void;
  update: (fn: (s: AppState) => AppState) => void;
  login: (email: string, pw: string) => Promise<void>;
  register: (username: string, email: string, pw: string) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  completeTask: (id: string) => void;
  addTask: (t: Partial<Task>) => void;
  editTask: (id: string, t: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  claimMilestone: (steps: number) => void;
  logSteps: (n: number, source: string) => void;
  finishWorkout: (planId: string, name: string, minutes: number) => void;
  buyTheme: (id: string) => boolean;
  applyTheme: (id: string) => void;
  grant: (xp: number, coins: number, why: string) => void;
  resetDemo: () => void;
}
const AppCtx = createContext<Ctx>(null as any);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(seedState);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<string[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const stateRef = useRef(state); stateRef.current = state;

  const toast = useCallback((m: string) => {
    setToasts((t) => [...t.slice(-2), m]);
    setTimeout(() => setToasts((t) => t.slice(1)), 3400);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      if (raw) { try { setState({ ...seedState(), ...JSON.parse(raw) }); } catch {} }
      setReady(true);
    }).catch(() => setReady(true));
  }, []);

  const update = useCallback((fn: (s: AppState) => AppState) => {
    setState((prev) => {
      let next = fn(prev);
      // streak: any activity today keeps it; new day after yesterday increments on first activity
      next = checkAchievements(next, toast);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      // API mode: domain actions sync via backend endpoints; local state is offline cache.
      return next;
    });
  }, [toast]);

  const grantInto = (s: AppState, xp: number, coins: number): AppState => {
    const g = grantXp(s.player.level, s.player.xp, xp);
    if (g.levelsGained > 0) setTimeout(() => setLevelUp(g.level), 350);
    const today = todayKey();
    let streak = s.player.streak;
    if (s.lastActiveDate !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      streak = s.lastActiveDate === todayKey(y) ? streak + 1 : 1;
    }
    return { ...s, lastActiveDate: today, player: { ...s.player, level: g.level, xp: g.xp, totalXp: s.player.totalXp + xp, coins: s.player.coins + coins, streak, bestStreak: Math.max(s.player.bestStreak, streak) } };
  };

  const grant = useCallback((xp: number, coins: number, why: string) => {
    update((s) => grantInto(s, xp, coins));
    toast(`${why}  +${xp} XP  +${coins} coins`);
  }, [update, toast]);

  const completeTask = useCallback((id: string) => {
    const t = stateRef.current.tasks.find((x) => x.id === id);
    if (!t || t.claimed) { if (t?.claimed) toast('Already claimed — no duplicate rewards.'); return; }
    const r = REWARDS[t.difficulty];
    update((s) => grantInto({ ...s, completedCount: s.completedCount + 1, tasks: s.tasks.map((x) => x.id === id ? { ...x, completed: true, claimed: true } : x) }, r.xp, r.coins));
    toast(`Quest complete: ${t.title}  +${r.xp} XP  +${r.coins} coins`);
  }, [update, toast]);

  const ctx: Ctx = {
    state, ready, apiMode: isApiMode(), toasts, levelUp, toast, update, grant, completeTask,
    theme: withMode(themeById(state.activeThemeId), state.mode),
    clearLevelUp: () => setLevelUp(null),
    login: async (email, pw) => {
      if (isApiMode()) { const r: any = await AuthApi.login(email, pw); await saveToken(r.token ?? r.accessToken ?? null); }
      const isAdmin = email.toLowerCase().startsWith('admin');
      update((s) => ({ ...s, auth: { email, username: s.player.username }, player: { ...s.player, role: isAdmin ? 'admin' : s.player.role } }));
      toast(isApiMode() ? 'Signed in via API' : 'Demo mode: signed in locally');
    },
    register: async (username, email, pw) => {
      if (isApiMode()) { const r: any = await AuthApi.register(username, email, pw); await saveToken(r.token ?? r.accessToken ?? null); }
      update((s) => ({ ...s, auth: { email, username }, onboarded: false, player: { ...s.player, username } }));
    },
    logout: async () => { await saveToken(null); update((s) => ({ ...s, auth: null })); },
    deleteAccount: async () => {
      if (isApiMode()) await AuthApi.deleteAccount().catch(() => {});
      await saveToken(null); await AsyncStorage.removeItem(KEY); setState(seedState()); toast('Account and local data deleted');
    },
    addTask: (t) => update((s) => ({ ...s, tasks: [{ id: uid(), title: t.title || 'Untitled', description: t.description || '', category: t.category || 'Personal', priority: t.priority || 'medium', difficulty: t.difficulty || 'easy', deadline: t.deadline || todayKey(), schedule: t.schedule || 'Today', recurrence: t.recurrence || 'none', reminder: t.reminder ?? true, kind: t.kind || 'task', completed: false, claimed: false, createdAt: todayKey() }, ...s.tasks] })),
    editTask: (id, t) => update((s) => ({ ...s, tasks: s.tasks.map((x) => x.id === id ? { ...x, ...t } : x) })),
    deleteTask: (id) => update((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== id) })),
    claimMilestone: (steps) => {
      const today = stateRef.current.steps.find((d) => d.date === todayKey());
      if (!today || today.steps < steps || today.claimedMilestones.includes(steps)) { toast('Milestone not available (once per day).'); return; }
      const r = milestoneReward(steps);
      update((s) => grantInto({ ...s, steps: s.steps.map((d) => d.date === todayKey() ? { ...d, claimedMilestones: [...d.claimedMilestones, steps] } : d) }, r.xp, r.coins));
      toast(`${steps.toLocaleString()} steps milestone  +${r.xp} XP  +${r.coins} coins`);
    },
    logSteps: (n, source) => update((s) => {
      const t = todayKey(); const exists = s.steps.some((d) => d.date === t);
      return { ...s, steps: exists ? s.steps.map((d) => d.date === t ? { ...d, steps: source === 'manual' ? d.steps + n : Math.max(d.steps, n), source } : d) : [...s.steps, { date: t, steps: n, source, claimedMilestones: [] }] };
    }),
    finishWorkout: (planId, name, minutes) => {
      const r = REWARDS.workout;
      update((s) => grantInto({ ...s, workouts: [{ id: uid(), planId, name, date: todayKey(), minutes }, ...s.workouts] }, r.xp, r.coins));
      toast(`Workout complete  +${r.xp} XP  +${r.coins} coins`);
    },
    buyTheme: (id) => {
      const theme = themeById(id); const s = stateRef.current;
      if (s.ownedThemes.includes(id)) { update((x) => ({ ...x, activeThemeId: id })); return true; }
      if (s.player.coins < theme.price) { toast(`Not enough coins — need ${theme.price}, you have ${s.player.coins}. Complete quests to earn more.`); return false; }
      update((x) => ({ ...x, ownedThemes: [...x.ownedThemes, id], activeThemeId: id, player: { ...x.player, coins: x.player.coins - theme.price } }));
      toast(`Unlocked ${theme.name} (${theme.collection}) and applied it`);
      return true;
    },
    applyTheme: (id) => { if (stateRef.current.ownedThemes.includes(id)) { update((s) => ({ ...s, activeThemeId: id })); toast(`${themeById(id).name} applied`); } },
    resetDemo: () => { const s = { ...seedState(), auth: stateRef.current.auth, onboarded: true }; setState(s); AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {}); toast('Demo data reset'); },
  };
  const value = useMemo(() => ctx, [state, ready, toasts, levelUp]); // eslint-disable-line
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

function checkAchievements(s: AppState, toast: (m: string) => void): AppState {
  const todaySteps = s.steps.find((d) => d.date === todayKey())?.steps ?? 0;
  const checks: Record<string, boolean> = {
    'first-quest': s.completedCount >= 1, 'ten-tasks': s.completedCount >= 10,
    'level-5': s.player.level >= 5, 'level-10': s.player.level >= 10,
    'first-workout': s.workouts.length >= 1, 'five-workouts': s.workouts.length >= 5,
    'steps-10k': todaySteps >= 10000, 'streak-3': s.player.streak >= 3, 'streak-7': s.player.streak >= 7,
    'rich-500': s.player.coins >= 500, 'first-theme': s.ownedThemes.length >= 2, 'focus-1': s.focus.length >= 1,
  };
  const newly = ACHIEVEMENTS.filter((a) => checks[a.id] && !s.achievements.includes(a.id));
  if (!newly.length) return s;
  newly.forEach((a) => setTimeout(() => toast(`Achievement unlocked: ${a.name}`), 600));
  return { ...s, achievements: [...s.achievements, ...newly.map((a) => a.id)] };
}
export { rankForLevel };
