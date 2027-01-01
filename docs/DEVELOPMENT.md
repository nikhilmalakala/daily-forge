# Daily Forge — Development Guide

Workflow for working on Daily Forge, plus the no-code path for adding
marketplace collections/themes through the admin panel.

Author: **Nikhil Malakala**.

---

## 1. Getting set up

Demo mode (fastest, no backend):

```bash
cd mobile
npm install
npx expo start        # scan QR with Expo Go
```

Full stack: follow [SETUP.md](SETUP.md) — MongoDB, `backend/.env`,
`npm run seed`, `npm run dev`, then mobile with
`EXPO_PUBLIC_DEMO_MODE=false` and a LAN-IP `EXPO_PUBLIC_API_URL`.

Native features (Health Connect, Google sign-in, FCM push) need a
development build — see SETUP.md sections 5–8. UI/gameplay work does not.

---

## 2. Day-to-day workflow

1. **Branch** from `main`: `feature/<short-name>`, `fix/<short-name>`,
   `docs/<short-name>`.
2. **Change one package at a time** where possible (`mobile/`,
   `backend/`, `shared/`). If a rule changes (reward amount, level curve,
   rank threshold), change it in **`shared/` first** — demo engine and
   backend both consume it, and they must never disagree.
3. **Run checks before committing** (section 4).
4. **Commit** with a clear message: `feat(marketplace): …`,
   `fix(wallet): …`, `docs: …`.
5. **Open a PR** describing what changed, how it was tested, and any
   env/config changes. Screenshots for UI changes; note demo vs.
   full-stack testing.
6. **Never commit** `.env`, `google-services.json`, keystores, or real
   secrets. `.gitignore` covers them — if `git status` shows one, stop
   and fix the ignore rule instead of committing.

### Conventions

- TypeScript everywhere; no `any` without a comment explaining why.
- Mobile: components read colours from theme tokens only — hard-coded
  brand colours break the 75-theme marketplace.
- Backend: routes → controllers → services. Business rules (rewards,
  purchases, streaks) live in services; controllers only shape HTTP.
- All XP/coin changes go through the wallet service with an idempotency
  key. No exceptions, no direct balance edits.
- API changes update [API.md](API.md) in the same PR; setup changes
  update [SETUP.md](SETUP.md); rule changes update the README's
  Gamification Rules.
- Dates: store UTC, compute “today” in the player's timezone.

---

## 3. Adding a collection / theme via admin (no app code change)

The marketplace catalogue is data. Launch catalogue is
**15 collections × 5 themes = 75 themes, each sold individually** —
but nothing in the app hard-codes “15” or “75”. New content is published
from the admin panel/API and appears in every install on next catalogue
refresh, with **no app update and no store release**.

### Prerequisites

- Backend running with seeded data (`npm run seed`).
- Admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from seed; change the
  password after first login).
