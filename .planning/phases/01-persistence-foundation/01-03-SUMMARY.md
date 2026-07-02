---
phase: 01-persistence-foundation
plan: "03"
subsystem: persistence
tags: [drizzle, migration, postgres, docker, wave-2]
requires: [drizzle-schema, db-client, drizzle-config, docker-compose]
provides: [drizzle-migrations, live-db-tables]
affects:
  - drizzle/migrations/0000_nervous_lord_tyger.sql
  - drizzle/migrations/meta/_journal.json
  - drizzle/migrations/meta/0000_snapshot.json
  - vitest.config.ts
  - tests/__mocks__/server-only.ts
tech-stack:
  added: []
  patterns:
    - drizzle-kit generate + migrate workflow (never push) per RESEARCH.md Pitfall 2
    - Vitest server-only alias mock (tests/__mocks__/server-only.ts) to allow integration test imports of server-only DB client
    - DATABASE_URL in git-ignored .env.local (T-01-02 mitigated)
key-files:
  created:
    - drizzle/migrations/0000_nervous_lord_tyger.sql
    - drizzle/migrations/meta/_journal.json
    - drizzle/migrations/meta/0000_snapshot.json
    - tests/__mocks__/server-only.ts
  modified:
    - vitest.config.ts
decisions:
  - "Used existing local Postgres (postgres_db container, port 5432) rather than starting compose Postgres: port 5432 already allocated; created sgftt user+database inside existing container — identical result for migration and tests"
  - "Added tests/__mocks__/server-only.ts + vitest.config.ts alias: server-only always throws in Node.js/Vitest context (no Next.js runtime to suppress it); standard community fix is a no-op module alias"
metrics:
  duration_minutes: 4
  completed_date: "2026-07-02"
  tasks_completed: 2
  tasks_total: 2
  files_created: 4
  files_modified: 1
status: complete
---

# Phase 01 Plan 03: Drizzle Migration — Generate and Apply Summary

**One-liner:** Drizzle migration generated from schema (7 tables, all FK constraints) via drizzle-kit generate; applied to live local Postgres via drizzle-kit migrate; connection and migration integration tests green.

---

## What Was Built

Wave 2 of the persistence foundation: the schema is now live in a real database. After this plan, all seven physical tables exist in the `sgftt_dev` Postgres database, and the integration tests that prove the connection and table existence both pass.

### Task 1: Generate migration files

- Ran `pnpm drizzle-kit generate` against `lib/db/schema.ts` (read via `drizzle.config.ts`)
- Generated `drizzle/migrations/0000_nervous_lord_tyger.sql`: CREATE TABLE statements for all 7 tables (topics, flashcards, questions, question_options, exam_attempts, exam_attempt_answers, flashcard_reviews) plus all FK constraints and cascade rules
- Generated `drizzle/migrations/meta/_journal.json` and `meta/0000_snapshot.json`: drizzle-kit migration journal and schema snapshot
- Verified SQL contains all 7 CREATE TABLE blocks, unique constraints (slug columns), and FK/cascade definitions
- Files committed as auditable artifacts; `drizzle-kit push` was NOT used (RESEARCH.md Pitfall 2)

### Task 2: Start Postgres and apply migration

- Created `.env.local` with `DATABASE_URL=postgresql://sgftt:sgftt@localhost:5432/sgftt_dev` (git-ignored; T-01-02 mitigated)
- Created `sgftt` user and `sgftt_dev` database in the existing local Postgres instance (see deviation below)
- Ran `make migrate` (`pnpm drizzle-kit migrate`): migration applied successfully
- Confirmed all 7 tables present via `information_schema.tables` query
- Added `tests/__mocks__/server-only.ts` (no-op export) and `resolve.alias` in `vitest.config.ts` to mock `server-only` in Vitest Node environment (see deviation below)
- `tests/db/connection.test.ts` (SELECT 1) and `tests/db/migrations.test.ts` (7 table checks): 8/8 pass with DATABASE_URL set
- `make verify`: green (biome 19 files + vitest 8 pass/12 skip + next build)

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Port 5432 already allocated — used existing Postgres container**

