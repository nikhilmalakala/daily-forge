export const ACHIEVEMENTS = [
  { key: 'first-step', title: 'First Step', description: 'Complete your first task', category: 'productivity', criteria: { metric: 'tasks_completed', threshold: 1 }, reward: { xp: 20, coins: 10 } },
  { key: 'task-master', title: 'Task Master', description: 'Complete 100 tasks', category: 'productivity', criteria: { metric: 'tasks_completed', threshold: 100 }, reward: { xp: 200, coins: 100 } },
  { key: 'walking-beginner', title: 'Walking Beginner', description: 'Walk 10,000 steps in a day', category: 'fitness', criteria: { metric: 'max_daily_steps', threshold: 10000 }, reward: { xp: 50, coins: 25 } },
  { key: 'walking-master', title: 'Walking Master', description: 'Walk 500,000 total steps', category: 'fitness', criteria: { metric: 'total_steps', threshold: 500000 }, reward: { xp: 300, coins: 150 } },
  { key: 'fitness-initiate', title: 'Fitness Initiate', description: 'Complete your first workout', category: 'fitness', criteria: { metric: 'workouts_completed', threshold: 1 }, reward: { xp: 30, coins: 15 } },
  { key: 'seven-day-warrior', title: 'Seven-Day Warrior', description: 'Reach a 7-day streak', category: 'consistency', criteria: { metric: 'streak_days', threshold: 7 }, reward: { xp: 100, coins: 50 } },
  { key: 'thirty-day-champion', title: 'Thirty-Day Champion', description: 'Reach a 30-day streak', category: 'consistency', criteria: { metric: 'streak_days', threshold: 30 }, reward: { xp: 300, coins: 150 } },
  { key: 'theme-collector', title: 'Theme Collector', description: 'Own 5 themes', category: 'collection', criteria: { metric: 'themes_owned', threshold: 5 }, reward: { xp: 100, coins: 50 } },
  { key: 'consistency-master', title: 'Consistency Master', description: 'Reach a 100-day streak', category: 'consistency', criteria: { metric: 'streak_days', threshold: 100 }, reward: { xp: 500, coins: 250 } },
  { key: 'legendary-player', title: 'Legendary Player', description: 'Earn 10,000 total XP', category: 'game', criteria: { metric: 'total_xp', threshold: 10000 }, reward: { xp: 500, coins: 300 } },
  { key: 'focus-apprentice', title: 'Focus Apprentice', description: 'Complete 10 focus sessions', category: 'productivity', criteria: { metric: 'focus_sessions', threshold: 10 }, reward: { xp: 75, coins: 40 } },
  { key: 'iron-body', title: 'Iron Body', description: 'Complete 50 workouts', category: 'fitness', criteria: { metric: 'workouts_completed', threshold: 50 }, reward: { xp: 250, coins: 125 } },
  { key: 'century-club', title: 'Century Club', description: 'Complete 500 tasks', category: 'productivity', criteria: { metric: 'tasks_completed', threshold: 500 }, reward: { xp: 400, coins: 200 } },
  { key: 'first-theme', title: 'First Theme', description: 'Own your first theme', category: 'collection', criteria: { metric: 'themes_owned', threshold: 1 }, reward: { xp: 25, coins: 10 } },
  { key: 'step-legend', title: 'Step Legend', description: 'Walk 20,000 steps in a day', category: 'fitness', criteria: { metric: 'max_daily_steps', threshold: 20000 }, reward: { xp: 150, coins: 75 } },
];
export const WORKOUT_PLANS = [
  { slug: 'beginner-full-body', title: 'Beginner Full Body', description: 'No-equipment starter workout.', level: 'beginner', goal: 'general-fitness', equipment: ['none'], durationMinutes: 25, exercises: [
    { name: 'Bodyweight Squats', sets: 3, reps: '12', restSeconds: 60, muscleGroup: 'legs', instructions: 'Sit hips back, chest up.' },
    { name: 'Push-Ups', sets: 3, reps: '8-12', restSeconds: 60, muscleGroup: 'chest', instructions: 'Straight line head to heels; knees down if needed.' },
    { name: 'Glute Bridge', sets: 3, reps: '15', restSeconds: 45, muscleGroup: 'glutes' },
    { name: 'Plank', sets: 3, durationSeconds: 30, restSeconds: 45, muscleGroup: 'core' },
    { name: 'March in Place', sets: 2, durationSeconds: 60, restSeconds: 30, muscleGroup: 'cardio' },
  ] },
  { slug: 'upper-body-forge', title: 'Upper Body Forge', description: 'Push/pull upper body with dumbbells.', level: 'intermediate', goal: 'strength', equipment: ['dumbbells'], durationMinutes: 40, exercises: [
    { name: 'Dumbbell Floor Press', sets: 4, reps: '10', restSeconds: 90, muscleGroup: 'chest' },
    { name: 'One-Arm Row', sets: 4, reps: '10/side', restSeconds: 90, muscleGroup: 'back' },
    { name: 'Overhead Press', sets: 3, reps: '10', restSeconds: 90, muscleGroup: 'shoulders' },
    { name: 'Bicep Curl', sets: 3, reps: '12', restSeconds: 60, muscleGroup: 'arms' },
  ] },
  { slug: 'morning-mobility', title: 'Morning Mobility', description: 'Wake up joints and spine.', level: 'beginner', goal: 'mobility', equipment: ['none'], durationMinutes: 10, exercises: [
    { name: 'Neck Circles', sets: 1, durationSeconds: 60, muscleGroup: 'neck' },
    { name: 'Cat-Cow', sets: 2, reps: '10', muscleGroup: 'spine' },
    { name: 'World Greatest Stretch', sets: 2, reps: '5/side', muscleGroup: 'hips' },
    { name: 'Deep Squat Hold', sets: 2, durationSeconds: 45, muscleGroup: 'legs' },
  ] },
  { slug: 'advanced-hiit', title: 'Advanced HIIT Forge', description: 'High-intensity intervals.', level: 'advanced', goal: 'fat-loss', equipment: ['none'], durationMinutes: 20, exercises: [
    { name: 'Burpees', sets: 4, durationSeconds: 40, restSeconds: 20, muscleGroup: 'full-body' },
    { name: 'Mountain Climbers', sets: 4, durationSeconds: 40, restSeconds: 20, muscleGroup: 'core' },
    { name: 'Jump Squats', sets: 4, durationSeconds: 40, restSeconds: 20, muscleGroup: 'legs' },
  ] },
];
export const QUEST_TEMPLATES = [
  { templateKey: 'quest-plan-day', title: 'Plan your day (top 3 priorities)', category: 'productivity', difficulty: 'easy', recurrence: 'daily' },
  { templateKey: 'quest-deep-work', title: 'One 25-minute deep-work block', category: 'productivity', difficulty: 'medium', recurrence: 'daily' },
  { templateKey: 'quest-walk-8k', title: 'Walk 8,000 steps', category: 'fitness', difficulty: 'medium', recurrence: 'daily' },
  { templateKey: 'quest-workout', title: 'Complete a workout', category: 'fitness', difficulty: 'hard', recurrence: 'daily' },
  { templateKey: 'quest-water', title: 'Drink 2.5L of water', category: 'health', difficulty: 'easy', recurrence: 'daily' },
  { templateKey: 'quest-journal', title: 'Write a journal entry', category: 'personal', difficulty: 'easy', recurrence: 'daily' },
  { templateKey: 'quest-study', title: 'Study for 45 minutes', category: 'study', difficulty: 'medium', recurrence: 'daily' },
  { templateKey: 'quest-no-phone-morning', title: 'No phone for first 30 minutes', category: 'personal', difficulty: 'hard', recurrence: 'daily' },
];
export const CHALLENGES = [
  { key: 'weekly-tasks-20', title: 'Weekly Forge: 20 tasks', type: 'weekly', metric: 'tasks_completed', target: 20, reward: { xp: 150, coins: 75 } },
  { key: 'weekly-workouts-4', title: 'Weekly Forge: 4 workouts', type: 'weekly', metric: 'workouts_completed', target: 4, reward: { xp: 150, coins: 75 } },
  { key: 'daily-steps-10k', title: 'Daily: 10,000 steps', type: 'daily', metric: 'steps', target: 10000, reward: { xp: 50, coins: 25 } },
];
