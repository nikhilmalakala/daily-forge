export interface Exercise { id: string; name: string; muscle: string; sets: number; reps: string; restSec: number; instructions: string }
export interface WorkoutPlan { id: string; name: string; category: string; level: string; minutes: number; equipment: string; exercises: Exercise[] }

const ex = (id: string, name: string, muscle: string, sets: number, reps: string, restSec: number, instructions: string): Exercise =>
  ({ id, name, muscle, sets, reps, restSec, instructions });

export const WORKOUT_PLANS: WorkoutPlan[] = [
  { id: 'full-body-forge', name: 'Full Body Forge', category: 'Strength', level: 'Beginner', minutes: 35, equipment: 'None', exercises: [
    ex('squat', 'Bodyweight Squat', 'Legs / Glutes', 3, '15 reps', 45, 'Feet shoulder-width, sit hips back and down, chest tall, drive through heels.'),
    ex('pushup', 'Push-Up', 'Chest / Triceps', 3, '12 reps', 45, 'Straight line head to heels, lower until elbows ~90 degrees, press up fully.'),
    ex('lunge', 'Reverse Lunge', 'Legs', 3, '10 / leg', 45, 'Step back, drop rear knee toward floor, torso upright, push through front heel.'),
    ex('plank', 'Plank', 'Core', 3, '40 sec', 30, 'Elbows under shoulders, brace core and glutes, neutral spine.'),
  ]},
  { id: 'upper-power', name: 'Upper Power', category: 'Strength', level: 'Intermediate', minutes: 45, equipment: 'Dumbbells', exercises: [
    ex('db-press', 'Dumbbell Press', 'Chest', 4, '10 reps', 60, 'Press dumbbells from chest to lockout, control the lowering phase.'),
    ex('db-row', 'One-Arm Row', 'Back', 4, '10 / side', 60, 'Hinge flat-back, pull elbow to hip, squeeze shoulder blade.'),
    ex('ohp', 'Overhead Press', 'Shoulders', 3, '8 reps', 60, 'Brace core, press overhead without leaning back.'),
    ex('curl', 'Biceps Curl', 'Arms', 3, '12 reps', 40, 'Elbows pinned, full range, slow negative.'),
  ]},
  { id: 'core-crusher', name: 'Core Crusher', category: 'Core', level: 'All levels', minutes: 20, equipment: 'None', exercises: [
    ex('deadbug', 'Dead Bug', 'Deep core', 3, '10 / side', 30, 'Low back pressed to floor, extend opposite arm and leg slowly.'),
    ex('mt-climber', 'Mountain Climber', 'Core / Cardio', 3, '30 sec', 30, 'Plank position, drive knees to chest fast, hips level.'),
    ex('russian', 'Russian Twist', 'Obliques', 3, '16 reps', 30, 'Lean back 45 degrees, rotate torso side to side.'),
  ]},
  { id: 'cardio-blaze', name: 'Cardio Blaze HIIT', category: 'Cardio', level: 'Intermediate', minutes: 25, equipment: 'None', exercises: [
    ex('jumping-jack', 'Jumping Jack', 'Full body', 4, '40 sec', 20, 'Explode out, land soft, keep rhythm.'),
    ex('burpee', 'Burpee', 'Full body', 4, '10 reps', 45, 'Drop to plank, chest to floor optional, jump tall.'),
    ex('high-knees', 'High Knees', 'Legs / Cardio', 4, '40 sec', 20, 'Drive knees to hip height, pump arms.'),
  ]},
  { id: 'mobility-flow', name: 'Mobility Flow', category: 'Mobility', level: 'Beginner', minutes: 15, equipment: 'Mat', exercises: [
    ex('cat-cow', 'Cat-Cow', 'Spine', 2, '10 reps', 15, 'Alternate arching and rounding the spine with breath.'),
    ex('hip-opener', '90/90 Hip Opener', 'Hips', 2, '8 / side', 15, 'Rotate knees side to side keeping chest tall.'),
    ex('worlds-greatest', "World's Greatest Stretch", 'Full body', 2, '5 / side', 15, 'Lunge, elbow to instep, rotate and reach to sky.'),
  ]},
  { id: 'leg-day-legend', name: 'Leg Day Legend', category: 'Strength', level: 'Advanced', minutes: 50, equipment: 'Dumbbells', exercises: [
    ex('goblet', 'Goblet Squat', 'Legs', 4, '12 reps', 60, 'Hold weight at chest, squat deep, elbows inside knees.'),
    ex('rdl', 'Romanian Deadlift', 'Hamstrings', 4, '10 reps', 60, 'Hinge hips back, soft knees, flat back, feel hamstring stretch.'),
    ex('calf', 'Calf Raise', 'Calves', 4, '15 reps', 30, 'Full stretch at bottom, pause at top.'),
  ]},
];

export interface AchievementDef { id: string; name: string; desc: string; symbol: string }
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-quest', name: 'First Forge', desc: 'Complete your first quest or task', symbol: '◆' },
  { id: 'ten-tasks', name: 'Task Slayer', desc: 'Complete 10 tasks/quests', symbol: '⚔' },
  { id: 'level-5', name: 'Rising Hunter', desc: 'Reach level 5', symbol: '▲' },
  { id: 'level-10', name: 'Rank Climber', desc: 'Reach level 10', symbol: '★' },
  { id: 'first-workout', name: 'Iron Will', desc: 'Finish your first workout', symbol: '⬣' },
  { id: 'five-workouts', name: 'Forge Regular', desc: 'Finish 5 workouts', symbol: '⬢' },
  { id: 'steps-10k', name: '10K Walker', desc: 'Hit 10,000 steps in a day', symbol: '◎' },
  { id: 'streak-3', name: 'On Fire', desc: '3-day streak', symbol: '✦' },
  { id: 'streak-7', name: 'Unbreakable', desc: '7-day streak', symbol: '✧' },
  { id: 'rich-500', name: 'Coin Collector', desc: 'Hold 500 coins at once', symbol: '●' },
  { id: 'first-theme', name: 'Style Unlocked', desc: 'Buy your first theme', symbol: '◈' },
  { id: 'focus-1', name: 'Deep Focus', desc: 'Finish a focus session', symbol: '◉' },
];

export const CHALLENGES = [
  { id: 'ch-week-warrior', name: 'Week Warrior', desc: 'Complete 15 tasks this week', target: 15, rewardXp: 150, rewardCoins: 75 },
  { id: 'ch-iron-week', name: 'Iron Week', desc: 'Finish 4 workouts this week', target: 4, rewardXp: 200, rewardCoins: 100 },
  { id: 'ch-step-quest', name: 'Step Quest', desc: 'Reach 50,000 total steps', target: 50000, rewardXp: 150, rewardCoins: 75 },
];

export const AVATARS = ['◆', '⚔', '★', '⬣', '◈', '✦', '◎', '▲'];
export const CATEGORIES = ['Study', 'Work', 'Fitness', 'Health', 'Personal', 'Coding', 'Other'];