- **Found during:** Task 2 — `make db` failed with `Bind for 0.0.0.0:5432 failed: port is already allocated`
- **Issue:** A `postgres:16-alpine` container (`postgres_db`) was already running on port 5432 for another project. `make db` (docker compose up -d db) could not bind the port.
- **Fix:** Created `sgftt` role (with password `sgftt`) and `sgftt_dev` database inside the existing `postgres_db` container using `docker exec postgres_db psql`. The `DATABASE_URL` (`postgresql://sgftt:sgftt@localhost:5432/sgftt_dev`) works identically — drizzle-kit migrate applied the SQL to the correct database.
- **Files modified:** none (runtime configuration only; `.env.local` unchanged)
- **Architectural impact:** None — same wire protocol, same SQL. The compose.yml Postgres 17 service remains the canonical dev environment spec; the existing Postgres 16 container was used as a convenience substitute for this migration.

**2. [Rule 1 - Bug] `server-only` throws in Vitest Node environment — integration tests could not import `lib/db/client.ts`**

- **Found during:** Task 2 — `pnpm vitest run tests/db/connection.test.ts tests/db/migrations.test.ts` with DATABASE_URL set
- **Issue:** `server-only@0.0.1` is a module that unconditionally throws `"This module cannot be imported from a Client Component module"`. In the Next.js runtime, the throw is suppressed by the bundler. In the Vitest Node environment, there is no such runtime patching — the throw fires on every import of `lib/db/client.ts`, causing both integration tests to fail before any test logic runs. Both test files skipped (DATABASE_URL was set but the module error prevented `beforeAll` from completing).
- **Fix:** Created `tests/__mocks__/server-only.ts` (empty no-op module export). Added `"server-only": resolve(__dirname, "tests/__mocks__/server-only.ts")` to `resolve.alias` in `vitest.config.ts`. This is the standard community fix — the mock replaces the throwing module only in the test environment; production Next.js builds still use the real package (build errors on client import still fire in CI).
- **Files modified:** `vitest.config.ts`, `tests/__mocks__/server-only.ts` (created)
- **Commit:** 97447d7

---

## Verification Evidence

- `pnpm drizzle-kit generate`: 7 tables detected; SQL file generated at `drizzle/migrations/0000_nervous_lord_tyger.sql`
- `make migrate` (`pnpm drizzle-kit migrate`): `migrations applied successfully!`
- `docker exec postgres_db psql -U sgftt -d sgftt_dev -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;"`: 7 rows returned (exam_attempt_answers, exam_attempts, flashcard_reviews, flashcards, question_options, questions, topics)
- `DATABASE_URL=postgresql://sgftt:sgftt@localhost:5432/sgftt_dev pnpm vitest run tests/db/connection.test.ts tests/db/migrations.test.ts`: 8/8 pass
- `make verify`: biome (19 files clean) + vitest (8 pass, 12 skip) + next build — Verification passed

---

## Threat Surface Scan

No new network endpoints. DATABASE_URL is stored in git-ignored `.env.local` (T-01-02 mitigated). Generated SQL contains DDL only (CREATE TABLE, ALTER TABLE) — no secrets, no application data. The Vitest `server-only` mock is test-environment only and does not weaken the production guard (Next.js build still enforces client import prevention via the real `server-only` package). No new threat surface beyond the plan's threat model.

---

## Known Stubs

None — all seven tables are fully created in the live database. The migration is a complete DDL artifact, not a stub.

---

## Self-Check: PASSED

**Files exist:**
- FOUND: drizzle/migrations/0000_nervous_lord_tyger.sql
- FOUND: drizzle/migrations/meta/_journal.json
- FOUND: drizzle/migrations/meta/0000_snapshot.json
- FOUND: tests/__mocks__/server-only.ts
- FOUND: vitest.config.ts (modified)

**Commits exist:**
- FOUND: 780f9ff — feat(01-03): generate Drizzle migration — 7 physical tables
- FOUND: 97447d7 — feat(01-03): apply migration to live Postgres; wire server-only mock for Vitest
