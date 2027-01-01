# Daily Forge — API Reference

REST API served by the Express + TypeScript backend. In demo mode the
mobile app runs entirely offline and makes **no** API calls; this API is
the full-stack contract.

- **Base URL:** `http://localhost:5000/api` (local) — production is your
  deployed HTTPS host + `/api`.
- **Format:** JSON request/response bodies. Dates are ISO 8601 UTC;
  “today” for quests/steps/streaks is computed in the player's timezone
  (sent at onboarding / profile update).
- **Auth:** `Authorization: Bearer <accessToken>` on protected routes.
  Access tokens are short-lived; use `POST /auth/refresh` with the
  refresh token to rotate. Admin routes additionally require the
  `admin` role.
- **Errors:** `{ "success": false, "message": "...", "errors": [...] }`
  with conventional status codes: `400` validation, `401` unauthenticated,
  `403` forbidden/not owner, `404` not found, `409` conflict (e.g. already
  claimed/owned, insufficient coins), `429` rate limited, `500` server.

Success envelope (typical):

```json
{ "success": true, "data": { } }
```

Reward-bearing responses include the updated player snapshot so the app
can animate XP/coins without a second request:

```json
{
  "success": true,
  "data": {
    "reward": { "xp": 50, "coins": 25, "leveledUp": false },
    "player": { "level": 7, "xp": 320, "xpForNextLevel": 450,
                "coins": 640, "rank": "D", "streak": 5 }
  }
}
```

