# Daily Forge — Architecture

How the monorepo fits together: modules, data model, the reward/wallet
engine, and the theme engine.

---

## 1. Monorepo overview

```text
daily-forge/
├── mobile/    # Expo + React Native + TypeScript (Android-first)
├── backend/   # Express + TypeScript + MongoDB (Mongoose)
├── shared/    # Types, enums, reward tables, level/rank curves
└── docs/
```

```text
┌──────────────────────────── mobile ────────────────────────────┐
│ Screens (Expo Router)                                          │
│ Dashboard · Quests · Tasks · Health · Workouts · Marketplace   │
│ Achievements · Challenges · Focus · Analytics · Profile/Admin  │
│                                                                │
│ State layer ── Theme engine ── Local notifications             │
│      │                                                         │
│ Service layer:  demo engine (offline, seeded)  OR  API client  │
│ Health Connect adapter (dev build) · SecureStore tokens        │
└──────────────────────────────┬─────────────────────────────────┘
                               │ HTTPS/JSON (full-stack mode only)
┌──────────────────────────────▼─────────────────────────────────┐
│ backend: Express routes → controllers → services → Mongoose    │
│ Auth · Player/Wallet · Quests · Tasks · Health · Workouts      │
│ Marketplace · Achievements · Challenges · Focus · Analytics    │
│ Notifications (FCM) · Admin                                    │
└──────────────────────────────┬─────────────────────────────────┘
                               │
                          MongoDB
```

**Two modes, one rulebook.** In demo mode the mobile service layer talks
to a local seeded engine; in full-stack mode it talks to the API. Both
implement the same operations and import reward/level/rank/step rules
from `shared/`, so behaviour cannot drift between modes. The UI does not
know which mode it is in.

---

## 2. Mobile modules (`mobile/`)

| Module | Responsibility |
| --- | --- |
| Screens / navigation | Expo Router routes: auth, onboarding, tabs (dashboard, quests, health, marketplace, profile), stack screens (tasks, workouts, focus, analytics, achievements, challenges, admin) |
| Design system | Colour tokens, typography, spacing, cards, XP bar, coin/rank badges, buttons — all theme-aware |
| State | Player, quests, tasks, health, marketplace, settings stores; persisted locally for offline/demo |
| Service layer | `demo` implementation (seeded data + local reward engine) and `api` implementation (REST client with token refresh), selected by `EXPO_PUBLIC_DEMO_MODE` |
| Theme engine | Turns a theme record's tokens into the live palette/gradients/backgrounds (section 6) |
| Health Connect adapter | Reads steps/distance/calories with permission handling; no-ops gracefully in Expo Go / on denial |
| Notifications | Local reminder scheduling; FCM token registration + push handling in native builds |
| Storage | SecureStore for tokens; AsyncStorage (or MMKV) for demo data, settings, cache |

---

## 3. Backend modules (`backend/`)

Layered Express app — routes stay thin, business rules live in services:

```text
src/
├── config/        # env loading/validation, DB connection
├── middleware/    # auth (JWT), admin guard, validation, rate limit, errors
├── models/        # Mongoose schemas (section 4)
├── routes/        # one router per API group (see API.md)
├── controllers/   # request/response shaping
├── services/      # wallet/rewards, quest generation, achievements,
│                  # streaks, marketplace purchase, analytics, push
├── seed/          # admin, quest templates, achievements, challenges,
│                  # 15 collections x 5 themes = 75 themes
└── utils/         # dates/timezones, pagination, idempotency helpers
```

Cross-cutting: helmet headers, CORS, request validation (zod/joi),
central error handler, structured logging, rate limits on auth and
reward endpoints.

---

## 4. Database collections (MongoDB)

| Collection | Key fields | Notes |
| --- | --- | --- |
| `users` | name, email (unique), passwordHash, googleId, role (`user`/`admin`), timezone, onboarding answers | Passwords bcrypt-hashed; Google users may have no password |
| `players` | userId, level, xp, lifetimeXp, coins, lifetimeCoinsEarned/Spent, rank, streak, longestStreak, lastActiveDate, equippedThemeId, goals | One per user; the authoritative game state |
| `walletTransactions` | userId, type (`earn`/`spend`), xpDelta, coinDelta, source, sourceId, **idempotencyKey (unique)**, balanceAfter, createdAt | Append-only ledger; every XP/coin change is a row |
| `refreshTokens` | userId, tokenHash, expiresAt, revokedAt | Hashed at rest; rotated on refresh |
| `questTemplates` | title, description, type, difficulty, target, xpReward, coinReward, active | Admin-managed pool for daily generation |
| `dailyQuests` | userId, templateId, date (player-local), target, progress, status, claimedAt | Unique per user+template+date |
| `tasks` | userId, title, priority, category, dueAt, repeat, status, completedAt | Completion grants reward once per occurrence |
| `healthDays` | userId, date, steps, distance, calories, waterMl, sleepMinutes, milestonesGranted[] | Unique per user+date; step total monotonic |
| `weightLogs` | userId, weightKg, bmi, loggedAt | BMI computed from profile height |
| `workouts` | ownerId (null = library), title, type, muscleGroup, difficulty, exercises[] | Library + user-custom |
| `workoutLogs` | userId, workoutId, durationMin, completedAt | Feeds quests/achievements/analytics |
| `collections` | name, slug (unique), description, coverAssetUrl, sortOrder, published | Marketplace grouping; launch = 15 |
| `themes` | collectionId, name, slug (unique), rarity, priceCoins, tokens {colors, gradients}, backgroundAssetUrl, published | Launch = 5 per collection, 75 total; each sold individually |
| `ownedThemes` | userId, themeId, purchasedAt, pricePaid | Unique per user+theme |
| `achievements` | key (unique), title, description, criteria, xpReward, coinReward | Definitions, admin/seed managed |
| `userAchievements` | userId, achievementId, progress, unlockedAt | Unique per user+achievement |
| `challenges` | title, type, target, startAt, endAt, xpReward, coinReward, published | Time-boxed events |
| `challengeEntries` | userId, challengeId, progress, completedAt, claimedAt | Unique per user+challenge |
| `focusSessions` | userId, minutes, type, completedAt | Pomodoro history |
| `notifications` | userId, title, body, type, readAt, createdAt | In-app inbox |
| `deviceTokens` | userId, fcmToken, platform, lastSeenAt | Push targets |

