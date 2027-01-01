# ⚔️ Daily Forge

### Forge Your Life. Earn Your Power.

**Daily Forge is a gamified productivity, fitness, and personal-development app that turns real life into an RPG.** Complete quests, walk, train, and focus to earn **XP, coins, levels, and ranks (E → Mythic)** — then spend coins on anime themes in the marketplace to make the app truly yours.

> **Latest release:** v6.2.0 full Android app · Google sign-in + email verification · native step counter · 75 anime themes · Built by **Nikhil Malakala**

---

## ✨ Highlights

- **Real accounts** — Continue with Google, or register with email + verification link, password reset, and cloud profile sync (Firebase Auth + Firestore).
- **Native step counter** — uses your phone's hardware step sensor; steps count even while the app is closed, with daily reset, verified-step badge, and milestone rewards.
- **15 anime collections × 5 themes = 75 themes** — every theme unlocks individually with coins (no bundles). Character artwork as full-screen backgrounds (back view) and floating panels/cards (front view); equipping a theme re-skins the whole app.
- **Full game loop** — daily quests, custom tasks, XP/levels/ranks, coins, streaks, achievements, focus timer, water tracking.
- **Fitness built in** — steps, BMI calculator + history, workout plans with completion rewards.
- **Security hardened** — XSS sanitization, no stored passwords/tokens, hardened WebView, single-use deep-link auth token, strict Firestore rules, anti-cheat caps.
- **Works offline too** — one-tap offline demo mode; dark RPG poster UI with dumbbell forge logo.

## 🎮 Game Systems

### Player Progression
- XP is permanent and levels you up; coins are spendable on themes only — power is earned, never bought.
- Ranks: **E → D → C → B → A → S → SS → SSS → National Level → Mythic**, earned by level.
- Rewards: easy task 10 XP/5 coins · medium 25/10 · hard 50/25 · workout 60/30 · step milestone 50/25 · weekly challenge 150/75. Duplicate claims are prevented.

### Quests & Tasks
- Daily quests reset every day; create custom tasks with category, priority, and difficulty.
- Home dashboard: level/rank, glowing XP bar, coins, streak, steps, daily completion, water, focus timer, motivational theme hero.

### Fitness
- **Steps:** hardware sensor counting with `ACTIVITY_RECOGNITION` permission, verified vs manual logging, milestones at 2,000 / 5,000 / 8,000 / 10,000 / 15,000 steps (once per day each).
- **BMI:** height/weight profile, BMI with category bands, weight history.
- **Workouts:** plans by goal/level/location with exercises, sets/reps/rest guidance, finish rewards (once per day per plan).

### Marketplace — 75 Themes
15 collections, 5 themes each, all equal: **Solo Leveling, Dragon Ball, One Piece, Naruto, Jujutsu Kaisen, Demon Slayer, Attack on Titan, Bleach, Black Clover, Hunter × Hunter, My Hero Academia, Chainsaw Man, Blue Lock, Tokyo Ghoul, The Eminence in Shadow.**

- Preview any theme full-screen, buy individually (250 / 400 / 600 coins by tier), equip instantly, owned forever.
- Back-view artwork = app background + hero banner; front-view artwork = floating medallion, marketplace cards, preview, avatar.
- Each of the 5 themes per collection has its own palette, aura tint, and filter — main-menu icons stay fixed for usability.

### Achievements, Focus & More
- Achievements for quests, steps, workouts, streaks, levels, and collecting.
- Pomodoro focus timer, water tracker, profile/stats, in-app update checker (GitHub Releases).

## 🔐 Auth & Security

- **Firebase Auth** (project `daily-forge-f122c`): Google sign-in via hosted auth page + deep-link return, email/password with verification required before login, password-reset emails.
- **Firestore** (asia-south1) profile sync with strict rules: each user can only read/write their own document, field whitelist + type/range validation, bounded XP/coin jumps, everything else denied.
- **Hardening (v6.2.0):** full state sanitization + XSS escaping, legacy tokens/passwords stripped from storage, WebView file/mixed-content access disabled, navigation allowlist, CSP + no-referrer, `allowBackup=false`, no cleartext traffic, anti-cheat caps (steps ≤ 60,000/day, bounded daily XP/coin gains).
- Honest limit: coins/XP/steps are client-reported within caps; full anti-cheat would need server-side reward validation (Cloud Functions).

