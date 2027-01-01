# Daily Forge — Setup Guide

Detailed setup for local development: environment variables, MongoDB,
Android/Expo, Health Connect, Firebase push (FCM), and Google sign-in.

> Fastest path: **demo mode needs none of this.** `cd mobile && npm install
> && npx expo start`, scan with Expo Go, play offline with seeded data.
> Everything below is for full-stack / native-feature development.

---

## 1. Prerequisites

| Tool | Version | Needed for |
| --- | --- | --- |
| Node.js | 18+ (LTS recommended) | Everything |
| npm | Bundled with Node | Everything |
| Git | Any recent | Cloning |
| Expo Go app | Latest | Demo mode / UI dev on a phone |
| Android Studio + emulator | Latest | Emulator, `expo run:android` |
| MongoDB | Local 6+ **or** Atlas free tier | Backend |
| EAS CLI | `npm i -g eas-cli` | Dev/production builds |
| JDK | 17 (for local Android builds) | `expo run:android` only |

Check: `node -v && npm -v`.

---

## 2. Repository layout

```text
daily-forge/
├── mobile/    # Expo + React Native + TypeScript
├── backend/   # Express + TypeScript + MongoDB
├── shared/    # Shared types & gamification rules
└── docs/
```

Each package installs independently (`npm install` inside each folder).
If a workspace/root `package.json` is present, follow its scripts instead.

---

## 3. Backend environment

```bash
cd backend
cp .env.example .env
```

Fill in `backend/.env`:

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/daily-forge
JWT_ACCESS_SECRET=<openssl rand -hex 32>
JWT_REFRESH_SECRET=<a different openssl rand -hex 32>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d
BCRYPT_SALT_ROUNDS=10
CORS_ORIGIN=*
ADMIN_EMAIL=admin@dailyforge.app
ADMIN_PASSWORD=<strong password you choose>
# Optional integrations (sections 7–8):
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FCM_SERVER_KEY=
```

Rules:
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` must be long, random, and
  **different from each other**. Production gets fresh secrets.
- Never commit `.env` (gitignored). Only `.env.example` — with placeholder
  values, never real secrets — is tracked.

### MongoDB: local

1. Install MongoDB Community Server for your OS and start the service.
2. Default local URI: `mongodb://127.0.0.1:27017/daily-forge`
   (the database is created automatically on first write).

### MongoDB: Atlas (cloud)

1. Create a free cluster at <https://cloud.mongodb.com>.
2. **Database Access:** create a user with a strong password.
3. **Network Access:** allow your current IP. `0.0.0.0/0` works for
   development but is not acceptable for production.
4. Copy the connection string and add the database name:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/daily-forge?retryWrites=true&w=majority`
5. URL-encode special characters in the password.

### Seed & run

```bash
cd backend
npm install
npm run seed     # admin user, quest templates, achievements, challenges,
                 # 15 collections x 5 themes = 75 marketplace themes
npm run dev      # watch-mode dev server
```

Verify: open `http://localhost:5000/api/health` → `{ "status": "ok", ... }`.
The seed is idempotent — re-running it updates/creates missing records
without duplicating the catalogue or wiping user data. Log in as admin
with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then change that password.

Production: `npm run build && npm start`.

---

## 4. Mobile environment

```bash
cd mobile
cp .env.example .env
npm install
```

`mobile/.env`:

```dotenv
# Demo mode: offline, seeded, no backend. true = demo.
EXPO_PUBLIC_DEMO_MODE=true
# Full-stack mode only. On a physical phone use your computer's LAN IP,
# NOT localhost (localhost on the phone is the phone itself).
EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api
# Optional Google sign-in (section 8):
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
```

- Only `EXPO_PUBLIC_*` variables reach the app bundle. **Never put secrets
  in `mobile/.env`** — anything there is readable by anyone with the app.
- Find your LAN IP: `ipconfig` (Windows) / `ip addr` or `ifconfig`
  (macOS/Linux). Phone and computer must share a Wi-Fi network, and your
  firewall must allow inbound connections to the backend port.
- Changing `.env` requires restarting Metro (`npx expo start -c` to clear
  cache if values look stale).

---

## 5. Running the app

### Demo mode in Expo Go (default, zero backend)

```bash
cd mobile
npx expo start
```

Scan the QR code with Expo Go (Android), or press `a` (Android emulator) /
`i` (iOS simulator, macOS only). Seeded player, quests, tasks, workouts,
achievements, challenges, and all 75 themes work offline; progress is
stored on-device.

### Full-stack mode

1. Start MongoDB + backend (`npm run dev` in `backend/`).
2. Set `EXPO_PUBLIC_DEMO_MODE=false` and a reachable
   `EXPO_PUBLIC_API_URL` in `mobile/.env`.
3. `npx expo start`, register an account in the app, and confirm data
   appears in MongoDB (e.g. with MongoDB Compass).

### Development build (needed for native features)

Health Connect, native Google sign-in, and FCM push **do not work in
Expo Go**. Build a dev client once, then iterate with Metro as usual:

```bash
cd mobile
npx expo install expo-dev-client
eas login
eas build --profile development --platform android
# install the resulting APK on your phone, then:
npx expo start --dev-client
```

Local alternative (Android Studio + JDK 17 installed):
`npx expo run:android`.

Rebuild the dev client whenever native dependencies or `app.json` plugin
config change; JS/TS-only changes hot-reload without a rebuild.

---

## 6. Health Connect (Android step counting)

