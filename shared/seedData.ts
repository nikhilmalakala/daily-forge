/**
 * DAILY FORGE — Seed data (shared by backend + mobile).
 * Achievements, workout plans, daily quest templates, weekly/monthly
 * challenges, reward-config defaults, and step milestones.
 * Plain data + types only; no dependencies.
 */

export type Difficulty = "easy" | "medium" | "hard" | "epic";
export type WorkoutDifficulty = "beginner" | "intermediate" | "advanced";

export type AchievementConditionType =
  | "tasks_completed"
  | "steps_in_day"
  | "steps_total"
  | "workouts_completed"
  | "streak_days"
  | "themes_owned"
  | "level_reached"
  | "quests_completed"
  | "xp_total"
  | "coins_earned_total"
  | "early_wake_days"
  | "water_goal_days"
  | "reading_quests_completed"
  | "study_quests_completed"
  | "project_quests_completed"
  | "perfect_days_streak";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  condition: { type: AchievementConditionType; threshold: number };
  xpReward: number;
  coinReward: number;
  /** Icon name (e.g. Ionicons name) for mobile rendering. */
  icon: string;
}

export interface Exercise {
  name: string;
  instructions: string;
  muscle: string;
  sets: number;
  /** Reps, or a duration/distance string such as "30 sec" or "40 m". */
  reps: string;
  restSec: number;
  difficulty: WorkoutDifficulty;
}

export interface WorkoutDay {
  name: string;
  focus: string;
  exercises: Exercise[];
}

export type WorkoutPlanCategory =
  | "beginner" | "intermediate" | "advanced" | "home" | "gym"
  | "strength" | "muscle" | "general" | "endurance";

export interface WorkoutPlan {
  id: string;
  name: string;
  category: WorkoutPlanCategory;
  difficulty: WorkoutDifficulty;
  description: string;
  days: WorkoutDay[];
}

export interface DailyQuestTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  xpReward: number;
  coinReward: number;
  target: number;
  unit: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  period: "weekly" | "monthly";
  category: string;
  target: number;
  unit: string;
  xpReward: number;
  coinReward: number;
}

export interface RewardConfig {
  taskRewards: Record<Difficulty, { xp: number; coins: number }>;
  dailyQuestBonus: { xp: number; coins: number };
  perfectDayBonus: { xp: number; coins: number };
  streakBonuses: { days: number; xp: number; coins: number }[];
  levelCurve: { baseXp: number; growthFactor: number; maxLevel: number };
  stepXpPer1000: number;
  stepCoinsPer1000: number;
  workoutCompletion: { xp: number; coins: number };
  themePrices: { basic: 250; premium: 400; legendary: 600 };
}

