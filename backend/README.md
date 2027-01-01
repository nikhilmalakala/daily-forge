# Daily Forge — Backend

**Forge Your Life. Earn Your Power.** Node + Express + TypeScript REST API, MongoDB/Mongoose, JWT auth.

## Run
```bash
cp .env.example .env   # set MONGODB_URI, JWT_SECRET
npm install
npm run seed           # reward config, achievements, workout plans, quest templates, challenges,
                       # theme catalog from ../shared/themeCatalog.ts (15 collections x 5 + free default)
npm run dev            # tsx watch, PORT=4000
npm run build && npm start
npm test               # vitest unit + integration (mongodb-memory-server)
```
Optional admin seed: set `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` before `npm run seed`.

## Shared contracts (`../shared/`, plain TS, no deps — import from mobile too)
- `types.ts` — Role, TaskDifficulty, ThemeDefinition/Collection, PlayerStats, UserProfile, ApiSuccess/ApiError
- `level.ts` — XP curve (L1-5:100, 6-10:200, 11-20:350, 21-30:500, 31-50:750, 51+:1000 per level),
  `levelFromTotalXp`, ranks E/D/C/B/A/S/SS/SSS/National Level/Mythic (levels 1/5/10/20/30/40/50/60/75/90)
- `rewards.ts` — defaults: easy 10XP/5c, medium 25/10, hard 50/25, workout 60/30, step milestone 50/25,
  weekly challenge 150/75; step milestones 2k:10/5, 5k:25/10, 8k:40/20, 10k:50/25, 15k:75/40
- `bmi.ts` — BMI + adult classification, age-guarded (<18/unknown → `not-applicable-under-18`)
- `themes.ts` — `normalizeThemeCatalog()` (catalog tiers basic/premium/legendary → rarities common/epic/legendary)
- `themeCatalog.ts` — 75-theme catalog (catalog agent; backend seeds from it, never edits it)

All responses: `{ success: true, data }` or `{ success: false, error: { code, message, details? } }`.
Auth: `Authorization: Bearer <JWT>`. Mutating routes accept an `Idempotency-Key` header (replay returns stored response).
Dates are UTC `YYYY-MM-DD` keys. Rewards are **server-side only** — client-sent xp/coins are stripped by validation.

## Endpoints
- Health: `GET /health`
- Auth: `POST /api/auth/register|login|google|forgot-password|reset-password`, `GET /api/auth/me`, `DELETE /api/auth/account`
  - Google: send `{ idToken }`; verified against Google tokeninfo + `GOOGLE_CLIENT_ID` audience. Unconfigured → `501` (never fakes success).
  - Forgot/reset: hashed single-use token, 1h expiry. Email delivery not wired (TODO provider); token only returned in `NODE_ENV=test`.
- Profile: `GET|PUT /api/profile`, `POST /api/profile/onboarding`, `GET /api/profile/stats` (level/rank/XP/coins/streak/BMI/active theme)
- Tasks: `GET|POST /api/tasks`, `GET /api/tasks/templates`, `GET|PUT|DELETE /api/tasks/:id`,
  `POST /api/tasks/:id/complete` (idempotent per day/week/once), `GET /api/tasks/history/completions`
- Steps: `POST /api/steps/sync` (verified sources), `POST /api/steps/manual` (unverified),
  `GET /api/steps`, `GET /api/steps/milestones`, `POST /api/steps/milestones/claim` (once/day/milestone)
  - Dedup by (user, date, source); verified total wins over manual (no double-counting the same walk).
- Health: `POST|GET /api/health/records`, `DELETE /api/health/records/:id`, `GET /api/health/bmi`
- Workouts: `GET /api/workouts/plans[/:id]`, `POST /api/workouts/sessions`,
  `POST /api/workouts/sessions/:id/pause|resume|complete|finish|abandon`, `GET /api/workouts/sessions|history`
- Marketplace: `GET /api/marketplace/collections[/:id]`, `GET /api/marketplace/themes[/:id]` (preview data),
  `POST /api/marketplace/themes/:id/purchase` (**individual theme only**), `POST /api/marketplace/themes/:id/apply`,
  `GET /api/marketplace/owned`. `POST /api/marketplace/collections/:id/purchase` → `422 COLLECTION_PURCHASE_NOT_ALLOWED`.
  Free/default theme (0 coins) is always applicable.
- Achievements: `GET /api/achievements`, `POST /api/achievements/check` (also auto-checked after rewards)
- Streaks/challenges: `GET /api/streaks`, `GET /api/streaks/challenges`,
  `POST /api/streaks/challenges/:id/progress|claim` (aliases under `/api/challenges/*`)
- Focus/life logs: `POST /api/focus/sessions`, `POST /api/focus/sessions/:id/pause|resume|complete`, `GET /api/focus/sessions`
  (pomodoro/study/reading), `POST|GET|DELETE /api/focus/journal[/:id]`, `POST|GET /api/focus/water`,
  `POST|GET /api/focus/sleep`, `POST|GET|DELETE /api/focus/calendar[/:id]` — daily rewards once/day where applicable
- Analytics: `GET /api/analytics/productivity|fitness|game|overview?from&to`
- Notifications: `GET /api/notifications`, `POST /api/notifications/:id/read|read-all`,
  `GET|PUT /api/notifications/preferences`, `POST /api/notifications/register-push-token`
- Admin (`role=admin` only): `GET /api/admin/stats`, `GET /api/admin/users[/:id]`, `PATCH /api/admin/users/:id` (role/suspend),
  collections/themes CRUD + `POST .../publish` + `PATCH /api/admin/themes/:id/price`,
  `GET|PUT /api/admin/reward-config`, achievements CRUD, workout-plans CRUD,
  `POST /api/admin/notifications/broadcast`, `GET /api/admin/transactions[/suspicious]`

## Integrity design
- **Wallet**: coin spend is a conditional atomic update (`coins >= amount`, `$inc:-amount`) — balance can't go
  negative under concurrency; ownership failure refunds. Earn claims a unique ledger `reference`
  (Transaction + Experience XP ledger) before `$inc`-ing the wallet, so retries/duplicates never double-pay.
  Works on standalone MongoDB; on a replica set the same guards hold inside a session transaction.
- **Duplicate claims**: unique indexes on task completion key, step milestone (user+date+milestone),
  user+achievement, user+theme, user+challenge+period, step record (user+date+source).
- **Isolation**: every user query is scoped by the JWT user id; other users' ids return 404.
- **Security**: bcrypt (12), helmet, CORS allowlist (`CORS_ORIGINS`, off by default for mobile), rate limits
  (auth stricter), zod validation with unknown-key stripping, role-based admin guard.

## Limitations / TODO
- Step "verified" is client-attested (Health Connect/Google Fit on device); server cannot independently
  verify without a platform attestation flow — manual entries are flagged unverified and totals prefer verified.
- Password-reset email + push delivery need a provider (tokens are stored; broadcast creates in-app notifications).
- Challenge progress is client-reported via `/progress`; server-derived progress from completions is future work.
- No refresh-token rotation yet (single JWT, `JWT_EXPIRES_IN`).
