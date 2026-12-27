# QuietHours

Phones down, together. QuietHours helps a household plan phone free
blocks together: create a quiet block with a title, start time,
duration, who joins, and a ritual idea, see tonight's block on a
circular moon dial, log finished blocks with a gentle streak, and
ask the coach for a ritual plan in plain words.

Built by Aryanmouli Cherupalli.

## Who it helps

Families, roommates, and couples who want shared screen free time
without a lecture: agree the block together, keep it short enough
to finish, and let the streak stay gentle when a night is missed.
QuietHours is a planning aid only and makes no medical claims.
Keep phones reachable for real emergencies.

## Features

- Quiet blocks: title, date, start time, duration, members, ritual
- Tonight on a circular moon-arc dial with phase (planned, quiet
  now, missed, done)
- Gentle streak and total quiet minutes from finished blocks
- Coach: ritual plan, kind invite message, gentle restart, plus a
  question box (live Gemini route server side, labelled DEMO
  on-device engine until the server key is connected)
- Three labelled, removable DEMO blocks on first open
- Accounts system: Welcome gate with Continue with Google, Create
  account, Log in with Forgot password, and Continue without an
  account; guest mode is per visit, signed-in sessions persist,
  profile editing for name and picture, email and sign-in method,
  password reset, sign out
- History of planned blocks, finishes, and coach plans, with a
  clear-history control; form selections start fresh every visit
- Responsive layout for phones, foldables, tablets, and desktop,
  with a two-pane layout on wide screens
- Custom crescent moon pull-to-refresh, spring press states, glass
  cards, Fraunces display type

## Design

https://www.figma.com/design/e6sryFumJvK5YcMVUSJMlH

## Run it

```bash
npm install
npm run web        # web
npm run android    # Android (Expo Go or a dev build)
npm run ios        # iOS (Expo Go)
npm test           # core engine tests
npm run typecheck
npm run lint
```

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, one codebase for
  Android, iOS, and web; expo-router navigation
- Gemini AI (gemini-3.5-flash-lite) through the serverless endpoint
  in `api/coach.js`; the key lives server side in the
  `GEMINI_API_KEY` environment variable only, never in app code
- Java backend in `backend/` (Spring Boot): block phase, streak,
  and ritual plan logic with tests
- Firebase-ready accounts and per-user data (`firestore.rules`
  keeps every user inside their own `users/{uid}` tree); until a
  Firebase project is connected the app runs in local and guest
  mode, with placeholders marked TODO-QUIETHOURS

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See LICENSE.
