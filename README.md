# Daily Forge

### Forge Your Life. Earn Your Power.

Daily Forge is a gamified life-management and fitness app that turns ordinary
days into quests. Complete tasks, walk, train, focus, and build streaks to earn
**XP**, **coins**, **levels**, and **ranks** — then spend coins on anime-inspired
themes in the marketplace to make the app truly yours.

Built by **Nikhil Malakala**.

> **Status:** Active development. The app runs fully offline in **demo mode**
> (seeded data, no backend required) and can optionally connect to the
> Express + MongoDB backend for accounts, sync, marketplace, and admin.

---

## Table of Contents

- [Philosophy](#philosophy)
- [Features](#features)
- [Architecture](#architecture)
- [Design Identity](#design-identity)
- [Quick Start — Demo Mode (no backend)](#quick-start--demo-mode-no-backend)
- [Quick Start — Full Stack](#quick-start--full-stack)
- [Backend Setup](#backend-setup)
- [Mobile Setup](#mobile-setup)
- [Android Build (EAS)](#android-build-eas)
- [Deploying the Backend](#deploying-the-backend)
- [API Overview](#api-overview)
- [Gamification Rules](#gamification-rules)
- [Marketplace Rule](#marketplace-rule)
- [Security & Privacy](#security--privacy)
- [Testing](#testing)
- [Honest Limitations & External Setup](#honest-limitations--external-setup)
- [Roadmap](#roadmap)
- [Documentation](#documentation)
- [Author](#author)

---

## Philosophy

Most productivity apps punish you with red badges and guilt. Daily Forge does
the opposite:

1. **Every day is a quest board, not a to-do graveyard.** Small wins count.
2. **Progress must be visible.** XP bars, levels, ranks, streaks, and coins
   make effort tangible the moment it happens.
3. **Health is part of the game, not a separate app.** Steps, BMI, workouts,
   water, and sleep sit beside tasks and focus sessions.
4. **Rewards are earned, never bought with real money for power.** Coins come
   from doing the work. Themes are cosmetic identity, not pay-to-win.
5. **Offline-first demo, online when you want it.** Anyone can open the app
   and play immediately; accounts and sync are an upgrade, not a gate.

The fantasy is simple: you are a player levelling up in real life. The forge
is your daily routine. The power is earned.

---

## Features

### Auth & Onboarding
- Email + password registration and login (bcrypt-hashed passwords, JWT
  access + refresh tokens).
- Google sign-in support (requires your own Google OAuth credentials — see
  [Honest Limitations](#honest-limitations--external-setup)).
- Guest / demo entry with seeded data, no account needed.
- Onboarding flow: name, avatar, goals, activity level, height/weight
  (for BMI), daily step goal, and theme preference.
- Secure token storage on device; automatic refresh and logout on expiry.

### Player: XP, Coins, Levels & Ranks
- Player profile with avatar, title, level, XP progress bar, coin balance,
  current rank, and streak flame.
- XP levels the player up; coins are the spendable currency (see
  [Gamification Rules](#gamification-rules)).
- Ranks from **E → D → C → B → A → S → SS → SSS → National Level → Mythic**, earned by level (see [Gamification Rules](#gamification-rules)).
- Level-up and rank-up celebrations, reward history / wallet ledger.

### Dashboard & Daily Quests
- Home dashboard: today's quests, XP/coin summary, step ring, streak,
  active challenge, and quick actions.
- Auto-generated daily quests (e.g. walk X steps, complete Y tasks, one
  workout, one focus session, drink water) that reset at local midnight.
- Quest difficulty tiers (Easy / Normal / Hard / Epic) with scaled rewards.
- Claim flow with idempotent rewards — a quest can never pay out twice.

### Tasks
- Create, edit, complete, and delete tasks with priority, category,
  due date/time, and repeat rules (daily / weekly / custom days).
- Completing tasks grants XP + coins scaled by priority.
- Filters (today, upcoming, completed, by category) and search.

### Step Counter (Health Connect)
- Android step counting via **Health Connect** (steps, distance, calories
  where available), with explicit user permission.
- Daily step goal, progress ring, and step milestone rewards
  (2,000 / 5,000 / 8,000 / 10,000 / 15,000 steps).
- Manual step entry fallback and simulated steps in demo mode.
- Requires a **development build** — Health Connect does not work in Expo Go
  (see [Mobile Setup](#mobile-setup)).

### BMI & Health
- Height/weight profile, BMI calculation with category bands
  (underweight / normal / overweight / obese) shown neutrally and privately.
- Weight log with trend chart, water intake tracker, sleep log.
- Health data stays on device in demo mode; synced only to your own
  backend account in full-stack mode.

### Workouts
- Workout library by muscle group / type (strength, cardio, flexibility,
  home / no-equipment), with sets, reps, duration, and difficulty.
- Start a workout session, log completion, earn XP + coins.
- Custom workout creation and weekly workout goal.

### Anime Marketplace — 15 Collections × 5 Themes = 75 Themes
- **15 anime-inspired collections, 5 themes each, 75 themes total.**
- Themes change app colours, gradients, backgrounds, accent art, and
  player-card styling.
- **Every theme is sold individually for coins** — there are no collection
  bundles (see [Marketplace Rule](#marketplace-rule)).
- Preview before buying, owned/equipped states, equip instantly.
- New collections/themes can be added from the admin panel with **no app
  code change** (see [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)).

### Achievements, Streaks & Challenges
- Achievements for first steps, task milestones, workout counts, focus
  time, streak lengths, level/rank milestones, and marketplace collecting.
- Daily streaks with streak-freeze style protection rules defined in
  [Gamification Rules](#gamification-rules).
- Time-boxed challenges (e.g. 7-day step challenge, 30-day workout
  challenge) with progress tracking and completion rewards.

### Focus Tools
- Pomodoro-style focus timer (configurable focus/break lengths) that
  grants XP for completed sessions.
- Focus session history feeding analytics.

### Analytics
- Weekly/monthly charts: XP earned, tasks completed, steps, workouts,
  focus minutes, weight/BMI trend, coin earnings vs. spending.
- Best streak, completion rate, and personal records.

### Notifications
- Local reminders (daily quest reset, task due, workout reminder,
  streak-at-risk) that work without a server.
- Push notifications via Firebase Cloud Messaging (FCM) in full-stack
  mode — requires your own Firebase project (see limitations).

### Admin
- Admin login (role-gated) with dashboard stats (users, quests completed,
  coins issued/spent, popular themes).
- Manage users, daily-quest templates, challenges, achievements.
- **Marketplace management:** create/edit collections and themes, set coin
  prices, publish/unpublish — changes reach the app without an app update.
- Seed script creates the initial admin account and catalogue.

---

## Architecture

Daily Forge is a monorepo with three packages:

```text
daily-forge/
├── mobile/     # Expo + React Native + TypeScript app (Android-first)
├── backend/    # Express + TypeScript REST API + MongoDB (Mongoose)
├── shared/     # Shared TypeScript types, constants & gamification rules
├── docs/       # Setup, API, architecture & development guides
└── README.md
```

| Package | Stack | Responsibility |
| --- | --- | --- |
| `mobile/` | Expo, React Native, TypeScript, Expo Router, Zustand/Context state, AsyncStorage/SecureStore | UI, demo mode with seeded offline data, Health Connect (dev build), local notifications, theme engine |
| `backend/` | Node.js, Express, TypeScript, Mongoose/MongoDB, JWT, bcrypt, zod/joi validation, helmet, rate limiting | Auth, player/XP/coin wallet, quests, tasks, health sync, workouts, marketplace, achievements, challenges, analytics, admin |
| `shared/` | TypeScript | DTOs/types, enums, reward tables, level/rank curves, step milestones — one source of truth used by both sides |

Key principles:

- **Demo mode is a first-class citizen.** The mobile app ships with seeded
  data and a local reward engine so it is fully playable offline in Expo Go.
- **The server is authoritative in full-stack mode.** XP/coin changes go
  through idempotent wallet transactions; the client never just adds coins.
- **Themes are data, not code.** Collections/themes are records with colour
  tokens and asset URLs, rendered by a theme engine in the app.
- **Shared rules.** Reward amounts, level curves, and rank thresholds live
  in `shared/` so demo mode and the backend can never drift apart.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for modules, database
collections, wallet idempotency, and the theme engine in detail.

---

## Design Identity

- **Name / tagline:** Daily Forge — *“Forge Your Life. Earn Your Power.”*
- **Mood:** Dark forge meets anime player-card. Charcoal/near-black
  backgrounds, ember-orange primary accent, molten-gold for coins and
  rewards, electric violet/blue secondary accents per theme.
- **Typography:** Bold, condensed display type for levels/ranks/numbers;
  clean sans for body text. Big numerals — progress should read at a glance.
- **Surfaces:** Rounded cards with subtle gradients and glow on interactive
  elements; rank badges (E–S) as collectible emblems; XP bar as a
  “forge heat” meter that fills and ignites on level-up.
- **Themes:** Each of the 75 marketplace themes re-skins colour tokens,
  gradients, and background art while keeping layout and readability fixed.
- **Motion:** Short, satisfying reward animations (coin burst, XP fill,
  level-up flare) — celebration without slowing the user down.
- **Accessibility:** Minimum contrast for text on themed backgrounds,
  touch targets ≥ 44dp, and no information conveyed by colour alone
  (ranks and quest states always have labels/icons too).

---

## Quick Start — Demo Mode (no backend)

The fastest way to see Daily Forge. No database, no server, no accounts.

**Prerequisites:** Node.js 18+ and the **Expo Go** app on your Android phone
(or an Android emulator).

```bash
cd daily-forge/mobile
npm install
npx expo start
```

Then scan the QR code with Expo Go (Android) or press `a` for an emulator.

What demo mode gives you:

- Seeded player (level, XP, coins, rank, streak), quests, tasks, workouts,
  achievements, challenges, and the full 75-theme marketplace catalogue.
- Fully working reward loop: complete quests/tasks/workouts/focus sessions,
  earn XP + coins, level up, buy and equip themes.
- Simulated/manual steps (Health Connect needs a dev build — see below).
- Data persists locally on the device; resettable from Settings.

Demo mode is on by default when no API URL is configured, or explicitly:

```bash
# mobile/.env
EXPO_PUBLIC_DEMO_MODE=true
```

---

## Quick Start — Full Stack

```bash
# 1) Backend
cd daily-forge/backend
cp .env.example .env        # fill in values (see table below)
npm install
npm run seed                # admin user + quests + 75 themes + achievements
npm run dev                 # API on http://localhost:5000

# 2) Mobile (new terminal)
cd daily-forge/mobile
cp .env.example .env        # set EXPO_PUBLIC_API_URL, DEMO_MODE=false
npm install
npx expo start
```

On a physical phone, `localhost` points at the phone, not your computer —
use your computer's LAN IP, e.g. `EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api`,
with phone and computer on the same Wi-Fi.

---

## Backend Setup

**Prerequisites:** Node.js 18+, MongoDB (local install **or** a free
MongoDB Atlas cluster).

### Environment variables (`backend/.env`)

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `PORT` | No (default `5000`) | `5000` | API port |
| `NODE_ENV` | No | `development` / `production` | Runtime mode |
| `MONGODB_URI` | **Yes** | `mongodb://127.0.0.1:27017/daily-forge` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | **Yes** | long random string | Signs access tokens |
| `JWT_REFRESH_SECRET` | **Yes** | different long random string | Signs refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Access token lifetime |
| `JWT_REFRESH_EXPIRES_IN` | No | `30d` | Refresh token lifetime |
| `BCRYPT_SALT_ROUNDS` | No | `10` | Password hashing cost |
| `CORS_ORIGIN` | No | `*` in dev, your domain in prod | Allowed origins |
| `GOOGLE_CLIENT_ID` | For Google auth | `xxxx.apps.googleusercontent.com` | Verifies Google ID tokens |
| `GOOGLE_CLIENT_SECRET` | For Google auth | — | Google OAuth (web flow) |
| `FCM_SERVER_KEY` / Firebase service account | For push | — | Sending push notifications |
| `ADMIN_EMAIL` | For seed | `admin@dailyforge.app` | Seeded admin login |
| `ADMIN_PASSWORD` | For seed | strong password | Seeded admin password |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | No | `900000` / `300` | API rate limiting |

Generate strong secrets, e.g. `openssl rand -hex 32`. Never commit `.env`
(it is gitignored; only `.env.example` is tracked).

### MongoDB — local or Atlas

- **Local:** install MongoDB Community, start the service, use
  `mongodb://127.0.0.1:27017/daily-forge`.
- **Atlas:** create a free cluster at
  [cloud.mongodb.com](https://cloud.mongodb.com), add a database user,
  allow your IP (or `0.0.0.0/0` for development only), and use the
  `mongodb+srv://user:password@cluster.../daily-forge` string.

### Seed & run

```bash
cd backend
npm install
npm run seed     # idempotent: admin, quest templates, achievements,
                 # challenges, 15 collections × 5 themes = 75 themes
npm run dev      # development (watch mode)
npm run build && npm start   # production build
```

Health check: `GET http://localhost:5000/api/health`.

Detailed steps: [docs/SETUP.md](docs/SETUP.md).

---

## Mobile Setup

```bash
cd mobile
npm install
cp .env.example .env
npx expo start        # scan QR with Expo Go, or press a / i
```

### Mobile environment variables (`mobile/.env`)

| Variable | Example | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_DEMO_MODE` | `true` / `false` | Offline seeded demo vs. live API |
| `EXPO_PUBLIC_API_URL` | `http://192.168.1.10:5000/api` | Backend base URL (full-stack mode) |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | `xxxx.apps.googleusercontent.com` | Google sign-in |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | `yyyy.apps.googleusercontent.com` | Google sign-in (Android) |

Only `EXPO_PUBLIC_*` variables are exposed to the app — never put secrets here.

### Expo Go vs. development build (be honest with yourself)

| Capability | Expo Go | Dev build (EAS / `expo run:android`) |
| --- | --- | --- |
| UI, quests, tasks, workouts, marketplace, demo mode | ✅ | ✅ |
| Local notifications | ✅ (basic) | ✅ |
| **Health Connect step counting** | ❌ native module unavailable | ✅ |
| Google sign-in (native) | ⚠️ limited / web flow | ✅ |
| Push notifications (FCM) | ❌ (SDK 53+ removed from Expo Go on Android) | ✅ |
| Custom native config / app icon / splash | ⚠️ limited | ✅ |

**Rule of thumb:** demo and UI development in Expo Go; anything touching
Health Connect, native Google auth, or push needs a development build:

```bash
cd mobile
npx expo install expo-dev-client
eas build --profile development --platform android   # or: npx expo run:android
```

Then start with `npx expo start --dev-client`. Full Health Connect
permission steps are in [docs/SETUP.md](docs/SETUP.md).

---

## Android Build (EAS)

```bash
cd mobile
npm install -g eas-cli
eas login
eas build:configure
```

`eas.json` profiles (typical):

| Profile | Output | Use |
| --- | --- | --- |
| `development` | APK with dev client | Health Connect / native testing |
| `preview` | Installable APK | Sharing with testers / recruiters |
| `production` | AAB | Google Play submission |

```bash
eas build --profile preview --platform android       # installable APK
eas build --profile production --platform android    # Play Store AAB
eas submit --platform android                        # after Play setup
```

Before a store release you will need: a Google Play developer account,
app signing (EAS can manage the keystore), a privacy policy URL, store
listing assets, and a Health Connect data-use declaration (see limitations).

---

## Deploying the Backend

Any Node host works (Render, Railway, Fly.io, a VPS, etc.):

1. Provision MongoDB Atlas and copy the `mongodb+srv://` URI.
2. Set all required env vars on the host (table above) — use fresh,
   production-only JWT secrets and a strong `ADMIN_PASSWORD`.
3. Build & start: `npm install && npm run build && npm start`
   (set the host's start command accordingly; the app binds to `PORT`).
4. Run the seed once against production: `npm run seed`.
5. Point the mobile app at it:
   `EXPO_PUBLIC_API_URL=https://your-api.example.com/api`,
   `EXPO_PUBLIC_DEMO_MODE=false`, then rebuild the app.
6. Put the API behind HTTPS (the host usually provides this) and restrict
   `CORS_ORIGIN` to your domains. Never ship a production app talking to
   plain HTTP.

---

## API Overview

Base URL: `/api`. All responses are JSON. Authenticated routes need
`Authorization: Bearer <accessToken>`. Full reference: [docs/API.md](docs/API.md).

| Group | Example endpoints | Auth |
| --- | --- | --- |
| Health | `GET /health` | Public |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/google`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` | Mixed |
| Player | `GET /player/profile`, `PATCH /player/profile`, `GET /player/wallet`, `GET /player/transactions` | User |
| Daily Quests | `GET /quests/today`, `POST /quests/:id/claim` | User |
| Tasks | `GET/POST /tasks`, `PATCH/DELETE /tasks/:id`, `POST /tasks/:id/complete` | User |
| Health | `GET/POST /health/steps`, `GET/POST /health/weight`, `GET /health/bmi`, `POST /health/water`, `POST /health/sleep` | User |
| Workouts | `GET /workouts`, `POST /workouts`, `POST /workouts/:id/complete`, `GET /workouts/history` | User |
| Marketplace | `GET /marketplace/collections`, `GET /marketplace/themes`, `POST /marketplace/themes/:id/buy`, `POST /marketplace/themes/:id/equip`, `GET /marketplace/owned` | User |
| Achievements | `GET /achievements`, `GET /achievements/mine` | User |
| Challenges | `GET /challenges`, `POST /challenges/:id/join`, `GET /challenges/mine` | User |
| Focus | `POST /focus/sessions`, `GET /focus/history` | User |
| Analytics | `GET /analytics/summary`, `GET /analytics/weekly`, `GET /analytics/monthly` | User |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/device-token` | User |
| Admin | `GET /admin/stats`, `GET /admin/users`, CRUD `/admin/collections`, CRUD `/admin/themes`, CRUD `/admin/quest-templates`, CRUD `/admin/challenges` | Admin |

---

## Gamification Rules

These rules live in `shared/` and are enforced identically in demo mode
(local engine) and on the server (authoritative wallet).

### Rewards (typical values)

| Action | XP | Coins |
| --- | --- | --- |
| Complete a task (easy / medium / hard) | 10 / 25 / 50 | 5 / 10 / 25 |
| Complete a daily quest (Easy / Normal / Hard / Epic) | 25 / 50 / 100 / 200 | 10 / 25 / 50 / 100 |
| Complete a workout | 60 | 30 |
| Focus session | 20 | 10 |
| Journal entry / water goal / sleep log | 10 | 5 |
| Weekly challenge completed | 150 | 75 |
| Finish all daily quests (perfect day bonus) | 100 | 50 |
| Level up | — | 50 bonus coins |
| Achievement unlocked | varies | varies |
| Challenge completed | varies | varies |

Rewards are granted **once per action** via idempotency keys (e.g.
`quest:<userId>:<questId>:<date>`); retries and double-taps cannot
double-pay. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Levels

- Level 1 starts at 0 XP. XP needed to advance grows in tiers
  (defined in `shared/`): 100 XP/level for levels 1–5, 200 for 6–10,
  350 for 11–20, 500 for 21–30, 750 for 31–50, and 1,000 beyond —
  so early levels come fast and later levels are earned.
- Levelling up grants bonus coins and may unlock titles/achievements.

### Ranks (by level)

| Rank | Level required |
| --- | --- |
| E | 1 |
| D | 5 |
| C | 10 |
| B | 20 |
| A | 30 |
| S | 40 |
| SS | 50 |
| SSS | 60 |
| National Level | 75 |
| Mythic | 90 |

### Step milestones (per day)

| Steps | XP | Coins |
| --- | --- | --- |
| 2,000 | 10 | 5 |
| 5,000 | 25 | 10 |
| 8,000 | 40 | 20 |
| 10,000 (default goal) | 50 | 25 |
| 15,000 | 75 | 40 |

Milestones pay out once per day each, in order, as the day's step total
crosses them.

### Streaks

- Completing at least one daily quest (or reaching the step goal) keeps
  the streak alive for that local day.
- Missing a day resets the streak to 0 unless a streak-freeze item
  (earned from achievements/challenges) is consumed automatically.
- Streak milestones (3 / 7 / 14 / 30 / 100 days) grant achievements and
  bonus coins.

---

## Marketplace Rule

> **15 collections × 5 themes = 75 themes. Every theme is bought
> individually with coins. There are no collection bundles, no
> “buy the whole set” discount packs, and no real-money purchases.**

- A collection is a browsing/identity grouping (e.g. *Crimson Blade*,
  *Neon Ronin*, *Sakura Spirit*); owning one theme from a collection
  grants nothing else from that collection.
- Each theme has its own coin price by tier: **250 coins (basic),
  400 (premium), or 600 (legendary)**. The default theme is free.
- Buying is idempotent and balance-checked on the server; insufficient
  coins → no sale, no negative balance, ever.
- Equipping is free and instant; owned themes are permanent.
- Admins can add new collections/themes (making it 16 × 5, etc.) from the
  admin panel without an app update — the “75” is the launch catalogue,
  not a hard-coded limit.

The 15 launch collections are: Solo Leveling, Dragon Ball, One Piece,
Naruto, Jujutsu Kaisen, Demon Slayer, Attack on Titan, Bleach, Black
Clover, Hunter x Hunter, My Hero Academia, Chainsaw Man, Blue Lock,
Tokyo Ghoul, and The Eminence in Shadow — 5 themes each, all collections
equal in structure and presentation. Theme prices are **250 / 400 / 600
coins** by tier (basic / premium / legendary); the default theme is free
and always owned. Artwork is original anime-*inspired* visual design
(motif, symbol, gradient/palette) — no copyrighted art, logos, or
character likenesses are bundled. Collection/theme names reference
well-known anime, so see the licensing limitation below before any
commercial release.

---

## Security & Privacy

- Passwords hashed with **bcrypt**; never stored or logged in plain text.
- **JWT** access tokens (short-lived) + rotating refresh tokens; refresh
  tokens are revocable on logout.
- Input validation on every endpoint, **helmet** headers, **rate
  limiting** on auth and reward endpoints, CORS restricted in production.
- The server — never the client — decides XP/coin balances in full-stack
  mode; every change is a ledger transaction with an idempotency key.
- Admin routes are role-gated and separate from normal user routes.
- **Health data is sensitive.** Steps/weight/BMI/water/sleep are collected
  only with explicit permission (Health Connect consent on Android),
  used only for the player's own progress/rewards, never sold, and
  deletable by deleting the account/data. In demo mode health data never
  leaves the device.
- Secrets live in `.env` files that are gitignored; only `.env.example`
  templates are committed. Rotate any secret that was ever shared.
- Before a public launch: add a privacy policy, account/data deletion
  flow, and the Play Store health-data declarations.

---

## Testing

```bash
# Backend
cd backend
npm test            # unit/integration tests (Jest + Supertest)
npm run typecheck   # tsc --noEmit
npm run lint

# Mobile
cd mobile
npm test            # component/unit tests (Jest)
npm run typecheck
npm run lint
npx expo-doctor     # Expo project health check

# Shared
cd shared
npm run typecheck
```

Reward/wallet logic (idempotency, insufficient-balance purchases, level
curve, step milestones) is the priority test surface — a bug there is a
bug in the game's economy. Manual QA checklist: fresh demo install,
complete/claim every quest type, buy + equip a theme, kill/reopen the app
mid-reward, airplane-mode demo play, and (dev build) Health Connect
grant/deny/revoke permission flows.

---

## Honest Limitations & External Setup

Daily Forge works out of the box in demo mode. The following need **your
own external accounts/credentials or a native build** — they cannot be
shipped pre-configured in this repo:

1. **Google sign-in** — create a Google Cloud project, configure the OAuth
   consent screen, and create Web + Android OAuth client IDs (Android
   needs your app's package name + SHA-1 fingerprint). Put them in the
   env files. Without this, email/password and demo login still work.
2. **Push notifications (FCM)** — create a Firebase project, add the
   Android app (`google-services.json`), and provide the FCM/service-account
   credentials to the backend. Push does **not** work in Expo Go on
   Android (SDK 53+); local reminders work without Firebase.
3. **Health Connect steps** — requires a **development/EAS build** (not
   Expo Go), an Android device with Health Connect installed, user
   permission grant, and — for Play Store release — Google's health-data
   declaration and review. Denied permission falls back to manual/simulated
   steps.
4. **Licensed artwork/names for commercial use** — theme artwork is
   original anime-*inspired* design (motifs, symbols, palettes), but the
   15 collection names reference well-known anime titles. Do not ship
   copyrighted/trademarked anime characters, names, logos, or artwork
   commercially without licences from the rights holders; rename
   collections and/or licence original art before monetising.
5. **MongoDB & hosting** — full-stack mode needs your own MongoDB
   (local/Atlas) and a host for the backend; demo mode needs neither.
6. **Play Store release** — needs a Play developer account, signing keys,
   privacy policy, store assets, and policy declarations (health data,
   notifications). EAS builds the binary; it does not publish it for you.
7. **iOS** — the codebase is cross-platform React Native, but HealthKit,
   Apple sign-in, APNs push, and App Store review are not set up; Android
   is the supported target for now.
8. **No real-money payments** — coins are earned in-game only. Adding
   IAP later means Play Billing, tax/compliance work, and rebalancing.

---

## Roadmap

| Phase | Scope | Status |
| --- | --- | --- |
| 1. Foundation | Monorepo, design system, auth/onboarding, player XP/coins/levels/ranks, demo mode | 🔨 In development |
| 2. Core loop | Dashboard, daily quests, tasks, streaks, achievements | 🔨 In development |
| 3. Health & training | Health Connect steps + milestones, BMI/health logs, workouts | 🔨 In development |
| 4. Marketplace | 15 collections × 5 themes = 75 individual themes, buy/equip, theme engine | 🔨 In development |
| 5. Depth | Challenges, focus tools, analytics | 📋 Planned / partial |
| 6. Platform | Admin panel, push notifications (FCM), Google auth hardening | 📋 Planned / partial |
| 7. Release | EAS production build, Play Store listing, privacy policy, beta testing, polish | 📋 Planned |

Status reflects the current build honestly: features above are described
as designed/implemented in code, but external services (Google, FCM,
Health Connect on-device, Play Store) only become real once you complete
the setup in [docs/SETUP.md](docs/SETUP.md).

---

## Documentation

- [docs/SETUP.md](docs/SETUP.md) — detailed environment, Android,
  Health Connect, FCM, and Google auth setup.
- [docs/API.md](docs/API.md) — endpoint groups, auth, payloads, errors.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — modules, database
  collections, reward/wallet idempotency, theme engine.
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) — dev workflow and adding a
  collection/theme via admin with no app code change.

---

## Author

**Nikhil Malakala** — CSE student, full-stack (MERN/React) developer.
Daily Forge: *Forge Your Life. Earn Your Power.*

---

## Download

- **Android APK:** [Download daily-forge.apk](https://github.com/nikhilmalakala/daily-forge/releases/latest/download/daily-forge.apk)
- **Source ZIP:** [Download main.zip](https://github.com/nikhilmalakala/daily-forge/archive/refs/heads/main.zip)

> The APK link serves the file once a GitHub Release is published with
> `daily-forge.apk` attached as a release asset. Build it with EAS
> (`eas build --profile preview --platform android`, see
> [Android Build (EAS)](#android-build-eas)) or locally
> (`npx expo run:android --variant release`), rename the output to
> `daily-forge.apk`, and attach it to the latest GitHub Release.
> Until that release exists, use demo mode via Expo Go (see
> [Quick Start](#quick-start--demo-mode-no-backend)) or the source ZIP above.
