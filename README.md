# Bloom 🌸

A beautiful, local-first budget tracker with an Apple-style UI. Built with React + TypeScript + Vite, packaged for Android with Capacitor.

## Features

- **Transactions** — income & expenses with emoji categories, notes, dates, search and filters
- **Budgets** — a monthly budget with live progress plus per-category budgets
- **Accounts** — multiple accounts (bank / cash / credit) with running balances and transfers between them
- **Recurring** — salary, rent, subscriptions auto-post on each occurrence (weekly / monthly / yearly)
- **Goals** — savings goals with contribution history and progress rings
- **Insights** — category donut breakdown, 6-month income/expense trend, month-over-month comparison
- **Settings** — currency, month start day, theme (auto/light/dark), category & recurring management, CSV export
- **Local-only** — everything is stored on the device (localStorage); no account, no server, works offline

## Project layout

```
app/
├── src/
│   ├── index.css            # Apple-like design system (light + dark)
│   ├── types.ts             # data model
│   ├── store.tsx            # state, persistence, recurring engine, CSV export, selectors
│   ├── ui.tsx               # icons, sheets, segmented control, charts…
│   ├── components/          # transaction/transfer rows, entry & management sheets
│   ├── screens/             # Home, Activity, Insights, Accounts, Settings
│   └── App.tsx              # shell: tabs, theming, sheet orchestration
├── android/                 # Capacitor Android project
└── capacitor.config.ts
```

## Development

```bash
cd app
npm install
npm run dev        # web dev server at http://localhost:5173
npm run build      # typecheck + production build → dist/
```

## Building the Android APK

Prerequisites: Node 20+, JDK 17, Android SDK (platforms;android-37.0, build-tools;37.0.0).

```bash
cd app
npm run build            # rebuild web assets
npx cap sync android     # copy web assets + plugins into android/
cd android
gradlew assembleDebug    # on macOS/Linux: ./gradlew assembleDebug
```

The APK lands in `releases/Bloom-debug.apk` (copied from `android/app/build/outputs/apk/debug/app-debug.apk`).
Install it on a device with `adb install releases/Bloom-debug.apk`, or copy the file over.

For a release build: `gradlew assembleRelease` (requires signing config).

## Data model

All state lives under the single localStorage key `bloom.budget.v1`:

| Entity     | Purpose                                            |
| ---------- | -------------------------------------------------- |
| Category   | icon, color, kind (income/expense), monthly budget |
| Account    | type, opening balance                              |
| Transaction| amount, category, account, date, note, recurring link |
| Transfer   | amount, from/to account                            |
| Recurring  | frequency, day-of-month, start date                |
| Goal       | target, deadline, contributions                    |
| Settings   | currency, locale, theme, budget, month start day   |

Recurring items are processed on every app open: any missed occurrences since the
last launch are posted as transactions automatically.