All reward grants are **idempotent**: repeating a claim/complete request
returns the original result (or `409 already_claimed`) and never pays
twice. See [ARCHITECTURE.md](ARCHITECTURE.md#reward--wallet-idempotency).

---

## Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | Public | Service + database status |

## Auth

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | `{ name, email, password }` → user + tokens |
| POST | `/auth/login` | Public | `{ email, password }` → user + tokens |
| POST | `/auth/google` | Public | `{ idToken }` verified server-side → user + tokens (creates account on first login) |
| POST | `/auth/refresh` | Refresh token | Rotate refresh token, issue new access token |
| POST | `/auth/logout` | User | Revoke refresh token |
| GET | `/auth/me` | User | Current user + player summary |

Passwords are bcrypt-hashed; login/register are rate limited.

## Player

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/player/profile` | User | Profile, level/XP, coins, rank, streak, equipped theme, goals |
| PATCH | `/player/profile` | User | Update name, avatar, goals, height/weight, timezone, step goal |
| POST | `/player/onboarding` | User | Complete onboarding answers; seeds first quests |
| GET | `/player/wallet` | User | Coin balance + lifetime earned/spent |
| GET | `/player/transactions` | User | Paginated XP/coin ledger (`?page=&limit=&type=`) |

## Daily Quests

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/quests/today` | User | Today's generated quests with progress + claim state |
| POST | `/quests/:id/claim` | User | Claim a completed quest's reward (idempotent) |
| GET | `/quests/history` | User | Past quest days / completion rate |

Quest progress advances automatically from tasks, steps, workouts, and
focus sessions; the client never sets progress directly.

## Tasks

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/tasks` | User | List (`?status=&category=&date=&search=`) |
| POST | `/tasks` | User | Create `{ title, priority, category, dueAt, repeat }` |
| GET | `/tasks/:id` | User | Single task |
| PATCH | `/tasks/:id` | User | Edit task |
| DELETE | `/tasks/:id` | User | Delete task |
| POST | `/tasks/:id/complete` | User | Complete → XP/coins by priority (idempotent per occurrence) |

## Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health/steps?date=YYYY-MM-DD` | User | Step total, goal, milestones reached |
| POST | `/health/steps` | User | Sync step total from Health Connect / manual entry; grants newly crossed milestones once |
| GET | `/health/weight` | User | Weight history |
| POST | `/health/weight` | User | Log weight → updated BMI |
| GET | `/health/bmi` | User | Current BMI + category from profile height/weight |
| POST | `/health/water` | User | Log water intake for today |
| POST | `/health/sleep` | User | Log sleep duration/quality |
| GET | `/health/summary` | User | Today/week rollup: steps, water, sleep, BMI |

Step sync is monotonic per day: a lower later total never removes
milestone rewards already granted.

## Workouts

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/workouts` | User | Library (`?type=&muscleGroup=&difficulty=`) |
| POST | `/workouts` | User | Create custom workout |
| GET | `/workouts/:id` | User | Workout detail (exercises, sets/reps) |
| PATCH | `/workouts/:id` | User | Edit own custom workout |
| DELETE | `/workouts/:id` | User | Delete own custom workout |
| POST | `/workouts/:id/complete` | User | Log completion `{ durationMin }` → XP/coins |
| GET | `/workouts/history` | User | Completion history + weekly goal progress |

## Marketplace

Launch catalogue: **15 collections × 5 themes = 75 themes, each sold
individually for coins — no bundles.**

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/marketplace/collections` | User | All published collections with theme counts |
| GET | `/marketplace/collections/:id` | User | Collection + its themes |
| GET | `/marketplace/themes` | User | All published themes (`?collectionId=&rarity=`) with owned/equipped flags for the caller |
| GET | `/marketplace/themes/:id` | User | Theme detail + preview tokens |
| POST | `/marketplace/themes/:id/buy` | User | Buy with coins; balance-checked, idempotent; `409` if owned/insufficient |
| POST | `/marketplace/themes/:id/equip` | User | Equip an owned theme (free) |
| GET | `/marketplace/owned` | User | Caller's owned themes + equipped theme |

Theme payloads carry design tokens (colours, gradients, background asset
URL, accent) so new themes render with no app update. See
[ARCHITECTURE.md](ARCHITECTURE.md#theme-engine).

## Achievements

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/achievements` | User | Full catalogue with unlock criteria |
| GET | `/achievements/mine` | User | Unlocked + in-progress achievements for caller |

Achievements unlock server-side when their condition is met; rewards are
granted through the wallet like any other.

## Challenges

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/challenges` | User | Active/upcoming challenges |
| POST | `/challenges/:id/join` | User | Join a challenge |
| GET | `/challenges/mine` | User | Joined challenges with progress |
| POST | `/challenges/:id/claim` | User | Claim completion reward (idempotent) |

## Focus

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/focus/sessions` | User | Record completed session `{ minutes, type }` → XP/coins |
| GET | `/focus/history` | User | Session history + totals |

## Analytics

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/analytics/summary` | User | Totals: XP, tasks, steps, workouts, focus, streaks, records |
| GET | `/analytics/weekly` | User | Per-day series for the current/last 7 days |
| GET | `/analytics/monthly` | User | Per-day/per-week series for the month |

Series cover XP earned, tasks completed, steps, workouts, focus minutes,
coins earned/spent, and weight/BMI where logged.

## Notifications

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/notifications` | User | In-app notification inbox |
| PATCH | `/notifications/:id/read` | User | Mark one read |
| POST | `/notifications/read-all` | User | Mark all read |
| POST | `/notifications/device-token` | User | Register FCM device token for push |
| DELETE | `/notifications/device-token` | User | Unregister token (logout) |

Local reminders are scheduled on-device and need no API. Remote push
requires the operator's Firebase project (see [SETUP.md](SETUP.md)).

## Admin

Admin role required for every route below.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/admin/stats` | Users, active today, quests completed, coins issued/spent, popular themes |
| GET | `/admin/users` | List/search users |
| GET | `/admin/users/:id` | User detail + player state |
| PATCH | `/admin/users/:id` | Update role/status (e.g. disable account) |
| GET/POST | `/admin/collections` | List / create marketplace collections |
| PATCH/DELETE | `/admin/collections/:id` | Edit / unpublish a collection |
| GET/POST | `/admin/themes` | List / create themes (price, rarity, tokens, assets) |
| PATCH/DELETE | `/admin/themes/:id` | Edit / unpublish a theme |
| GET/POST | `/admin/quest-templates` | Manage daily-quest templates |
| PATCH/DELETE | `/admin/quest-templates/:id` | Edit / remove a template |
| GET/POST | `/admin/challenges` | Manage challenges |
| PATCH/DELETE | `/admin/challenges/:id` | Edit / remove a challenge |
| GET/POST | `/admin/achievements` | Manage achievement definitions |
| POST | `/admin/notifications/broadcast` | Send push/in-app announcement (needs FCM for push) |

Creating a collection/theme here publishes it to every app install with
**no app code change or store update** — workflow in
[DEVELOPMENT.md](DEVELOPMENT.md).