What it is: Android's on-device health data platform. Daily Forge reads
**steps** (and distance/calories where granted) to drive the step ring and
step-milestone rewards.

Requirements:
- A **development or production build** (not Expo Go).
- An Android device with Health Connect installed (built into Android 14+;
  available from Play Store on Android 13 and earlier) and a step source
  (phone sensors via a fitness app, or a wearable that syncs to it).
- The Health Connect Expo config plugin + permissions declared in
  `app.json` / Android manifest (read steps permission), and a privacy
  policy link for Play Store release.

User flow in the app:
1. Open Health/Steps screen → “Connect Health Connect”.
2. System permission sheet → grant **Steps** read access.
3. Today's steps sync into the dashboard; milestones pay out once per day.
4. Denied/revoked permission → app falls back to manual/simulated steps
   and explains how to re-grant in system Settings → Health Connect →
   App permissions → Daily Forge.

Testing tips:
- Emulators have no real step data; use a physical device, or add test
  records via the Health Connect toolbox / a fitness app.
- Test all three states: granted, denied, and revoked-after-grant.
- For Play Store: complete Google's Health Connect declaration (data
  types, purpose, privacy policy) — expect review of health-data use.
  Only request the minimum permissions the app actually uses.

---

## 7. Push notifications (Firebase Cloud Messaging)

Local reminders (quest reset, task due, streak warning) work with no
setup. **Remote push** needs your own Firebase project:

1. Create a project at <https://console.firebase.google.com>.
2. Add an Android app with Daily Forge's package name (from `app.json`,
   e.g. `com.dailyforge.app`) and download **`google-services.json`** into
   `mobile/` (gitignored — do not commit it if your project treats it as
   sensitive; it identifies your Firebase project).
3. In Firebase console → Project settings → Service accounts, generate a
   private key for the backend, **or** obtain the FCM server key.
   Store it in `backend/.env` / host secrets — never in the mobile app
   or the repo.
4. Build a dev/production build (push does not work in Expo Go on
   Android, SDK 53+), sign in, allow notifications, and confirm the
   device token registers via `POST /api/notifications/device-token`.
5. Send a test push from the admin/backend and verify delivery with the
   app foregrounded, backgrounded, and killed.

Android 13+ also requires the runtime `POST_NOTIFICATIONS` permission —
the app must ask, and must still work gracefully if the user declines.

---

## 8. Google sign-in

Requires your own Google Cloud project; email/password and demo login
work without it.

1. <https://console.cloud.google.com> → create/select a project.
2. **APIs & Services → OAuth consent screen:** External, app name
   “Daily Forge”, support email, scopes: email + profile. Add test users
   while the app is in Testing mode.
3. **Credentials → Create OAuth client ID:**
   - **Web application** → this client ID goes in
     `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (mobile) and `GOOGLE_CLIENT_ID`
     (backend token verification). Keep the web client *secret* only in
     `backend/.env`.
   - **Android** → package name from `app.json` + SHA-1 fingerprint of
     your signing key. Get it from EAS (`eas credentials`) or, for the
     debug keystore, `keytool -list -v -keystore ~/.android/debug.keystore`.
     This ID goes in `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`.
   - Create a separate Android client for the **release** SHA-1 before
     Play Store submission (Play App Signing has its own fingerprint —
     add that one too, or Google login breaks for store installs).
4. Rebuild the dev client if native config changed; test the full flow:
   sign in → backend verifies the ID token → Daily Forge JWTs issued →
   profile created on first login.

Common failure: `DEVELOPER_ERROR` on Android almost always means the
package name / SHA-1 pair doesn't match any registered Android client.

---

## 9. Android builds with EAS

```bash
cd mobile
npm install -g eas-cli
eas login
eas build:configure        # creates/links eas.json + project ID
eas build --profile development --platform android   # dev client APK
eas build --profile preview --platform android       # shareable APK
eas build --profile production --platform android    # Play Store AAB
```

- Set production env values (`EXPO_PUBLIC_API_URL` pointing at the
  deployed HTTPS backend, `EXPO_PUBLIC_DEMO_MODE=false`) in `eas.json`
  profile `env` or EAS secrets — not by editing committed `.env` files.
- Let EAS manage the Android keystore, and back up credentials access;
  losing the upload key complicates Play Store updates.
- Bump `version` / `versionCode` in `app.json` for every store upload.

---

## 10. Deploying the backend (summary)

1. MongoDB Atlas cluster + production user.
2. Host (Render/Railway/Fly.io/VPS): set env vars from section 3 with
   production secrets, `NODE_ENV=production`, restricted `CORS_ORIGIN`.
3. Build/start: `npm install && npm run build && npm start` (binds `PORT`).
4. Run `npm run seed` once against production.
5. Verify `GET /api/health` over HTTPS, then point the mobile build at it.

---

## 11. Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| App can't reach API on phone | `localhost` in `EXPO_PUBLIC_API_URL`; use LAN IP, same Wi-Fi, firewall open |
| `MongooseServerSelectionError` | Mongo not running, wrong URI, or Atlas IP not allowlisted |
| Google sign-in `DEVELOPER_ERROR` | Package name / SHA-1 mismatch in Google Cloud console |
| Steps always 0 | Expo Go (no Health Connect), permission denied, or no step source app |
| Push never arrives | Expo Go, missing `google-services.json`, no device token registered |
| Env change has no effect | Restart Metro with `npx expo start -c` |
| Admin login fails after seed | `ADMIN_EMAIL`/`ADMIN_PASSWORD` changed after seeding; re-seed or reset in DB |