export interface StepMilestone {
  steps: number;
  xpReward: number;
  coinReward: number;
  label: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    "id": "first-step",
    "name": "First Step",
    "description": "Complete your very first task.",
    "condition": {
      "type": "tasks_completed",
      "threshold": 1
    },
    "xpReward": 20,
    "coinReward": 10,
    "icon": "footsteps"
  },
  {
    "id": "task-master",
    "name": "Task Master",
    "description": "Complete 100 tasks.",
    "condition": {
      "type": "tasks_completed",
      "threshold": 100
    },
    "xpReward": 300,
    "coinReward": 150,
    "icon": "checkmark-done-circle"
  },
  {
    "id": "walking-beginner",
    "name": "Walking Beginner",
    "description": "Walk 10,000 steps in a single day.",
    "condition": {
      "type": "steps_in_day",
      "threshold": 10000
    },
    "xpReward": 50,
    "coinReward": 25,
    "icon": "walk"
  },
  {
    "id": "walking-master",
    "name": "Walking Master",
    "description": "Reach 1,000,000 total steps.",
    "condition": {
      "type": "steps_total",
      "threshold": 1000000
    },
    "xpReward": 500,
    "coinReward": 300,
    "icon": "trophy"
  },
  {
    "id": "fitness-initiate",
    "name": "Fitness Initiate",
    "description": "Complete your first workout.",
    "condition": {
      "type": "workouts_completed",
      "threshold": 1
    },
    "xpReward": 30,
    "coinReward": 15,
    "icon": "barbell"
  },
  {
    "id": "seven-day-warrior",
    "name": "Seven-Day Warrior",
    "description": "Maintain a 7-day activity streak.",
    "condition": {
      "type": "streak_days",
      "threshold": 7
    },
    "xpReward": 150,
    "coinReward": 75,
    "icon": "flame"
  },
  {
    "id": "thirty-day-champion",
    "name": "Thirty-Day Champion",
    "description": "Maintain a 30-day activity streak.",
    "condition": {
      "type": "streak_days",
      "threshold": 30
    },
    "xpReward": 500,
    "coinReward": 300,
    "icon": "medal"
  },
  {
    "id": "theme-collector",
    "name": "Theme Collector",
    "description": "Own 5 marketplace themes.",
    "condition": {
      "type": "themes_owned",
      "threshold": 5
    },
    "xpReward": 200,
    "coinReward": 100,
    "icon": "color-palette"
  },
  {
    "id": "consistency-master",
    "name": "Consistency Master",
    "description": "Maintain a 60-day activity streak.",
    "condition": {
      "type": "streak_days",
      "threshold": 60
    },
    "xpReward": 800,
    "coinReward": 500,
    "icon": "calendar-check"
  },
  {
    "id": "legendary-player",
    "name": "Legendary Player",
    "description": "Reach level 50.",
    "condition": {
      "type": "level_reached",
      "threshold": 50
    },
    "xpReward": 1000,
    "coinReward": 600,
    "icon": "crown"
  },
  {
    "id": "quest-novice",
    "name": "Quest Novice",
    "description": "Complete 10 daily quests.",
    "condition": {
      "type": "quests_completed",
      "threshold": 10
    },
    "xpReward": 60,
    "coinReward": 30,
    "icon": "scroll"
  },
  {
    "id": "quest-veteran",
    "name": "Quest Veteran",
    "description": "Complete 100 daily quests.",
    "condition": {
      "type": "quests_completed",
      "threshold": 100
    },
    "xpReward": 350,
    "coinReward": 200,
    "icon": "shield"
  },
  {
    "id": "quest-legend",
    "name": "Quest Legend",
    "description": "Complete 500 daily quests.",
    "condition": {
      "type": "quests_completed",
      "threshold": 500
    },
    "xpReward": 900,
    "coinReward": 550,
    "icon": "star"
  },
  {
    "id": "iron-habit",
    "name": "Iron Habit",
    "description": "Complete 25 workouts.",
    "condition": {
      "type": "workouts_completed",
      "threshold": 25
    },
    "xpReward": 300,
    "coinReward": 175,
    "icon": "fitness"
  },
  {
    "id": "steel-body",
    "name": "Steel Body",
    "description": "Complete 100 workouts.",
    "condition": {
      "type": "workouts_completed",
      "threshold": 100
    },
    "xpReward": 700,
    "coinReward": 450,
    "icon": "body"
  },
  {
    "id": "step-sprinter",
    "name": "Step Sprinter",
    "description": "Walk 20,000 steps in a single day.",
    "condition": {
      "type": "steps_in_day",
      "threshold": 20000
    },
    "xpReward": 150,
    "coinReward": 80,
    "icon": "speedometer"
  },
  {
    "id": "marathon-mind",
    "name": "Marathon Mind",
    "description": "Walk 42,195 steps in a single day.",
    "condition": {
      "type": "steps_in_day",
      "threshold": 42195
    },
    "xpReward": 600,
    "coinReward": 400,
    "icon": "flag"
  },
  {
    "id": "xp-hunter",
    "name": "XP Hunter",
    "description": "Earn 10,000 total XP.",
    "condition": {
      "type": "xp_total",
      "threshold": 10000
    },
    "xpReward": 250,
    "coinReward": 125,
    "icon": "sparkles"
  },
  {
    "id": "xp-monarch",
    "name": "XP Monarch",
    "description": "Earn 100,000 total XP.",
    "condition": {
      "type": "xp_total",
      "threshold": 100000
    },
    "xpReward": 900,
    "coinReward": 600,
    "icon": "diamond"
  },
  {
    "id": "coin-hoarder",
    "name": "Coin Hoarder",
    "description": "Earn 5,000 coins in total.",
    "condition": {
      "type": "coins_earned_total",
      "threshold": 5000
    },
    "xpReward": 300,
    "coinReward": 0,
    "icon": "cash"
  },
  {
    "id": "theme-enthusiast",
    "name": "Theme Enthusiast",
    "description": "Own 15 marketplace themes.",
    "condition": {
      "type": "themes_owned",
      "threshold": 15
    },
    "xpReward": 450,
    "coinReward": 250,
    "icon": "brush"
  },
  {
    "id": "theme-curator",
    "name": "Theme Curator",
    "description": "Own 40 marketplace themes.",
    "condition": {
      "type": "themes_owned",
      "threshold": 40
    },
    "xpReward": 900,
    "coinReward": 600,
    "icon": "albums"
  },
  {
    "id": "early-riser",
    "name": "Early Riser",
    "description": "Wake on time 14 days in total.",
    "condition": {
      "type": "early_wake_days",
      "threshold": 14
    },
    "xpReward": 200,
    "coinReward": 100,
    "icon": "sunny"
  },
  {
    "id": "hydration-hero",
    "name": "Hydration Hero",
    "description": "Hit your water goal 30 days in total.",
    "condition": {
      "type": "water_goal_days",
      "threshold": 30
    },
    "xpReward": 250,
    "coinReward": 125,
    "icon": "water"
  },
  {
    "id": "bookworm",
    "name": "Bookworm",
    "description": "Complete 30 reading quests.",
    "condition": {
      "type": "reading_quests_completed",
      "threshold": 30
    },
    "xpReward": 250,
    "coinReward": 125,
    "icon": "book"
  },
  {
    "id": "scholar",
    "name": "Scholar",
    "description": "Complete 30 study quests.",
    "condition": {
      "type": "study_quests_completed",
      "threshold": 30
    },
    "xpReward": 300,
    "coinReward": 150,
    "icon": "school"
  },
  {
    "id": "builder",
    "name": "Builder",
    "description": "Complete 20 project quests.",
    "condition": {
      "type": "project_quests_completed",
      "threshold": 20
    },
    "xpReward": 350,
    "coinReward": 200,
    "icon": "hammer"
  },
  {
    "id": "perfect-week",
    "name": "Perfect Week",
    "description": "Complete every daily quest for 7 straight days.",
    "condition": {
      "type": "perfect_days_streak",
      "threshold": 7
    },
    "xpReward": 400,
    "coinReward": 250,
    "icon": "ribbon"
  }
];

