# Gorilla Gains

A gym tracker web app (installable on iPhone from Safari) with a muscle gorilla that lights up the exact muscles each workout and exercise trains.

## Stack

- React + TypeScript + Vite, installable PWA (works offline)
- Firebase Auth (email and password) and Firestore with an offline cache, so every set is saved on the phone first and synced when there is a connection
- Exercise data from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense), mapped to 28 individual muscles; starter-program and machine exercises are hand-checked in `src/data/curated.ts`
- "My meals" reads what she types with a built-in list of about 3,800 foods (`src/lib/foods.ts`, `src/lib/meals.ts`), without an AI service. Food values: [Ciqual 2025](https://ciqual.anses.fr) (Anses, open license Etalab 2.0) and [USDA FNDDS 2019-2020](https://fdc.nal.usda.gov) (public domain) for foods Ciqual doesn't have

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

Food data comes in two files:

- `src/data/foods.json`: 264 hand-picked everyday foods that decide what a plain word like "chicken" means and are the only ones suggested as something to add. Edit `scripts/foods-source.txt`, then run `node scripts/build-foods.mjs path/to/ciqual.json`
- `src/data/food-library.json`: the rest of Ciqual plus USDA foods, loaded in the background. Everyday words, portions and short names are in `scripts/foods-ciqual.txt`, the USDA foods in `scripts/foods-usda.txt`; run `node scripts/build-food-library.mjs` with the data files listed at the top of that script. Values Ciqual leaves blank are filled with the median of similar foods

Redraw the app icon: `NODE_PATH=$(npm root -g) node scripts/build-icons.mjs` (needs Playwright)

## Deploy

Pushing to `main` runs tests, builds and deploys the app to the Firebase Hosting site `gorilla-gains-app`. Firestore security rules (`firestore.rules`) are published by hand in the Firebase console (Firestore Database → Rules). It needs a repository secret named `FIREBASE_SERVICE_ACCOUNT` containing a Firebase service account key (JSON); without it the deploy step is skipped.

## Testing mode (no login)

`REQUIRE_LOGIN` in `src/App.tsx` controls the login screen. It is `true` for real use: she signs in with email and
password, so her data can be restored on a new phone. Setting it to `false` skips the login screen and signs in
anonymously (Firebase Authentication → Sign-in method → Anonymous must be enabled). Anonymous data is tied to that one
device and cannot be recovered if the app's storage is cleared.