- Theme artwork hosted somewhere reachable by URL (CDN, object storage,
  or your backend's static/uploads). Use **original or licensed art** —
  no copyrighted anime characters/artwork for commercial use.

### Step 1 — Create the collection

Admin panel → Marketplace → Collections → New, or:

```http
POST /api/admin/collections
Authorization: Bearer <adminAccessToken>
Content-Type: application/json

{
  "name": "Star Sailor",
  "slug": "star-sailor",
  "description": "Cosmic voyage themes with deep-space gradients.",
  "coverAssetUrl": "https://cdn.example.com/collections/star-sailor.png",
  "sortOrder": 16,
  "published": false
}
```

Keep `published: false` until its themes exist.

### Step 2 — Create each theme (5 per collection by convention)

```http
POST /api/admin/themes
Authorization: Bearer <adminAccessToken>
Content-Type: application/json

{
  "collectionId": "<collectionId from step 1>",
  "name": "Nebula Captain",
  "slug": "star-sailor-nebula-captain",
  "rarity": "epic",
  "priceCoins": 600,
  "tokens": {
    "background": "#070B1E",
    "surface": "#111936",
    "primary": "#6366F1",
    "accent": "#F472B6",
    "text": "#F5F7FF",
    "muted": "#A5B4FC",
    "gradient": ["#1E1B4B", "#070B1E"]
  },
  "backgroundAssetUrl": "https://cdn.example.com/themes/nebula-captain.png",
  "published": false
}
```

Token checklist (admin validation enforces the required fields):

- `background`, `surface`, `primary`, `accent`, `text`, `muted` — hex colours.
- `gradient` — at least two stops, dark enough for `text` on top.
- Contrast: `text` on `background`/`surface` must stay readable
  (aim WCAG AA, 4.5:1). Preview in the admin panel / a demo build
  before publishing.
- `priceCoins` by rarity, consistent with the existing catalogue
  (250 basic / 400 premium / 600 legendary; default theme free).
- Unique `slug` (kebab-case, prefixed with the collection slug).

### Step 3 — Publish

1. Set each theme `published: true` (admin panel toggle or
   `PATCH /api/admin/themes/:id`).
2. Set the collection `published: true`
   (`PATCH /api/admin/collections/:id`).
3. Open the app (full-stack mode) → Marketplace → pull to refresh.
   The new collection and its themes appear, previewable, purchasable
   **individually** with coins, and equippable immediately.

### Step 4 — Verify

- [ ] Collection appears in `GET /api/marketplace/collections`.
- [ ] Each theme previews correctly on dashboard, quests, and profile.
- [ ] Buy with a test account: coins deduct once, theme becomes owned,
      re-buy is rejected, equip works after app restart.
- [ ] Insufficient-coins purchase is rejected with no balance change.
- [ ] Unpublishing a theme hides it from the store but never removes it
      from players who already own it.

### Notes & guardrails

- **No bundles:** there is intentionally no “buy collection” action.
  Every theme is bought individually — do not add bundle pricing.
- **Demo mode** uses its seeded local catalogue, so admin-published
  themes appear in full-stack mode; update the demo seed if a theme
  should also ship in the offline catalogue.
- Editing tokens/prices of a published theme affects future previews and
  purchases; players who own it keep it. Avoid raising prices on themes
  mid-promotion without announcing it.
- Deleting is really unpublishing: owned themes and purchase history
  (wallet ledger) must remain intact.

The same admin pattern applies to quest templates, challenges, and
achievements (`/api/admin/quest-templates`, `/api/admin/challenges`,
`/api/admin/achievements`) — content changes without app releases.

---

## 4. Testing & checks

```bash
# Backend
cd backend && npm test && npm run typecheck && npm run lint

# Mobile
cd mobile && npm test && npm run typecheck && npm run lint && npx expo-doctor

# Shared
cd shared && npm run typecheck
```

Priority coverage: wallet idempotency (double claim, double buy),
insufficient-balance purchase, level/rank curve boundaries, step
milestone payout-once-per-day, streak reset/freeze, auth refresh
rotation, admin role guard.

Manual QA before a release build:

- [ ] Fresh install → demo mode → onboarding → complete quest/task/
      workout/focus → rewards, level-up, buy + equip theme.
- [ ] Kill/reopen app mid-reward; airplane-mode demo play.
- [ ] Full-stack: register, login, Google login (dev build), data syncs.
- [ ] Health Connect grant / deny / revoke (physical device, dev build).
- [ ] Local reminder fires; push arrives foreground/background/killed.
- [ ] Admin: publish a test theme, verify in app, unpublish.

---

## 5. Builds & release (summary)

```bash
cd mobile
eas build --profile preview --platform android      # tester APK
eas build --profile production --platform android   # Play Store AAB
```

Bump `version`/`versionCode` in `app.json`, point
`EXPO_PUBLIC_API_URL` at the production HTTPS backend with
`EXPO_PUBLIC_DEMO_MODE=false`, and complete Play Console declarations
(privacy policy, Health Connect data use, notifications) before
submitting. Details in [SETUP.md](SETUP.md) sections 9–10.