export const WORKOUT_PLANS: WorkoutPlan[] = [
  {
    "id": "beginner-foundations",
    "name": "Beginner Foundations",
    "category": "beginner",
    "difficulty": "beginner",
    "description": "Build the habit with simple full-body sessions, three days a week.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Full body basics",
        "exercises": [
          {
            "name": "Bodyweight Squat",
            "instructions": "Feet shoulder-width apart, sit hips back and down until thighs are parallel, then drive through heels to stand.",
            "muscle": "legs",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Incline Push-Up",
            "instructions": "Hands on a raised surface, body straight; lower and press with control.",
            "muscle": "chest",
            "sets": 3,
            "reps": "10",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Glute Bridge",
            "instructions": "Lying on your back, drive hips up until knees, hips and shoulders align; squeeze glutes at the top.",
            "muscle": "glutes",
            "sets": 3,
            "reps": "12",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Bird Dog",
            "instructions": "On all fours, extend opposite arm and leg, pause, and return without rocking.",
            "muscle": "core",
            "sets": 2,
            "reps": "8 per side",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "March in Place",
            "instructions": "March briskly, lifting knees to hip height and swinging arms.",
            "muscle": "cardio",
            "sets": 2,
            "reps": "2 min",
            "restSec": 60,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Core and mobility",
        "exercises": [
          {
            "name": "Dead Bug",
            "instructions": "On your back, extend opposite arm and leg while keeping your lower back pressed to the floor.",
            "muscle": "core",
            "sets": 3,
            "reps": "8 per side",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Wall Sit",
            "instructions": "Back flat on a wall, knees at 90 degrees; hold the position.",
            "muscle": "legs",
            "sets": 3,
            "reps": "30 sec",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Plank",
            "instructions": "Forearms down, body in one straight line; brace core and hold without sagging.",
            "muscle": "core",
            "sets": 3,
            "reps": "30 sec",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Yoga Flow",
            "instructions": "Move slowly through sun-salutation style poses, breathing deeply.",
            "muscle": "mobility",
            "sets": 1,
            "reps": "10 min",
            "restSec": 0,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Full body basics",
        "exercises": [
          {
            "name": "Goblet Squat",
            "instructions": "Hold weight at chest, squat deep with elbows inside knees, stand tall.",
            "muscle": "legs",
            "sets": 3,
            "reps": "10",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Push-Up",
            "instructions": "Hands under shoulders, body in one line; lower chest to just above the floor and press up.",
            "muscle": "chest",
            "sets": 3,
            "reps": "8",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Glute Bridge",
            "instructions": "Lying on your back, drive hips up until knees, hips and shoulders align; squeeze glutes at the top.",
            "muscle": "glutes",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Jumping Jacks",
            "instructions": "Jump feet out while raising arms overhead, then return; keep a steady rhythm.",
            "muscle": "cardio",
            "sets": 3,
            "reps": "30 sec",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      }
    ]
  },
  {
    "id": "intermediate-builder",
    "name": "Intermediate Builder",
    "category": "intermediate",
    "difficulty": "intermediate",
    "description": "Progressive upper/lower split for steady strength and muscle.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Upper body",
        "exercises": [
          {
            "name": "Bench Press",
            "instructions": "Lower bar to mid-chest with control and press up until arms lock.",
            "muscle": "chest",
            "sets": 4,
            "reps": "8",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Bent-Over Row",
            "instructions": "Hinge to 45 degrees, pull bar to lower ribs and squeeze shoulder blades.",
            "muscle": "back",
            "sets": 4,
            "reps": "10",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Overhead Press",
            "instructions": "Press bar from shoulders to overhead, ribs down, glutes tight.",
            "muscle": "shoulders",
            "sets": 3,
            "reps": "10",
            "restSec": 75,
            "difficulty": "intermediate"
          },
          {
            "name": "Dumbbell Curl",
            "instructions": "Curl dumbbells without swinging, squeeze at top, lower slowly.",
            "muscle": "biceps",
            "sets": 3,
            "reps": "12",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Triceps Pushdown",
            "instructions": "Elbows pinned to sides, press cable down until arms fully extend.",
            "muscle": "triceps",
            "sets": 3,
            "reps": "12",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Lower body",
        "exercises": [
          {
            "name": "Barbell Squat",
            "instructions": "Bar on upper back, brace, sit down between hips to parallel and stand tall.",
            "muscle": "legs",
            "sets": 4,
            "reps": "8",
            "restSec": 120,
            "difficulty": "intermediate"
          },
          {
            "name": "Romanian Deadlift",
            "instructions": "Soft knees, hinge hips back sliding bar down thighs until hamstrings stretch, then stand.",
            "muscle": "hamstrings",
            "sets": 3,
            "reps": "10",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Lunges",
            "instructions": "Step forward, lower until both knees are near 90 degrees, push back to standing; alternate legs.",
            "muscle": "legs",
            "sets": 3,
            "reps": "10 per leg",
            "restSec": 60,
            "difficulty": "intermediate"
          },
          {
            "name": "Calf Raise",
            "instructions": "Rise onto toes as high as possible, pause, lower slowly below parallel if possible.",
            "muscle": "calves",
            "sets": 4,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Upper body pump",
        "exercises": [
          {
            "name": "Dumbbell Bench Press",
            "instructions": "Press dumbbells from chest to lockout, controlling the descent.",
            "muscle": "chest",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Lat Pulldown",
            "instructions": "Pull bar to upper chest, elbows driving down and back.",
            "muscle": "back",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Lateral Raise",
            "instructions": "Raise dumbbells out to shoulder height with a slight elbow bend.",
            "muscle": "shoulders",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Diamond Push-Up",
            "instructions": "Hands together under chest forming a diamond; lower and press keeping elbows close.",
            "muscle": "triceps",
            "sets": 3,
            "reps": "12",
            "restSec": 45,
            "difficulty": "intermediate"
          }
        ]
      },
      {
        "name": "Day 4",
        "focus": "Lower + core",
        "exercises": [
          {
            "name": "Leg Press",
            "instructions": "Feet high on platform, lower until knees reach 90 degrees and press without locking out.",
            "muscle": "legs",
            "sets": 3,
            "reps": "12",
            "restSec": 90,
            "difficulty": "beginner"
          },
          {
            "name": "Kettlebell Swing",
            "instructions": "Hinge and snap hips to swing the bell to chest height; arms stay relaxed.",
            "muscle": "glutes",
            "sets": 4,
            "reps": "15",
            "restSec": 60,
            "difficulty": "intermediate"
          },
          {
            "name": "Russian Twist",
            "instructions": "Seated, lean back slightly and rotate torso side to side with control.",
            "muscle": "core",
            "sets": 3,
            "reps": "16",
            "restSec": 45,
            "difficulty": "intermediate"
          },
          {
            "name": "Plank",
            "instructions": "Forearms down, body in one straight line; brace core and hold without sagging.",
            "muscle": "core",
            "sets": 3,
            "reps": "60 sec",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      }
    ]
  },
  {
    "id": "advanced-athlete",
    "name": "Advanced Athlete",
    "category": "advanced",
    "difficulty": "advanced",
    "description": "High-intensity strength and power work for experienced lifters.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Heavy strength",
        "exercises": [
          {
            "name": "Deadlift",
            "instructions": "Hinge with a flat back, grip the bar, drive floor away and lock hips through.",
            "muscle": "back",
            "sets": 5,
            "reps": "5",
            "restSec": 180,
            "difficulty": "advanced"
          },
          {
            "name": "Bench Press",
            "instructions": "Lower bar to mid-chest with control and press up until arms lock.",
            "muscle": "chest",
            "sets": 5,
            "reps": "5",
            "restSec": 150,
            "difficulty": "intermediate"
          },
          {
            "name": "Bent-Over Row",
            "instructions": "Hinge to 45 degrees, pull bar to lower ribs and squeeze shoulder blades.",
            "muscle": "back",
            "sets": 4,
            "reps": "8",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Farmer's Carry",
            "instructions": "Hold heavy weights at sides and walk tall with braced core.",
            "muscle": "grip",
            "sets": 3,
            "reps": "40 m",
            "restSec": 90,
            "difficulty": "intermediate"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Power",
        "exercises": [
          {
            "name": "Box Jump",
            "instructions": "Jump onto a sturdy box, land soft with bent knees, step down.",
            "muscle": "legs",
            "sets": 4,
            "reps": "6",
            "restSec": 90,
            "difficulty": "advanced"
          },
          {
            "name": "Kettlebell Swing",
            "instructions": "Hinge and snap hips to swing the bell to chest height; arms stay relaxed.",
            "muscle": "glutes",
            "sets": 4,
            "reps": "20",
            "restSec": 60,
            "difficulty": "intermediate"
          },
          {
            "name": "Burpees",
            "instructions": "Drop to plank, chest to floor, jump feet in and explode upward.",
            "muscle": "full body",
            "sets": 4,
            "reps": "12",
            "restSec": 60,
            "difficulty": "advanced"
          },
          {
            "name": "Sled Push",
            "instructions": "Lean into sled, drive through legs in short powerful steps.",
            "muscle": "legs",
            "sets": 4,
            "reps": "20 m",
            "restSec": 120,
            "difficulty": "advanced"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Squat focus",
        "exercises": [
          {
            "name": "Barbell Squat",
            "instructions": "Bar on upper back, brace, sit down between hips to parallel and stand tall.",
            "muscle": "legs",
            "sets": 5,
            "reps": "5",
            "restSec": 180,
            "difficulty": "intermediate"
          },
          {
            "name": "Bulgarian Split Squat",
            "instructions": "Rear foot elevated, lower straight down on the front leg and drive up.",
            "muscle": "legs",
            "sets": 3,
            "reps": "8 per leg",
            "restSec": 90,
            "difficulty": "advanced"
          },
          {
            "name": "Romanian Deadlift",
            "instructions": "Soft knees, hinge hips back sliding bar down thighs until hamstrings stretch, then stand.",
            "muscle": "hamstrings",
            "sets": 3,
            "reps": "8",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Hanging Leg Raise",
            "instructions": "Hang from bar, raise legs without swinging, lower slowly.",
            "muscle": "core",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "advanced"
          }
        ]
      },
      {
        "name": "Day 4",
        "focus": "Press focus",
        "exercises": [
          {
            "name": "Overhead Press",
            "instructions": "Press bar from shoulders to overhead, ribs down, glutes tight.",
            "muscle": "shoulders",
            "sets": 5,
            "reps": "5",
            "restSec": 150,
            "difficulty": "intermediate"
          },
          {
            "name": "Pike Push-Up",
            "instructions": "Hips high in an inverted V; lower head toward floor between hands and press up.",
            "muscle": "shoulders",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "intermediate"
          },
          {
            "name": "Diamond Push-Up",
            "instructions": "Hands together under chest forming a diamond; lower and press keeping elbows close.",
            "muscle": "triceps",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "intermediate"
          },
          {
            "name": "Mountain Climbers",
            "instructions": "From a plank, drive knees toward chest alternately as fast as form allows.",
            "muscle": "cardio",
            "sets": 4,
            "reps": "40 sec",
            "restSec": 45,
            "difficulty": "intermediate"
          }
        ]
      },
      {
        "name": "Day 5",
        "focus": "Conditioning",
        "exercises": [
          {
            "name": "Interval Run",
            "instructions": "Alternate 1 minute fast running with 2 minutes easy jogging.",
            "muscle": "cardio",
            "sets": 6,
            "reps": "1 min fast / 2 min easy",
            "restSec": 0,
            "difficulty": "intermediate"
          },
          {
            "name": "Rowing Erg",
            "instructions": "Drive legs, lean back, pull handle to ribs; reverse smoothly.",
            "muscle": "cardio",
            "sets": 3,
            "reps": "500 m",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Burpees",
            "instructions": "Drop to plank, chest to floor, jump feet in and explode upward.",
            "muscle": "full body",
            "sets": 3,
            "reps": "15",
            "restSec": 60,
            "difficulty": "advanced"
          }
        ]
      }
    ]
  },
  {
    "id": "home-no-equipment",
    "name": "Home No-Equipment",
    "category": "home",
    "difficulty": "beginner",
    "description": "Zero-equipment training you can do in a small room.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Bodyweight strength",
        "exercises": [
          {
            "name": "Bodyweight Squat",
            "instructions": "Feet shoulder-width apart, sit hips back and down until thighs are parallel, then drive through heels to stand.",
            "muscle": "legs",
            "sets": 4,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Push-Up",
            "instructions": "Hands under shoulders, body in one line; lower chest to just above the floor and press up.",
            "muscle": "chest",
            "sets": 4,
            "reps": "12",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Glute Bridge",
            "instructions": "Lying on your back, drive hips up until knees, hips and shoulders align; squeeze glutes at the top.",
            "muscle": "glutes",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Plank",
            "instructions": "Forearms down, body in one straight line; brace core and hold without sagging.",
            "muscle": "core",
            "sets": 3,
            "reps": "45 sec",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Cardio circuit",
        "exercises": [
          {
            "name": "Jumping Jacks",
            "instructions": "Jump feet out while raising arms overhead, then return; keep a steady rhythm.",
            "muscle": "cardio",
            "sets": 4,
            "reps": "40 sec",
            "restSec": 30,
            "difficulty": "beginner"
          },
          {
            "name": "Mountain Climbers",
            "instructions": "From a plank, drive knees toward chest alternately as fast as form allows.",
            "muscle": "cardio",
            "sets": 4,
            "reps": "30 sec",
            "restSec": 30,
            "difficulty": "intermediate"
          },
          {
            "name": "March in Place",
            "instructions": "March briskly, lifting knees to hip height and swinging arms.",
            "muscle": "cardio",
            "sets": 3,
            "reps": "2 min",
            "restSec": 30,
            "difficulty": "beginner"
          },
          {
            "name": "Wall Sit",
            "instructions": "Back flat on a wall, knees at 90 degrees; hold the position.",
            "muscle": "legs",
            "sets": 3,
            "reps": "45 sec",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Core and legs",
        "exercises": [
          {
            "name": "Lunges",
            "instructions": "Step forward, lower until both knees are near 90 degrees, push back to standing; alternate legs.",
            "muscle": "legs",
            "sets": 3,
            "reps": "12 per leg",
            "restSec": 45,
            "difficulty": "intermediate"
          },
          {
            "name": "Dead Bug",
            "instructions": "On your back, extend opposite arm and leg while keeping your lower back pressed to the floor.",
            "muscle": "core",
            "sets": 3,
            "reps": "10 per side",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Bird Dog",
            "instructions": "On all fours, extend opposite arm and leg, pause, and return without rocking.",
            "muscle": "core",
            "sets": 3,
            "reps": "10 per side",
            "restSec": 30,
            "difficulty": "beginner"
          },
          {
            "name": "Yoga Flow",
            "instructions": "Move slowly through sun-salutation style poses, breathing deeply.",
            "muscle": "mobility",
            "sets": 1,
            "reps": "10 min",
            "restSec": 0,
            "difficulty": "beginner"
          }
        ]
      }
    ]
  },
  {
    "id": "gym-full-split",
    "name": "Gym Full Split",
    "category": "gym",
    "difficulty": "intermediate",
    "description": "Classic gym push/pull/legs split using machines and free weights.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Push",
        "exercises": [
          {
            "name": "Bench Press",
            "instructions": "Lower bar to mid-chest with control and press up until arms lock.",
            "muscle": "chest",
            "sets": 4,
            "reps": "10",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Overhead Press",
            "instructions": "Press bar from shoulders to overhead, ribs down, glutes tight.",
            "muscle": "shoulders",
            "sets": 3,
            "reps": "10",
            "restSec": 75,
            "difficulty": "intermediate"
          },
          {
            "name": "Lateral Raise",
            "instructions": "Raise dumbbells out to shoulder height with a slight elbow bend.",
            "muscle": "shoulders",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Triceps Pushdown",
            "instructions": "Elbows pinned to sides, press cable down until arms fully extend.",
            "muscle": "triceps",
            "sets": 3,
            "reps": "12",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Pull",
        "exercises": [
          {
            "name": "Lat Pulldown",
            "instructions": "Pull bar to upper chest, elbows driving down and back.",
            "muscle": "back",
            "sets": 4,
            "reps": "10",
            "restSec": 75,
            "difficulty": "beginner"
          },
          {
            "name": "Seated Cable Row",
            "instructions": "Sit tall, pull handle to navel and squeeze shoulder blades together.",
            "muscle": "back",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "One-Arm Dumbbell Row",
            "instructions": "Brace on bench, row dumbbell to hip and squeeze the lat.",
            "muscle": "back",
            "sets": 3,
            "reps": "12 per side",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Dumbbell Curl",
            "instructions": "Curl dumbbells without swinging, squeeze at top, lower slowly.",
            "muscle": "biceps",
            "sets": 3,
            "reps": "12",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Legs",
        "exercises": [
          {
            "name": "Barbell Squat",
            "instructions": "Bar on upper back, brace, sit down between hips to parallel and stand tall.",
            "muscle": "legs",
            "sets": 4,
            "reps": "10",
            "restSec": 120,
            "difficulty": "intermediate"
          },
          {
            "name": "Leg Press",
            "instructions": "Feet high on platform, lower until knees reach 90 degrees and press without locking out.",
            "muscle": "legs",
            "sets": 3,
            "reps": "12",
            "restSec": 90,
            "difficulty": "beginner"
          },
          {
            "name": "Romanian Deadlift",
            "instructions": "Soft knees, hinge hips back sliding bar down thighs until hamstrings stretch, then stand.",
            "muscle": "hamstrings",
            "sets": 3,
            "reps": "10",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Calf Raise",
            "instructions": "Rise onto toes as high as possible, pause, lower slowly below parallel if possible.",
            "muscle": "calves",
            "sets": 4,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      }
    ]
  },
  {
    "id": "strength-forge",
    "name": "Strength Forge",
    "category": "strength",
    "difficulty": "intermediate",
    "description": "Low-rep compound lifting focused on maximal strength.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Squat day",
        "exercises": [
          {
            "name": "Barbell Squat",
            "instructions": "Bar on upper back, brace, sit down between hips to parallel and stand tall.",
            "muscle": "legs",
            "sets": 5,
            "reps": "5",
            "restSec": 180,
            "difficulty": "intermediate"
          },
          {
            "name": "Romanian Deadlift",
            "instructions": "Soft knees, hinge hips back sliding bar down thighs until hamstrings stretch, then stand.",
            "muscle": "hamstrings",
            "sets": 3,
            "reps": "8",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Farmer's Carry",
            "instructions": "Hold heavy weights at sides and walk tall with braced core.",
            "muscle": "grip",
            "sets": 3,
            "reps": "40 m",
            "restSec": 90,
            "difficulty": "intermediate"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Bench day",
        "exercises": [
          {
            "name": "Bench Press",
            "instructions": "Lower bar to mid-chest with control and press up until arms lock.",
            "muscle": "chest",
            "sets": 5,
            "reps": "5",
            "restSec": 150,
            "difficulty": "intermediate"
          },
          {
            "name": "Bent-Over Row",
            "instructions": "Hinge to 45 degrees, pull bar to lower ribs and squeeze shoulder blades.",
            "muscle": "back",
            "sets": 4,
            "reps": "8",
            "restSec": 90,
            "difficulty": "intermediate"
          },
          {
            "name": "Triceps Pushdown",
            "instructions": "Elbows pinned to sides, press cable down until arms fully extend.",
            "muscle": "triceps",
            "sets": 3,
            "reps": "10",
            "restSec": 60,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Deadlift day",
        "exercises": [
          {
            "name": "Deadlift",
            "instructions": "Hinge with a flat back, grip the bar, drive floor away and lock hips through.",
            "muscle": "back",
            "sets": 5,
            "reps": "3",
            "restSec": 180,
            "difficulty": "advanced"
          },
          {
            "name": "Leg Press",
            "instructions": "Feet high on platform, lower until knees reach 90 degrees and press without locking out.",
            "muscle": "legs",
            "sets": 3,
            "reps": "10",
            "restSec": 90,
            "difficulty": "beginner"
          },
          {
            "name": "Plank",
            "instructions": "Forearms down, body in one straight line; brace core and hold without sagging.",
            "muscle": "core",
            "sets": 3,
            "reps": "60 sec",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 4",
        "focus": "Press day",
        "exercises": [
          {
            "name": "Overhead Press",
            "instructions": "Press bar from shoulders to overhead, ribs down, glutes tight.",
            "muscle": "shoulders",
            "sets": 5,
            "reps": "5",
            "restSec": 150,
            "difficulty": "intermediate"
          },
          {
            "name": "Lat Pulldown",
            "instructions": "Pull bar to upper chest, elbows driving down and back.",
            "muscle": "back",
            "sets": 4,
            "reps": "8",
            "restSec": 75,
            "difficulty": "beginner"
          },
          {
            "name": "Dumbbell Curl",
            "instructions": "Curl dumbbells without swinging, squeeze at top, lower slowly.",
            "muscle": "biceps",
            "sets": 3,
            "reps": "10",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      }
    ]
  },
  {
    "id": "muscle-builder",
    "name": "Muscle Builder",
    "category": "muscle",
    "difficulty": "intermediate",
    "description": "Hypertrophy volume with controlled tempo and short rests.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Chest and triceps",
        "exercises": [
          {
            "name": "Dumbbell Bench Press",
            "instructions": "Press dumbbells from chest to lockout, controlling the descent.",
            "muscle": "chest",
            "sets": 4,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Push-Up",
            "instructions": "Hands under shoulders, body in one line; lower chest to just above the floor and press up.",
            "muscle": "chest",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Diamond Push-Up",
            "instructions": "Hands together under chest forming a diamond; lower and press keeping elbows close.",
            "muscle": "triceps",
            "sets": 3,
            "reps": "12",
            "restSec": 45,
            "difficulty": "intermediate"
          },
          {
            "name": "Triceps Pushdown",
            "instructions": "Elbows pinned to sides, press cable down until arms fully extend.",
            "muscle": "triceps",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Back and biceps",
        "exercises": [
          {
            "name": "Lat Pulldown",
            "instructions": "Pull bar to upper chest, elbows driving down and back.",
            "muscle": "back",
            "sets": 4,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Seated Cable Row",
            "instructions": "Sit tall, pull handle to navel and squeeze shoulder blades together.",
            "muscle": "back",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "One-Arm Dumbbell Row",
            "instructions": "Brace on bench, row dumbbell to hip and squeeze the lat.",
            "muscle": "back",
            "sets": 3,
            "reps": "12 per side",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Dumbbell Curl",
            "instructions": "Curl dumbbells without swinging, squeeze at top, lower slowly.",
            "muscle": "biceps",
            "sets": 4,
            "reps": "12",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Legs and shoulders",
        "exercises": [
          {
            "name": "Goblet Squat",
            "instructions": "Hold weight at chest, squat deep with elbows inside knees, stand tall.",
            "muscle": "legs",
            "sets": 4,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Lunges",
            "instructions": "Step forward, lower until both knees are near 90 degrees, push back to standing; alternate legs.",
            "muscle": "legs",
            "sets": 3,
            "reps": "12 per leg",
            "restSec": 45,
            "difficulty": "intermediate"
          },
          {
            "name": "Lateral Raise",
            "instructions": "Raise dumbbells out to shoulder height with a slight elbow bend.",
            "muscle": "shoulders",
            "sets": 4,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Calf Raise",
            "instructions": "Rise onto toes as high as possible, pause, lower slowly below parallel if possible.",
            "muscle": "calves",
            "sets": 4,
            "reps": "18",
            "restSec": 30,
            "difficulty": "beginner"
          }
        ]
      }
    ]
  },
  {
    "id": "general-fitness",
    "name": "General Fitness",
    "category": "general",
    "difficulty": "beginner",
    "description": "Balanced mix of strength, cardio, core and mobility for everyday health.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Strength basics",
        "exercises": [
          {
            "name": "Goblet Squat",
            "instructions": "Hold weight at chest, squat deep with elbows inside knees, stand tall.",
            "muscle": "legs",
            "sets": 3,
            "reps": "12",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Push-Up",
            "instructions": "Hands under shoulders, body in one line; lower chest to just above the floor and press up.",
            "muscle": "chest",
            "sets": 3,
            "reps": "10",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "One-Arm Dumbbell Row",
            "instructions": "Brace on bench, row dumbbell to hip and squeeze the lat.",
            "muscle": "back",
            "sets": 3,
            "reps": "10 per side",
            "restSec": 60,
            "difficulty": "beginner"
          },
          {
            "name": "Plank",
            "instructions": "Forearms down, body in one straight line; brace core and hold without sagging.",
            "muscle": "core",
            "sets": 3,
            "reps": "40 sec",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Cardio",
        "exercises": [
          {
            "name": "Steady-State Run",
            "instructions": "Run at a conversational pace you can sustain for the full set.",
            "muscle": "cardio",
            "sets": 1,
            "reps": "25 min",
            "restSec": 0,
            "difficulty": "intermediate"
          },
          {
            "name": "Jumping Jacks",
            "instructions": "Jump feet out while raising arms overhead, then return; keep a steady rhythm.",
            "muscle": "cardio",
            "sets": 3,
            "reps": "40 sec",
            "restSec": 30,
            "difficulty": "beginner"
          },
          {
            "name": "Yoga Flow",
            "instructions": "Move slowly through sun-salutation style poses, breathing deeply.",
            "muscle": "mobility",
            "sets": 1,
            "reps": "10 min",
            "restSec": 0,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Full body",
        "exercises": [
          {
            "name": "Kettlebell Swing",
            "instructions": "Hinge and snap hips to swing the bell to chest height; arms stay relaxed.",
            "muscle": "glutes",
            "sets": 3,
            "reps": "15",
            "restSec": 60,
            "difficulty": "intermediate"
          },
          {
            "name": "Lunges",
            "instructions": "Step forward, lower until both knees are near 90 degrees, push back to standing; alternate legs.",
            "muscle": "legs",
            "sets": 3,
            "reps": "10 per leg",
            "restSec": 45,
            "difficulty": "intermediate"
          },
          {
            "name": "Dead Bug",
            "instructions": "On your back, extend opposite arm and leg while keeping your lower back pressed to the floor.",
            "muscle": "core",
            "sets": 3,
            "reps": "10 per side",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Hip Mobility Drill",
            "instructions": "90/90 hip rotations and deep squat holds, moving slowly.",
            "muscle": "mobility",
            "sets": 1,
            "reps": "8 min",
            "restSec": 0,
            "difficulty": "beginner"
          }
        ]
      }
    ]
  },
  {
    "id": "endurance-engine",
    "name": "Endurance Engine",
    "category": "endurance",
    "difficulty": "intermediate",
    "description": "Build aerobic capacity with intervals and long steady efforts.",
    "days": [
      {
        "name": "Day 1",
        "focus": "Intervals",
        "exercises": [
          {
            "name": "Interval Run",
            "instructions": "Alternate 1 minute fast running with 2 minutes easy jogging.",
            "muscle": "cardio",
            "sets": 8,
            "reps": "1 min fast / 2 min easy",
            "restSec": 0,
            "difficulty": "intermediate"
          },
          {
            "name": "Plank",
            "instructions": "Forearms down, body in one straight line; brace core and hold without sagging.",
            "muscle": "core",
            "sets": 3,
            "reps": "60 sec",
            "restSec": 45,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 2",
        "focus": "Cross-training",
        "exercises": [
          {
            "name": "Cycling Intervals",
            "instructions": "Alternate 2 minutes hard pedalling with 2 minutes easy spinning.",
            "muscle": "cardio",
            "sets": 6,
            "reps": "2 min hard / 2 min easy",
            "restSec": 0,
            "difficulty": "intermediate"
          },
          {
            "name": "Rowing Erg",
            "instructions": "Drive legs, lean back, pull handle to ribs; reverse smoothly.",
            "muscle": "cardio",
            "sets": 3,
            "reps": "750 m",
            "restSec": 90,
            "difficulty": "intermediate"
          }
        ]
      },
      {
        "name": "Day 3",
        "focus": "Long steady",
        "exercises": [
          {
            "name": "Steady-State Run",
            "instructions": "Run at a conversational pace you can sustain for the full set.",
            "muscle": "cardio",
            "sets": 1,
            "reps": "45 min",
            "restSec": 0,
            "difficulty": "intermediate"
          },
          {
            "name": "Yoga Flow",
            "instructions": "Move slowly through sun-salutation style poses, breathing deeply.",
            "muscle": "mobility",
            "sets": 1,
            "reps": "10 min",
            "restSec": 0,
            "difficulty": "beginner"
          }
        ]
      },
      {
        "name": "Day 4",
        "focus": "Strength for runners",
        "exercises": [
          {
            "name": "Bulgarian Split Squat",
            "instructions": "Rear foot elevated, lower straight down on the front leg and drive up.",
            "muscle": "legs",
            "sets": 3,
            "reps": "10 per leg",
            "restSec": 60,
            "difficulty": "advanced"
          },
          {
            "name": "Glute Bridge",
            "instructions": "Lying on your back, drive hips up until knees, hips and shoulders align; squeeze glutes at the top.",
            "muscle": "glutes",
            "sets": 3,
            "reps": "15",
            "restSec": 45,
            "difficulty": "beginner"
          },
          {
            "name": "Calf Raise",
            "instructions": "Rise onto toes as high as possible, pause, lower slowly below parallel if possible.",
            "muscle": "calves",
            "sets": 3,
            "reps": "20",
            "restSec": 30,
            "difficulty": "beginner"
          },
          {
            "name": "Russian Twist",
            "instructions": "Seated, lean back slightly and rotate torso side to side with control.",
            "muscle": "core",
            "sets": 3,
            "reps": "20",
            "restSec": 45,
            "difficulty": "intermediate"
          }
        ]
      }
    ]
  }
];

export const DAILY_QUEST_TEMPLATES: DailyQuestTemplate[] = [
  {
    "id": "wake-on-time",
    "title": "Wake On Time",
    "description": "Wake up at or before your target wake time.",
    "category": "habit",
    "difficulty": "easy",
    "xpReward": 20,
    "coinReward": 10,
    "target": 1,
    "unit": "day"
  },
  {
    "id": "study-2-hours",
    "title": "Study 2 Hours",
    "description": "Study or do focused coursework for 2 hours.",
    "category": "study",
    "difficulty": "hard",
    "xpReward": 80,
    "coinReward": 40,
    "target": 120,
    "unit": "minutes"
  },
  {
    "id": "read-30-minutes",
    "title": "Read 30 Minutes",
    "description": "Read a book or long-form article for 30 minutes.",
    "category": "reading",
    "difficulty": "medium",
    "xpReward": 40,
    "coinReward": 20,
    "target": 30,
    "unit": "minutes"
  },
  {
    "id": "10k-steps",
    "title": "10K Steps",
    "description": "Walk 10,000 steps today.",
    "category": "steps",
    "difficulty": "medium",
    "xpReward": 60,
    "coinReward": 30,
    "target": 10000,
    "unit": "steps"
  },
  {
    "id": "workout",
    "title": "Workout",
    "description": "Complete any workout session.",
    "category": "fitness",
    "difficulty": "hard",
    "xpReward": 80,
    "coinReward": 40,
    "target": 1,
    "unit": "workout"
  },
  {
    "id": "drink-water",
    "title": "Drink Water",
    "description": "Drink 2 litres of water across the day.",
    "category": "health",
    "difficulty": "easy",
    "xpReward": 20,
    "coinReward": 10,
    "target": 2000,
    "unit": "ml"
  },
  {
    "id": "work-on-a-project",
    "title": "Work on a Project",
    "description": "Spend 1 hour building a personal project.",
    "category": "project",
    "difficulty": "medium",
    "xpReward": 60,
    "coinReward": 30,
    "target": 60,
    "unit": "minutes"
  },
  {
    "id": "no-phone-first-hour",
    "title": "No Phone First Hour",
    "description": "Avoid social media for the first hour after waking.",
    "category": "habit",
    "difficulty": "medium",
    "xpReward": 40,
    "coinReward": 20,
    "target": 60,
    "unit": "minutes"
  },
  {
    "id": "meditate-10-minutes",
    "title": "Meditate 10 Minutes",
    "description": "Meditate or do breathing exercises for 10 minutes.",
    "category": "mind",
    "difficulty": "easy",
    "xpReward": 25,
    "coinReward": 12,
    "target": 10,
    "unit": "minutes"
  },
  {
    "id": "plan-tomorrow",
    "title": "Plan Tomorrow",
    "description": "Write tomorrow's top 3 tasks before bed.",
    "category": "habit",
    "difficulty": "easy",
    "xpReward": 20,
    "coinReward": 10,
    "target": 3,
    "unit": "tasks"
  },
  {
    "id": "learn-a-new-skill",
    "title": "Learn a New Skill",
    "description": "Practice a new skill (language, instrument, coding) for 30 minutes.",
    "category": "study",
    "difficulty": "medium",
    "xpReward": 50,
    "coinReward": 25,
    "target": 30,
    "unit": "minutes"
  },
  {
    "id": "stretch-mobility",
    "title": "Stretch & Mobility",
    "description": "Do 10 minutes of stretching or mobility work.",
    "category": "fitness",
    "difficulty": "easy",
    "xpReward": 25,
    "coinReward": 12,
    "target": 10,
    "unit": "minutes"
  },
  {
    "id": "healthy-meal",
    "title": "Healthy Meal",
    "description": "Cook or choose one balanced, home-style meal.",
    "category": "health",
    "difficulty": "easy",
    "xpReward": 25,
    "coinReward": 12,
    "target": 1,
    "unit": "meal"
  },
  {
    "id": "journal",
    "title": "Journal",
    "description": "Write a short journal entry about your day.",
    "category": "mind",
    "difficulty": "easy",
    "xpReward": 20,
    "coinReward": 10,
    "target": 1,
    "unit": "entry"
  },
  {
    "id": "tidy-your-space",
    "title": "Tidy Your Space",
    "description": "Spend 15 minutes tidying your desk or room.",
    "category": "habit",
    "difficulty": "easy",
    "xpReward": 20,
    "coinReward": 10,
    "target": 15,
    "unit": "minutes"
  },
  {
    "id": "help-someone",
    "title": "Help Someone",
    "description": "Do one helpful act for a friend, family member, or stranger.",
    "category": "social",
    "difficulty": "medium",
    "xpReward": 40,
    "coinReward": 25,
    "target": 1,
    "unit": "act"
  },
  {
    "id": "deep-work-block",
    "title": "Deep Work Block",
    "description": "One 90-minute distraction-free deep work session.",
    "category": "project",
    "difficulty": "hard",
    "xpReward": 90,
    "coinReward": 45,
    "target": 90,
    "unit": "minutes"
  },
  {
    "id": "sleep-on-time",
    "title": "Sleep On Time",
    "description": "Be in bed by your target sleep time.",
    "category": "health",
    "difficulty": "medium",
    "xpReward": 40,
    "coinReward": 20,
    "target": 1,
    "unit": "night"
  }
];

export const CHALLENGES: Challenge[] = [
  {
    "id": "step-surge-week",
    "title": "Step Surge Week",
    "description": "Walk 70,000 steps this week.",
    "period": "weekly",
    "category": "steps",
    "target": 70000,
    "unit": "steps",
    "xpReward": 300,
    "coinReward": 150
  },
  {
    "id": "workout-week",
    "title": "Workout Week",
    "description": "Complete 4 workouts this week.",
    "period": "weekly",
    "category": "workouts",
    "target": 4,
    "unit": "workouts",
    "xpReward": 300,
    "coinReward": 150
  },
  {
    "id": "quest-streak",
    "title": "Quest Streak",
    "description": "Complete daily quests on 6 of 7 days.",
    "period": "weekly",
    "category": "quests",
    "target": 6,
    "unit": "days",
    "xpReward": 250,
    "coinReward": 125
  },
  {
    "id": "study-sprint",
    "title": "Study Sprint",
    "description": "Study for 10 hours this week.",
    "period": "weekly",
    "category": "study",
    "target": 600,
    "unit": "minutes",
    "xpReward": 350,
    "coinReward": 175
  },
  {
    "id": "early-bird-week",
    "title": "Early Bird Week",
    "description": "Wake on time 5 days this week.",
    "period": "weekly",
    "category": "habit",
    "target": 5,
    "unit": "days",
    "xpReward": 200,
    "coinReward": 100
  },
  {
    "id": "hydration-week",
    "title": "Hydration Week",
    "description": "Hit your water goal 6 days this week.",
    "period": "weekly",
    "category": "health",
    "target": 6,
    "unit": "days",
    "xpReward": 200,
    "coinReward": 100
  },
  {
    "id": "reader-s-week",
    "title": "Reader's Week",
    "description": "Read for 3 hours this week.",
    "period": "weekly",
    "category": "reading",
    "target": 180,
    "unit": "minutes",
    "xpReward": 250,
    "coinReward": 125
  },
  {
    "id": "builder-s-week",
    "title": "Builder's Week",
    "description": "Spend 5 hours on a personal project.",
    "period": "weekly",
    "category": "project",
    "target": 300,
    "unit": "minutes",
    "xpReward": 350,
    "coinReward": 175
  },
  {
    "id": "300k-steps-month",
    "title": "300K Steps Month",
    "description": "Walk 300,000 steps this month.",
    "period": "monthly",
    "category": "steps",
    "target": 300000,
    "unit": "steps",
    "xpReward": 1000,
    "coinReward": 500
  },
  {
    "id": "iron-month",
    "title": "Iron Month",
    "description": "Complete 16 workouts this month.",
    "period": "monthly",
    "category": "workouts",
    "target": 16,
    "unit": "workouts",
    "xpReward": 1000,
    "coinReward": 500
  },
  {
    "id": "perfect-month",
    "title": "Perfect Month",
    "description": "Complete quests on 25 days this month.",
    "period": "monthly",
    "category": "quests",
    "target": 25,
    "unit": "days",
    "xpReward": 900,
    "coinReward": 450
  },
  {
    "id": "scholar-month",
    "title": "Scholar Month",
    "description": "Study for 40 hours this month.",
    "period": "monthly",
    "category": "study",
    "target": 2400,
    "unit": "minutes",
    "xpReward": 1200,
    "coinReward": 600
  },
  {
    "id": "streak-month",
    "title": "Streak Month",
    "description": "Hold a 30-day activity streak.",
    "period": "monthly",
    "category": "streak",
    "target": 30,
    "unit": "days",
    "xpReward": 1200,
    "coinReward": 600
  },
  {
    "id": "collector-month",
    "title": "Collector Month",
    "description": "Own 3 new marketplace themes this month.",
    "period": "monthly",
    "category": "themes",
    "target": 3,
    "unit": "themes",
    "xpReward": 600,
    "coinReward": 300
  }
];

export const WEEKLY_CHALLENGES: Challenge[] = CHALLENGES.filter((c) => c.period === "weekly");
export const MONTHLY_CHALLENGES: Challenge[] = CHALLENGES.filter((c) => c.period === "monthly");

export const REWARD_CONFIG: RewardConfig = {
  "taskRewards": {
    "easy": {
      "xp": 10,
      "coins": 5
    },
    "medium": {
      "xp": 25,
      "coins": 12
    },
    "hard": {
      "xp": 50,
      "coins": 25
    },
    "epic": {
      "xp": 100,
      "coins": 50
    }
  },
  "dailyQuestBonus": {
    "xp": 30,
    "coins": 15
  },
  "perfectDayBonus": {
    "xp": 75,
    "coins": 40
  },
  "streakBonuses": [
    {
      "days": 3,
      "xp": 30,
      "coins": 15
    },
    {
      "days": 7,
      "xp": 100,
      "coins": 50
    },
    {
      "days": 14,
      "xp": 200,
      "coins": 100
    },
    {
      "days": 30,
      "xp": 500,
      "coins": 300
    },
    {
      "days": 60,
      "xp": 1000,
      "coins": 600
    },
    {
      "days": 100,
      "xp": 2000,
      "coins": 1200
    }
  ],
  "levelCurve": {
    "baseXp": 100,
    "growthFactor": 1.35,
    "maxLevel": 100
  },
  "stepXpPer1000": 5,
  "stepCoinsPer1000": 2,
  "workoutCompletion": {
    "xp": 60,
    "coins": 30
  },
  "themePrices": {
    "basic": 250,
    "premium": 400,
    "legendary": 600
  }
};

export const STEP_MILESTONES: StepMilestone[] = [
  {
    "steps": 1000,
    "xpReward": 5,
    "coinReward": 2,
    "label": "First Thousand"
  },
  {
    "steps": 3000,
    "xpReward": 10,
    "coinReward": 5,
    "label": "Warming Up"
  },
  {
    "steps": 5000,
    "xpReward": 20,
    "coinReward": 10,
    "label": "Halfway Hero"
  },
  {
    "steps": 7500,
    "xpReward": 35,
    "coinReward": 18,
    "label": "Strong Stride"
  },
  {
    "steps": 10000,
    "xpReward": 60,
    "coinReward": 30,
    "label": "10K Club"
  },
  {
    "steps": 15000,
    "xpReward": 100,
    "coinReward": 50,
    "label": "Trail Blazer"
  },
  {
    "steps": 20000,
    "xpReward": 150,
    "coinReward": 80,
    "label": "20K Warrior"
  },
  {
    "steps": 30000,
    "xpReward": 250,
    "coinReward": 140,
    "label": "Distance Demon"
  },
  {
    "steps": 42195,
    "xpReward": 500,
    "coinReward": 300,
    "label": "Marathon Steps"
  }
];
