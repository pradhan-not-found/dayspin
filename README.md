# Dayspin

Can't decide? Spin your day.

A daily decision app: a 20-second morning check-in, then a wheel that lands on the best
task for today, chosen by a scoring engine and explained in plain words. It builds a time
plan, follows up with notifications, and learns from each evening's review.

## Repository

| Path | What |
| --- | --- |
| `app/`, `components/`, `lib/`, `store/`, `theme/` | Expo (React Native) app, iOS + Android + web |
| `landing/` | Marketing site, Next.js + React |

## App

```bash
npm install
npx expo start          # press i / a for a simulator, or w for web
npx tsc --noEmit        # typecheck
```

- Expo Router, Zustand, Reanimated, react-native-svg, expo-notifications
- Accounts are local: SQLite on device (browser storage on web), salted SHA-256 hashes
- Each account's tasks, history and settings are stored separately
- Scoring engine: `lib/scoring.ts`; notifications: `lib/notifications.ts`
- Native modules (notifications, SQLite) need a development build, not Expo Go:
  `npx expo run:ios` / `npx expo run:android`

## Landing page

```bash
cd landing
npm install
npm run dev             # http://localhost:3000
npm run build
```

Design: black and white, Instrument Sans only.