## 📸 Screenshots

> _Screenshots coming soon — home dashboard, marketplace themes, fitness, and profile._

<!-- TODO: add screenshots, e.g. ![Home](docs/screenshot-home.png) -->

## 🛠️ Tech Stack

Daily Forge ships in two forms in this project family:

| Version | Stack | Notes |
| --- | --- | --- |
| **Full app (current release, v6.2.0)** | Single-file web app (HTML/CSS/JS) in a native Android WebView wrapper (Java) | Tiny ~2.3 MB APK, Firebase Auth/Firestore, native step-sensor bridge, anime artwork assets |
| **React Native version (this repo)** | Expo SDK 52, React Native, TypeScript, Expo Router | `mobile/` app with offline demo mode + Health Connect structure |
| **Backend (this repo)** | Node.js, Express, TypeScript, MongoDB/Mongoose, JWT, bcrypt | REST API: auth, player wallet, quests, tasks, health, workouts, marketplace, admin |
| **Shared** | TypeScript | Gamification rules, reward tables, level/rank curves, theme catalogue |

## 🚀 Run It

### Android (recommended)
Download the APK from the [Download](#-download) section below, install (allow "install from unknown sources" if asked — debug-signed), then **Continue with Google** or register with your email and verify it. Allow the **Physical activity** permission in Fitness for real step counting.

### React Native demo (no backend)
```bash
cd mobile && npm install && npx expo start
```
Scan the QR with Expo Go. Demo mode is fully playable offline with seeded data.

### Full stack (RN + backend)
```bash
# Backend
cd backend && cp .env.example .env   # set MONGODB_URI + JWT secrets
npm install && npm run seed && npm run dev

# Mobile (new terminal)
cd mobile && cp .env.example .env    # set EXPO_PUBLIC_API_URL
npm install && npx expo start
```

### Rebuild the full-app APK
Needs JDK 17 + Android SDK 34. No Gradle — `aapt2` + `javac` + `d8` + `zipalign` + `apksigner`:
```bash
./scripts/build-apk.sh
```
Firebase setup for your own project is documented in `FIREBASE-SETUP.md` in the full-app source.

## 📁 Project Structure

```text
daily-forge/
├── mobile/     # Expo React Native app (TypeScript, Expo Router)
├── backend/    # Express + TypeScript + MongoDB REST API
├── shared/     # Gamification rules, types, theme catalogue
├── docs/       # Setup, API, architecture & development guides
└── README.md
```

Full-app (v6.2.0) source: single-file `index.html` + Android wrapper + `auth.html` hosted Google sign-in page + `firestore.rules` + theme artwork (`img/`).

## 📝 Changelog (recent)

- **v6.2.0** — Security hardening: XSS/state sanitization, credential/token cleanup, WebView lockdown, strict Firestore rules, anti-cheat caps.
- **v6.1.0** — Empty auth fields (no prefilled demo details); hosted Google sign-in page with deep-link return.
- **v6.0.0** — Firebase project live: Google + email verification auth, Firestore sync.
- **v5.1.0** — Front-view artwork for floating panels/cards, back-view backgrounds.
- **v5.0.0** — Real anime character artwork for all 15 collections.
- **v4.0.0** — Native hardware step counter.
- **v3.0.0** — Full standalone app (fresh install, dumbbell icon).
- **v1.0.0** — Original React Native release via GitHub Actions.

## ⚠️ Notes

- Theme collection names reference well-known anime; artwork is used for personal/portfolio use. A commercial/Play Store release would need renamed original collections and licensed art.
- Google sign-in needs internet; offline demo mode works without an account.

## 👤 Author

**Nikhil Malakala** — CSE student at Aditya University, full-stack (MERN/React) developer.
GitHub: [@nikhilmalakala](https://github.com/nikhilmalakala)

*Forge Your Life. Earn Your Power.* ⚔️

---

## ⬇️ Download

- **📱 Android APK (v6.2.0 — full app):** [Download daily-forge-full.apk](https://github.com/nikhilmalakala/daily-forge/releases/latest/download/daily-forge-full.apk)
- **🗜️ Source ZIP:** [Download main.zip](https://github.com/nikhilmalakala/daily-forge/archive/refs/heads/main.zip)
