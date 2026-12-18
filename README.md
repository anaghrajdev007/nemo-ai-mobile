# Nemo AI — Personal Finance Companion (Mobile)

A polished, functional **React Native + Expo** mobile client for the Nemo AI hackathon. Independent of the backend repository, this application connects to the deployed Nemo finance REST API and stores the signed-in user's token in the phone's secure keychain/keystore.

## Features

- Welcome, signup, login, logout, persisted authentication
- 3-step financial onboarding
- Real financial dashboard: monthly income, expenses, net cash flow, savings rate, transaction count and category spending
- Add, edit and delete expenses and income; choose categories
- Monthly category budgets with actual spending progress
- Create/edit/delete savings goals
- Bank statement PDF upload → conservative preview → user-editable review → confirmed import
- Nemo AI conversational finance chat, suggested prompts, past conversation history, text-to-speech replies
- Profile and stored notifications list, refresh interactions
- Custom SVG Nemo mascot, responsive visual design, haptics, and native icons

**Live API base:** `https://nemo-finance-api.onrender.com/api` (can be overridden with `EXPO_PUBLIC_API_URL`).

Backend source: https://github.com/anaghrajdev007/nemo-ai-backend

## Fast start on MacBook (Expo + Android Studio)

Install **Node.js 22.13+** (SDK 58 requires Node 22+), Java 17, Android Studio and Android SDK. After cloning:

```bash
npm ci
cp .env.example .env
npx expo start -c
```

In Android Studio, start an Android emulator (Device Manager), then press `a` in the Expo terminal. Alternatively run `npx expo run:android` (this generates the native Android project on demand).

### Produce a standalone APK locally on your Mac (no Metro needed)

**Important:** `assembleDebug` makes a development APK that expects the Metro bundler. Do **not** share that APK as a standalone hackathon submission: it displays `Unable to load script` when Metro is unreachable.

Build the **release** variant instead; Gradle embeds the production JavaScript bundle in the APK:

```bash
# At repository root
npm ci
npx expo prebuild --platform android
cd android
chmod +x gradlew
./gradlew clean assembleRelease
```

Expected output:

```text
android/app/build/outputs/apk/release/app-release.apk
```

Confirm the JavaScript bundle was actually packaged:

```bash
unzip -l app/build/outputs/apk/release/app-release.apk | grep -E 'index.android.bundle|assets/index.android.bundle'
```

A release APK must also be **signed** to install. Expo's prebuild/React Native templates may sign release with the **debug keystore by default**; this is acceptable for temporary local testing only, not a distributed production application. If your release task outputs an unsigned APK, configure signing in Android Studio or generate a signed APK using Build → Generate Signed Bundle / APK. Keep keystore files and passwords out of Git. After signing, install the signed release APK on your phone, completely close Metro, and test login + dashboard.

For development **only**, `./gradlew assembleDebug` requires Metro running on your Mac (`npx expo start --dev-client`) and a reachable Wi-Fi network or `adb reverse tcp:8081 tcp:8081` over USB. Prefer `assembleRelease` for offline app demonstration.

### Optional cloud APK (EAS)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

This requires an Expo account and available EAS build quota. Local Gradle APK build does not require EAS.

## Basic sanity check

```bash
npm ci
npx tsc --noEmit
npx expo export --platform android
```

Verified in source workspace: TypeScript passed and Metro Android bundle exported successfully with Node 22. **Android native APK compilation, physical-device UI testing and signed release build have not yet been performed.**

## API contracts

| Feature | API route |
|---|---|
| Registration | POST `/auth/register` |
| Login | POST `/auth/login` |
| User data | GET `/me` |
| Onboarding | POST `/onboarding` |
| Dashboard | GET `/dashboard?month=YYYY-MM` |
| Transaction listing / creation | GET / POST `/transactions` |
| Transaction edit / deletion | PATCH / DELETE `/transactions/:id` |
| Budgets | GET / PUT `/budgets` |
| Goals | GET / POST / PATCH / DELETE `/goals` |
| PDF preview | POST `/statements/preview` |
| Statement import | POST `/statements/import` |
| Chat history | GET / POST `/chats` |
| Nemo reply | POST `/chats/:id/messages` |
| Notifications | GET `/notifications` |

Each authenticated request uses an `Authorization: Bearer <JWT>` header, and the app never needs MongoDB credentials.

## Prototype limitations (important for demo)

- Bank statement parser accepts only particular **text-based PDF** transaction lines with explicit signed amounts; no scanned-PDF OCR, arbitrary bank templates or duplicate detection. Never import without reviewing the data carefully.
- Chat makes use of the backend AI provider if configured; otherwise the backend returns a deterministic monthly summary. AI answers are not financial advice.
- No real microphone transcription/voice onboarding yet. AI answers have **text-to-speech output**, but speech input isn't implemented. Onboarding uses typed values.
- Push notification delivery is not wired up; the app shows notification records from the backend only. Profile's reminder switch is a UI preference and not synchronised with push notifications.
- Free Render services can cold-start after inactivity, so login/chat may take longer.
- Do not use real sensitive bank documents in this prototype without additional security and privacy work.

## Structure

```text
App.tsx           UI, navigation, forms and connected flows
src/api.ts        REST API, token storage and data types
src/ui.tsx        Reusable interface components + Nemo SVG mascot
src/theme.ts      Design tokens
app.json          Expo and Android package configuration
eas.json          Optional EAS APK profile
.env.example      Public API URL only (no secrets)
```

## Security

The repository includes **no backend secrets**. `.env` is ignored. Expo public environment variables are embedded in the app bundle; **never put MongoDB URI, JWT secret or AI API keys in EXPO_PUBLIC_ variables.** API data is separated by authenticated user on the backend.
