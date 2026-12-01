# Gorilla Gains

A gym tracker web app (installable on iPhone from Safari) with a muscle gorilla that lights up the exact muscles each workout and exercise trains.

## Stack

- React + TypeScript + Vite, installable PWA (works offline)
- Firebase Auth (email and password) and Firestore with an offline cache, so every set is saved on the phone first and synced when there is a connection
- Exercise data from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense), mapped to 28 individual muscles; starter-program and machine exercises are hand-checked in `src/data/curated.ts`

## Development

```bash
npm install
npm run dev
```

Run against local Firebase emulators instead of the real project:

```bash
npx firebase emulators:start --only auth,firestore --project gym-tracker-2b118
VITE_EMULATORS=1 npm run dev
```

Tests: `npx vitest run`

Rebuild the exercise library from the dataset: `node scripts/build-library.mjs`

## Deploy

Pushing to `main` runs tests, builds and deploys the app to the Firebase Hosting site `gorilla-gains-app`. Firestore security rules (`firestore.rules`) are published by hand in the Firebase console (Firestore Database → Rules). It needs a repository secret named `FIREBASE_SERVICE_ACCOUNT` containing a Firebase service account key (JSON); without it the deploy step is skipped.

## Testing mode (no login)

While the flow is being tested, `REQUIRE_LOGIN` in `src/App.tsx` is `false`: the app signs in anonymously
(Firebase Authentication → Sign-in method → Anonymous must be enabled). Data still saves to Firestore, tied to
that device's anonymous account. Settings → Account → "Start over from setup" gives a fresh account.
Set `REQUIRE_LOGIN` back to `true` to show the email and password screen again.
