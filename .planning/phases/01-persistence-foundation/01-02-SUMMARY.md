---
phase: 01-persistence-foundation
plan: "02"
subsystem: persistence
tags: [drizzle, schema, db-client, docker-compose, server-only, lazy-connect, wave-1]
requires: [vitest-config, db-test-files, drizzle-deps]
provides: [drizzle-schema, db-client, drizzle-config, docker-compose]
affects:
  - lib/db/schema.ts
  - lib/db/client.ts
  - drizzle.config.ts
  - compose.yml
  - tests/db/schema.test.ts
tech-stack:
  added: []
  patterns:
    - Drizzle pgTable with serial PK + slug unique upsert key (D-02)
    - QuestionOption child table with isCorrect boolean (not JSON) as MCQ answer key
    - questions.topicId single shared pool — topic quizzes and mock exams draw from same bank
    - server-only first import build-time guard (T-01-01)
    - Lazy Proxy singleton — DATABASE_URL checked on first query, not module load
    - loadEnvConfig(@next/env) in drizzle.config.ts for drizzle-kit env loading (Pitfall 4)
key-files:
  created:
    - lib/db/schema.ts
    - lib/db/client.ts
    - drizzle.config.ts
    - compose.yml
  modified:
    - tests/db/schema.test.ts
decisions:
  - "Lazy Proxy pattern for DB client — DATABASE_URL not read at module load; Proxy wraps getDb() called on first property access; pnpm build passes with no DB (resolves RESEARCH.md Open Question 1)"
  - "drizzle.config.ts uses empty string fallback (process.env.DATABASE_URL ?? '') instead of non-null assertion (!) to satisfy Biome noNonNullAssertion lint rule; drizzle-kit uses loadEnvConfig so DATABASE_URL will be set at actual run time"
  - "schema.test.ts DATABASE_URL guard removed — schema.ts is pure TypeScript with no DB dependency; all 8 tests now run unconditionally as unit tests"
  - "Import order in lib/db/client.ts: import 'server-only' stays first (side-effect import); type import follows before value imports — satisfies both the security requirement and Biome organizeImports"
metrics:
  duration_minutes: 3
  completed_date: "2026-07-02"
  tasks_completed: 2
  tasks_total: 2
  files_created: 4
  files_modified: 1
status: complete
---

# Phase 01 Plan 02: Drizzle Schema, DB Client, and Docker Compose Summary

**One-liner:** Full 7-table Drizzle schema (6 entities + QuestionOption child table) with server-only lazy-connect DB client singleton, drizzle-kit config loading env via @next/env, and Docker Compose Postgres 17 service.

---

## What Was Built

Wave 1 of the persistence foundation: the TypeScript source of truth for the data layer. After this plan, the walking skeleton has a real Postgres schema, a build-safe DB client, and everything drizzle-kit needs to generate migrations.

### Task 1: Drizzle schema — 7 physical tables

- `lib/db/schema.ts`: defines all 6 domain entities plus the QuestionOption child table
- `topics`: id (serial PK), slug (varchar 100, unique upsert key), name, description, createdAt
- `flashcards`: id, topicId FK → topics, slug (varchar 150, unique), front, back, createdAt
- `questions`: id, topicId FK → topics (single shared pool), slug (varchar 150, unique), stem, imageRef (nullable, for Phase 2 rendering), createdAt
- `questionOptions`: id, questionId FK → questions (cascade), letter (varchar 1), text, isCorrect (boolean default false) — MCQ answer key as child-row boolean, NOT JSON
- `examAttempts`: id, type (varchar 10: 'quiz'|'mock'), topicId FK nullable (null = mock exam spanning all topics), score, totalQuestions, completedAt, createdAt
- `examAttemptAnswers`: id, examAttemptId FK (cascade), questionId FK, selectedOptionId FK nullable (null = skipped), isCorrect boolean
- `flashcardReviews`: id, flashcardId FK (cascade), isKnown boolean, reviewedAt
- Updated `tests/db/schema.test.ts`: removed DATABASE_URL guard — schema is pure TS; all 8 tests now run unconditionally

### Task 2: Server-only DB client, drizzle.config.ts, compose.yml

- `lib/db/client.ts`: `import 'server-only'` as first import (T-01-01); Proxy-based lazy singleton — `getDb()` is called on first property access, throwing a generic Error only when DATABASE_URL is unset and a query is attempted (T-01-03)
- `drizzle.config.ts`: `loadEnvConfig(process.cwd())` from `@next/env` (resolves Pitfall 4); dialect postgresql; schema `./lib/db/schema.ts`; out `./drizzle/migrations`; relative paths only (no @/* alias in drizzle-kit context)
- `compose.yml`: postgres:17 service, sgftt credentials (local-dev only), pgdata named volume, pg_isready healthcheck (interval 5s, timeout 3s, retries 10, start_period 10s)

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Biome noNonNullAssertion: drizzle.config.ts DATABASE_URL!**

- **Found during:** Task 2 — `make verify` biome check run
- **Issue:** `process.env.DATABASE_URL!` triggers Biome's `noNonNullAssertion` lint rule (error, not warning)
- **Fix:** Changed to `process.env.DATABASE_URL ?? ""` — the empty string fallback is safe because `loadEnvConfig` ensures DATABASE_URL is populated at actual drizzle-kit run time; the empty string only applies when the file is imported without env loaded
- **Files modified:** `drizzle.config.ts`
- **Commit:** 265ce54

**2. [Rule 1 - Bug] Biome organizeImports: lib/db/client.ts import order**

- **Found during:** Task 2 — `make verify` biome check run
- **Issue:** Type import (`import type { PostgresJsDatabase }`) was placed after value imports, triggering Biome's `organizeImports` assist rule
- **Fix:** Moved type import immediately after `import 'server-only'`, before value imports — `server-only` stays as the first import (side-effect imports are not reordered by Biome's organizer)
- **Files modified:** `lib/db/client.ts`
- **Commit:** 265ce54

---

## Verification Evidence

- `pnpm vitest run tests/db/schema.test.ts`: 8 tests pass (all table names + exports verified)
- `make verify`: biome (18 files clean) + vitest (8 pass, 12 skip) + next build — Verification passed
- `docker compose -f compose.yml config`: validates without error; postgres:17 service + pgdata volume
- `grep "^import" lib/db/client.ts | head -1` → `import "server-only";` confirmed first import
- `pnpm build` with no DATABASE_URL: passes (lazy connect proven; no module-load throw)

---

## Threat Surface Scan

No new network endpoints. The DB client module is guarded by `server-only` (T-01-01). The `compose.yml` holds local-dev placeholder credentials only — the real `DATABASE_URL` comes from `.env.local` (git-ignored, T-01-02). Error messages from the lazy client are generic (T-01-03). No new threat surface beyond the plan's threat model.

---

## Known Stubs

None — `lib/db/schema.ts` and `lib/db/client.ts` are complete implementations, not stubs. The DB client lazy pattern defers connection until first query (by design, not as a stub).

---

## Self-Check: PASSED

**Files exist:**
- FOUND: lib/db/schema.ts
- FOUND: lib/db/client.ts
- FOUND: drizzle.config.ts
- FOUND: compose.yml

**Commits exist:**
- FOUND: e7d3ed0 — feat(01-02): define Drizzle schema — 7 tables (6 entities + QuestionOption)
- FOUND: 265ce54 — feat(01-02): add server-only DB client (lazy connect), drizzle.config.ts, compose.yml
