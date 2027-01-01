# Daily Forge — Mobile

Gamified productivity + fitness app. **Forge Your Life. Earn Your Power.**
React Native + Expo (SDK 52) + TypeScript + Expo Router. Android-first.
Package: `com.nikhilmalakala.dailyforge` · Version 1.0.0.

## Run (demo mode — no backend needed)
```bash
npm install
npx expo start        # scan QR with Expo Go (Android/iOS)
```
Demo mode is fully offline: AsyncStorage persistence, seeded player/quests/
workouts/achievements, local XP/level/rank/coins logic. Any email/password
signs in; an email starting with `admin` unlocks the Admin screen.
First launch runs the onboarding wizard (skippable) which generates your plan.

## API mode
```bash
EXPO_PUBLIC_API_URL=https://your-backend npx expo start
```
`src/api/client.ts` then attaches a JWT from SecureStore and calls
`/auth/*`, `/sync/state`, `/admin/stats`. Settings screen shows the active
mode. Google sign-in is structured via backend `/auth/google` (ID-token
exchange with expo-auth-session) — see comments in `src/api/client.ts`.

## APK / AAB (EAS)
`eas.json` has `preview` (APK, internal) and `production` (AAB) profiles.
```bash
npm i -g eas-cli
eas login
eas build -p android --profile preview      # installable APK
eas build -p android --profile production   # Play Store AAB
```
Local build alternative: install JDK 17 + Android SDK, then
`npx expo prebuild && cd android && ./gradlew assembleDebug`
(APK at `android/app/build/outputs/apk/debug/`). The build machine used for
this code had no Java/Android SDK, so no local APK was produced here.

## Health Connect (dev build only)
Steps sync uses `react-native-health-connect` (already a dependency),
lazily required inside try/catch in `src/health/index.ts` so Expo Go never
crashes. For real Health Connect data: add its config plugin to `app.json`
plugins, then `eas build --profile development` and install the dev build.
Permissions are requested at runtime; denial falls back gracefully to
manual step logging (flagged unverified vs Health Connect verified).

## Architecture
- `app/` Expo Router screens: auth, onboarding, tabs (HOME/TASKS/FITNESS/
  MARKETPLACE/PROFILE), theme-preview, workout execution, focus tools,
  settings, admin.
- `src/store/AppContext.tsx` state + persistence + rewards/achievements/streaks.
- `src/logic/game.ts` shared rules: XP curve (1–5:100 … 51+:1000), ranks
  E→Mythic, rewards easy 10/5, medium 25/10, hard 50/25, workout 60/30.
- `src/data/themes.ts` adapter over `../shared/themeCatalog` (bundled via
  `metro.config.js` watchFolders): 15 anime collections × 5 themes = 75
  themes, each bought individually with coins (250/400/600), all
  collections equally prominent. Theme configs actually recolor bg/cards/buttons/nav/XP bar/
  coins/rank badges; default Daily Forge theme is free.
- `src/theme/tokens.ts` StyleSheet theme tokens + light/dark architecture
  (NativeWind alternative noted in `babel.config.js`).
- Reanimated powers the glowing XP bar; gradients via expo-linear-gradient;
  local notifications via expo-notifications (remote push needs dev build).
- All artwork is original gradient/color design; no copyrighted images.
