# QuietHours backend (Java)

Spring Boot service carrying the same quiet block logic as the app:
block phases, tonight selection, gentle streaks, total quiet
minutes, validation, and ritual plan steps.

## Run

```bash
mvn test
mvn spring-boot:run
```

Endpoints: `GET /health`, `POST /api/summary` with
`{"blocks": [...]}`, `POST /api/ritual-plan` with one block.

The shipped app runs this logic on device (`lib/quiet.ts`) and calls
the serverless coach endpoint (`api/coach.js`) for the AI ritual
plan, so this service is build-verified and ready to host; it is
not required for the app to work.

Copyright (c) 2026 Aryanmouli Cherupalli. MIT License, see the
repo LICENSE file.
