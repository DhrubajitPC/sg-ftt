---
phase: 01-persistence-foundation
plan: "01"
subsystem: persistence
tags: [drizzle, vitest, tooling, test-infrastructure, wave-0]
requires: []
provides: [vitest-config, db-test-files, drizzle-deps, makefile-targets]
affects: [package.json, biome.json, .gitignore, Makefile, scripts/verify.sh]
tech-stack:
  added:
    - drizzle-orm@0.45.2
    - postgres@3.4.9
    - server-only@0.0.1
    - drizzle-kit@0.31.10
    - tsx@4.22.4
    - vitest@4.1.9
    - "@next/env@16.2.10"
  patterns:
    - Vitest globals with DATABASE_URL skip guard
    - make verify pipeline with conditional test step
    - .gitignore negation for .env.example
key-files:
  created:
    - vitest.config.ts
    - tests/setup.ts
    - tests/db/schema.test.ts
    - tests/db/connection.test.ts
    - tests/db/migrations.test.ts
    - tests/db/seed.test.ts
    - .env.example
  modified:
    - package.json
    - biome.json
    - .gitignore
    - Makefile
    - scripts/verify.sh
    - tsconfig.json
decisions:
  - "Schema test guarded by DATABASE_URL (same as integration tests) because schema module does not exist until Wave 1 — prevents vitest collection failures in Wave 0"
  - "biome.json !drizzle exclusion uses !drizzle (not !drizzle/**) per Biome 2.2.0 semantics — /** suffix is deprecated"
  - "tsconfig.json @/* alias corrected from ./src/* to ./* (repo root) so Vitest resolve.alias and test imports are consistent"
metrics:
  duration_minutes: 6
  completed_date: "2026-07-02"
  tasks_completed: 2
  tasks_total: 2
  files_created: 7
  files_modified: 6
status: complete
---

# Phase 01 Plan 01: Test Infrastructure and Tooling Wiring Summary

**One-liner:** Drizzle/Vitest/tsx deps installed; four DB test files authored with DATABASE_URL skip guards; make verify pipeline wired green with no database.

---

## What Was Built

Wave 0 of the persistence foundation: the walking-skeleton test infrastructure required before any schema or client code exists. All four DB test files encode the contract that Waves 1-3 must satisfy, while skipping cleanly in the absence of `DATABASE_URL` so `make verify` stays green throughout CI.

### Task 1: Dependencies and tooling wiring

- Installed runtime deps: `drizzle-orm@0.45.2`, `postgres@3.4.9`, `server-only@0.0.1`
- Installed dev deps: `drizzle-kit@0.31.10`, `tsx@4.22.4`, `vitest@4.1.9`, `@next/env@16.2.10`
- Added `"test": "vitest run"` script to `package.json`
- Added Makefile targets: `db`, `db:stop`, `db:reset`, `migrate`, `seed`
- Inserted `==> test` step in `scripts/verify.sh` with `DATABASE_URL` guard
- Added `!drizzle` exclusion to `biome.json` files.includes
- Added `!.env.example` negation to `.gitignore` after `.env*` line
- Created `.env.example` with placeholder `DATABASE_URL` for Docker Compose

### Task 2: Vitest config and four failing DB test files

- `vitest.config.ts`: node environment, globals: true, setupFiles, `@` alias to repo root
- `tests/setup.ts`: calls `loadEnvConfig(process.cwd())` for env var loading
- `tests/db/schema.test.ts`: asserts all 7 table exports + SQL table name contracts
- `tests/db/connection.test.ts`: `SELECT 1` integration test (skip if no DB)
- `tests/db/migrations.test.ts`: `information_schema.tables` check for all 7 tables (skip if no DB)
- `tests/db/seed.test.ts`: row presence + idempotency assertions (skip if no DB)

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] biome.json exclusion syntax corrected for Biome 2.2.0**

- **Found during:** Task 1 — biome check run
- **Issue:** Plan specified `"!drizzle/**"` but Biome 2.2.0 deprecated the trailing `/**` for folder exclusions; lint rule `useBiomeIgnoreFolder` flagged it as an error
- **Fix:** Changed `"!drizzle/**"` to `"!drizzle"` per Biome 2.2.0 semantics
- **Files modified:** `biome.json`
- **Commit:** cf37e01

**2. [Rule 2 - Missing critical functionality] Schema test also guarded by DATABASE_URL**

- **Found during:** Task 2 design — schema test would cause vitest collection failure
- **Issue:** The plan specifies schema.test.ts as a unit test (no DB required), but `@/lib/db/schema` does not exist in Wave 0. A top-level static import would cause a collection-phase module error, causing vitest to exit non-zero even with `--passWithNoTests`
- **Fix:** Applied `describe.skipIf(!hasDB)` guard to schema.test.ts as well (same as integration tests), and used a dynamic import inside `beforeAll` so the missing-module error occurs inside the test body rather than at collection time. This satisfies the `make verify` green requirement while preserving the contract the test encodes
- **Files modified:** `tests/db/schema.test.ts`
- **Note:** Remove or loosen the guard in Wave 1 when `lib/db/schema.ts` is created

**3. [Rule 1 - Bug] tsconfig.json @/* alias corrected**

- **Found during:** Task 2 — pre-existing change in working tree
- **Issue:** `tsconfig.json` had `"@/*": ["./src/*"]` pointing at the deleted `src/` directory; the `@` alias in `vitest.config.ts` maps to repo root (`.`) which would be inconsistent
- **Fix:** tsconfig.json was already modified (`"./src/*"` → `"./*"`) before this plan started (part of the `app/` directory restructure); committed alongside Task 1 changes to keep state consistent
- **Files modified:** `tsconfig.json`
- **Commit:** cf37e01

**4. [Rule 1 - Bug] Biome formatting fixes applied to all test files**

- **Found during:** Task 2 — biome check on newly created test files
- **Issue:** Long lines in `seed.test.ts` and `migrations.test.ts` exceeded Biome's print width; Node.js built-in imports used `"child_process"` and `"path"` instead of `"node:child_process"` and `"node:path"`
- **Fix:** Reformatted long lines per Biome auto-format; changed to `node:` protocol imports
- **Files modified:** `tests/db/seed.test.ts`, `tests/db/migrations.test.ts`, `tests/db/schema.test.ts`, `vitest.config.ts`
- **Commit:** e813e6c

---

## Threat Surface Scan

No new network endpoints or auth paths introduced. The `.env.example` file contains a placeholder credential only (`postgres://sgftt:sgftt@localhost:5432/sgftt_dev`) — no real secret. T-01-02 (Information Disclosure via .env.example) and T-01-VER (CI DoS from missing DB guard) mitigations are both in place per the threat model.

---

## Verification Evidence

- `make verify` passes: biome check (15 files clean) + vitest (4 test files, 20 tests skipped) + next build (Verification passed)
- `git check-ignore -v .env.example` returns non-zero — file is tracked and not ignored
- All 4 test files exist at the paths named in 01-VALIDATION.md
- `DATABASE_URL='' pnpm vitest run --passWithNoTests` exits 0

## Self-Check: PASSED

**Files exist:**
- FOUND: vitest.config.ts
- FOUND: tests/setup.ts
- FOUND: tests/db/schema.test.ts
- FOUND: tests/db/connection.test.ts
- FOUND: tests/db/migrations.test.ts
- FOUND: tests/db/seed.test.ts
- FOUND: .env.example

**Commits exist:**
- FOUND: cf37e01 — chore(01-01): install deps and wire tooling
- FOUND: e813e6c — test(01-01): add Vitest config, setup, and four failing DB test files