Indexes that matter: unique `users.email`, unique
`walletTransactions.idempotencyKey`, unique `dailyQuests(userId,date,templateId)`,
unique `healthDays(userId,date)`, unique `ownedThemes(userId,themeId)`,
plus `userId + createdAt` on ledger/logs for analytics.

---

## 5. Reward & wallet idempotency

The economy must never double-pay or go negative — including under
double-taps, retries, offline replays, and concurrent requests.

**Rules:**

1. **One door.** Every XP/coin change goes through a single wallet
   service (`grantReward` / `spendCoins`). Controllers never mutate
   `players.coins` directly.
2. **Idempotency keys.** Each grant carries a deterministic key, e.g.
   `quest:<userId>:<dailyQuestId>`, `task:<userId>:<taskId>:<occurrenceDate>`,
   `steps:<userId>:<date>:<milestone>`, `buy:<userId>:<themeId>`.
   The key has a **unique index** in `walletTransactions`.
3. **Insert-first.** The service inserts the ledger row; if the unique
   index rejects it (duplicate key), the reward was already granted —
   return the original result instead of paying again.
4. **Atomic balance update.** Balance changes use atomic increments
   (`$inc`) inside the same operation/transaction as the ledger insert,
   so ledger and balance can never disagree. Spending checks
   `coins >= price` atomically (conditional update); insufficient funds
   abort with `409` and no ledger row, no negative balance.
5. **Server decides amounts.** Reward values come from `shared/` tables
   and server-side state (quest difficulty, task priority, step total),
   never from client-supplied numbers. The client sends *what happened*
   (claim quest X, synced N steps); the server computes *what it pays*.
6. **Level/rank recompute.** After an XP grant, level and rank are
   recomputed from lifetime XP using the `shared/` curves; level-up coin
   bonuses are themselves idempotent ledger rows
   (`levelup:<userId>:<level>`).
7. **Streaks & achievements** are evaluated in the same service flow
   after a grant, keyed by player-local date, so a day can only count
   once toward a streak and an achievement unlocks exactly once.

Demo mode mirrors this locally: the same keys are recorded in on-device
storage before rewards are applied, so demo behaviour matches the server.

---

## 6. Theme engine

Themes are **data, not code** — that is what makes admin-added themes
possible without an app update.

A theme record carries design tokens, for example:

```json
{
  "slug": "neon-ronin-midnight",
  "name": "Midnight Ronin",
  "rarity": "epic",
  "priceCoins": 600,
  "tokens": {
    "background": "#0B0B14",
    "surface": "#16162A",
    "primary": "#7C3AED",
    "accent": "#22D3EE",
    "text": "#F4F4F8",
    "muted": "#9CA3AF",
    "gradient": ["#1E1B4B", "#0B0B14"]
  },
  "backgroundAssetUrl": "https://…/neon-ronin-midnight.png"
}
```

Engine behaviour:

- The app holds one **active theme** in state; every component reads
  colours/gradients from theme tokens via the design system — no screen
  hard-codes brand colours.
- **Equip** = swap tokens + background asset; layout, typography, and
  component structure never change, so any theme works on every screen.
- A built-in **default theme** ships in the app bundle so first launch
  and offline demo always render, even before any catalogue fetch.
- Catalogue responses are cached on-device; owned/equipped state syncs
  from the server in full-stack mode and from local storage in demo mode.
- Admin validation enforces required tokens and readable contrast pairs
  (text vs. background/surface) before a theme can be published.
- Background assets are remote URLs (CDN/hosting) in full-stack mode and
  bundled/seeded placeholders in demo mode. Commercial releases need
  original or licensed artwork — never copyrighted anime art.

**Marketplace rule (enforced in service + UI):** 15 collections × 5
themes = 75 launch themes; each theme is purchased **individually** with
coins. There is no bundle/collection purchase endpoint, by design.

---

## 7. Daily cycle: quests, streaks, resets

- On first activity of a player-local day, the server generates that
  day's quests from active templates (weighted by difficulty and player
  goals). Demo mode generates locally with the same rules.
- Progress events (task completed, steps synced, workout logged, focus
  session recorded) update matching quest/challenge/achievement
  progress in the service layer.
- Claiming a completed quest, crossing a step milestone, and finishing
  all daily quests (perfect-day bonus) all pay through the wallet.
- Streak evaluation runs on the first qualifying action of the day;
  missing a full local day resets the streak unless a freeze is consumed.
- All “today” logic uses the player's stored timezone — never server UTC
  midnight.

---

## 8. Security architecture (summary)

- bcrypt password hashing; JWT access (short-lived) + rotating,
  hashed-at-rest, revocable refresh tokens.
- Role-based admin guard; users can only access their own resources
  (ownership checked in services, not just routes).
- Validation on every input, helmet, CORS allowlist in production,
  rate limiting on auth/reward/purchase endpoints.
- Secrets only in server env; mobile bundle contains no secrets
  (`EXPO_PUBLIC_*` is public by definition).
- Health data minimised (steps/weight/BMI/water/sleep), permission-gated
  on device, never sold, deletable with the account.
