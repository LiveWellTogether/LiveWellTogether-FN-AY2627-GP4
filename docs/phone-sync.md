# Phone step sync (Apple Health and Health Connect)

Steps, walking distance and heart rate are read from the phone and uploaded as `source: "device"` (`PUT /health/daily`). The app never writes to the phone's health store. A value the user types by hand is kept.

| Where | How it works |
|---|---|
| iPhone | Apple Health through HealthKit (`@kingstinct/react-native-healthkit`) |
| Android | Health Connect (`react-native-health-connect`), Android 8 or later |
| Web | Not possible in a browser. The web app shows the steps synced from the phone. |

Code: `src/lib/phone-health/` (one file per platform), `src/lib/phone-sync.ts` (upload, auto sync every 15 minutes when the app opens), `src/app/phone-health.tsx` (Settings > Phone health data).

## Expo Go cannot run this

HealthKit and Health Connect need a **development build**. In Expo Go the screen opens but cannot connect.

## Build for iPhone (Mac with Xcode)

1. On the Mac: `npm install`, then `npx expo prebuild --platform ios`.
2. Open `ios/LiveWellTogether.xcworkspace` in Xcode.
3. Signing & Capabilities: choose your team (a free Apple ID works; the app then expires after 7 days). Check that **HealthKit** is listed.
4. Plug in the iPhone, choose it as the target, press Run.
5. In the app: Settings > Phone health data > Connect Apple Health > allow Steps, Walking distance and Heart rate.

## Build for Android

1. `npx expo prebuild --platform android`, then `npx expo run:android --variant release` (or build an APK with EAS).
2. On the phone, install **Health Connect** from Google Play if it is not built in (Android 14+ has it built in).
3. In the app: Settings > Phone health data > Connect Health Connect > allow.

## Test checklist

- [ ] Connect shows the system permission screen.
- [ ] After connecting, "Synced N days of steps" and the Dashboard shows the phone's steps.
- [ ] A step value typed by hand for today is not overwritten.
- [ ] Heart rate card shows the latest phone value, or "—" if there is none in the last 24 hours.
- [ ] Stop syncing: no more uploads; old synced days stay.
- [ ] Web: the screen says it is phone only.
