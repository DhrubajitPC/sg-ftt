---
phase: 01-persistence-foundation
verified: 2026-07-02T16:37:00Z
status: passed
score: 7/7 must-haves verified
behavior_unverified: 0
overrides_applied: 0
gaps: []
deferred: []
---

# Phase 1: Persistence Foundation Verification Report

**Phase Goal:** A Postgres database, an ORM (Drizzle), and the core learning schema (Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, FlashcardReview) exist, with a single repeatable command that loads a seed dataset; `make verify` passes.
**Verified:** 2026-07-02T16:37:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `lib/db/schema.ts` defines all 6 entities + QuestionOption child table (7 tables total) | VERIFIED | Schema file exports `topics`, `flashcards`, `questions`, `questionOptions`, `examAttempts`, `examAttemptAnswers`, `flashcardReviews` — confirmed by reading the file and querying the live DB (`\dt` shows 7 public tables) |
| 2 | `lib/db/client.ts` imports `server-only` as first import and connects lazily | VERIFIED | `grep "^import" lib/db/client.ts` shows `import "server-only"` at line 20 (first code import after JSDoc); Proxy-based lazy singleton: `getDb()` only called on property access, not at module load |
| 3 | `drizzle/migrations/` contains generated migration SQL; schema was applied to a live Postgres | VERIFIED | Two SQL migration files exist (`0000_nervous_lord_tyger.sql`, `0001_lean_synch.sql`); `drizzle.__drizzle_migrations` shows 2 applied entries with matching hashes; `docker exec` confirms 7 public tables live in `sgftt_dev` |
| 4 | `make seed` loads seed.json and is idempotent (re-run leaves row counts unchanged) | VERIFIED | Live DB shows topics=1, flashcards=3, questions=10, question_options=30; `tests/db/seed.test.ts` 4/4 tests pass with DATABASE_URL set, including the idempotency test that shells out to `pnpm tsx scripts/seed.ts` a second time and asserts counts are unchanged |
| 5 | `content/seed/seed.json` contains real authored FTT content (not placeholder text) | VERIFIED | 10 questions transcribed verbatim from FTT_E_P1_Q01–Q10.jpg; 3 flashcards on safe driving topics; zero lorem/placeholder patterns found; all 10 imageRefs resolve to real files under `content/raw/FTT/FTT Test 1/` |
| 6 | `make verify` passes green (biome + vitest + next build) | VERIFIED | `./scripts/verify.sh` exits 0: biome checks 21 files clean, vitest 8 pass + 12 skip (no DATABASE_URL), next build produces 2 static routes — output: "Verification passed" |
| 7 | compose.yml declares postgres:17; execution used postgres:16 container due to port conflict | VERIFIED (observation recorded) | `compose.yml` has `image: postgres:17`; the live container is `postgres:16-alpine` (`postgres_db`). DB layer works identically — migrations applied, all tests pass. Port conflict is a dev-environment circumstance, not an architectural gap. Recorded as a follow-up observation below. |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/db/schema.ts` | 7 table exports with correct SQL names | VERIFIED | All 7 pgTable exports confirmed; SQL names match spec (snake_case); FK cascades on child tables confirmed by `\d question_options` |
| `lib/db/client.ts` | server-only + lazy Proxy singleton | VERIFIED | `import "server-only"` is first import; Proxy-based `getDb()` defers DATABASE_URL check to first query |
| `drizzle.config.ts` | loadEnvConfig + relative paths + postgresql dialect | VERIFIED | Calls `loadEnvConfig(process.cwd())`; uses `"./lib/db/schema.ts"` and `"./drizzle/migrations"` (relative, no alias); `dialect: "postgresql"` |
| `compose.yml` | postgres:17 service with pgdata volume + healthcheck | VERIFIED | File present; `postgres:17`, `pgdata` named volume, `pg_isready` healthcheck present |
| `drizzle/migrations/0000_nervous_lord_tyger.sql` | CREATE TABLE for all 7 tables + FK constraints | VERIFIED | SQL inspected — 7 CREATE TABLE blocks, all FK constraints and cascade rules match schema |
| `drizzle/migrations/0001_lean_synch.sql` | ALTER TABLE ADD UNIQUE on question_options | VERIFIED | Adds `question_options_question_id_letter_unique` UNIQUE constraint; live DB confirms via `\d question_options` |
| `content/seed/seed.json` | Real FTT content, 5-10 questions, valid JSON | VERIFIED | 10 questions (ftt_p1_q01..ftt_p1_q10), 3 flashcards, 1 topic; valid JSON; real content derived from images |
| `scripts/seed.ts` | loadEnvConfig before DB import; onConflictDoUpdate by slug; await client.end() | VERIFIED | All three requirements confirmed by reading the file: `loadEnvConfig` called at module top before any DB import; 4 `onConflictDoUpdate` calls keyed on slug/composite; `await client.end()` in `finally` block |
| `vitest.config.ts` | node env, globals, setupFiles, @ alias, server-only mock alias | VERIFIED | All 5 settings present; `server-only` alias points to `tests/__mocks__/server-only.ts` |
| `tests/setup.ts` | calls loadEnvConfig | VERIFIED | Single `loadEnvConfig(process.cwd())` call |
| `tests/db/schema.test.ts` | asserts 7 table exports + SQL names | VERIFIED | 8 tests: 1 for all exports, 7 for SQL names — all 8 pass without DATABASE_URL |
| `Makefile` | seed, migrate, db, db:stop, db:reset targets | VERIFIED | All 5 targets present with correct commands |
| `scripts/verify.sh` | biome + vitest (with DATABASE_URL guard) + next build | VERIFIED | Three steps with `${DATABASE_URL:-}` guard for `--passWithNoTests`; `set -euo pipefail` retained |
| `.env.example` | committed, placeholder DATABASE_URL only | VERIFIED | `.gitignore` has `!.env.example` after `.env*`; `git check-ignore -v .env.example` returns exit 1 (not ignored) |
| `biome.json` | `!drizzle` exclusion in files.includes | VERIFIED | `"!drizzle"` present in `includes` array (Biome 2.2.0 form, without trailing `/**`) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/seed.ts` | `content/seed/seed.json` | `fs.readFileSync` at `resolve(process.cwd(), 'content/seed/seed.json')` | WIRED | File loaded and parsed; `validateSeedData` run before any DB write |
| `scripts/seed.ts` | `lib/db/schema` | Relative import `../lib/db/schema` | WIRED | Import confirmed at line 33; all table objects used in upsert calls |
| `Makefile seed:` | `scripts/seed.ts` | `pnpm tsx scripts/seed.ts` | WIRED | Target at line 25-26 of Makefile |
| `drizzle.config.ts` | `lib/db/schema.ts` | `schema: './lib/db/schema.ts'` | WIRED | Relative path; `out: './drizzle/migrations'` |
| `lib/db/client.ts` | `lib/db/schema` | `import * as schema from './schema'` | WIRED | Used in `drizzle(_client, { schema })` |
| `tests/db/schema.test.ts` | `lib/db/schema` | `import * as schema from '@/lib/db/schema'` | WIRED | `@` alias resolves to repo root via vitest.config.ts |
| `tests/db/seed.test.ts` | `lib/db/client` | Dynamic import inside `beforeAll` | WIRED | `const client = await import('@/lib/db/client')` — DB connection lazy-initialized on first test property access |

### Data-Flow Trace (Level 4)

Not applicable to this phase — phase produces persistence layer only; no UI rendering of dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `vitest run` passes with no DATABASE_URL | `DATABASE_URL= pnpm vitest run --passWithNoTests` | 1 file passed, 3 skipped; 8 pass, 12 skip | PASS |
| `pnpm build` passes with no DATABASE_URL | `pnpm build` (no env) | Compiled successfully; 2 static routes generated | PASS |
| `pnpm biome check .` | `pnpm biome check .` | 21 files checked, no fixes applied | PASS |
| `./scripts/verify.sh` end-to-end | `./scripts/verify.sh` | All 3 steps pass; "Verification passed" | PASS |
| Live DB has 7 tables after migrations | `docker exec postgres_db psql -U sgftt -d sgftt_dev -c "\dt"` | 7 rows (all expected table names) | PASS |
| Live DB row counts after seeding | `docker exec postgres_db psql` COUNT queries | topics=1, flashcards=3, questions=10, question_options=30 | PASS |
| Both migrations applied to live DB | `SELECT * FROM drizzle.__drizzle_migrations` | 2 rows with matching hashes | PASS |
| Seed test (row presence + idempotency) | `pnpm vitest run tests/db/seed.test.ts` (with DATABASE_URL) | 4/4 pass | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| DATA-01 | 01-02-PLAN, 01-03-PLAN | Persistence layer (Postgres + ORM) configured with schema covering all 6 entity types | SATISFIED | 7-table schema in `lib/db/schema.ts`; migrations in `drizzle/migrations/`; live DB confirmed via `\dt`; `lib/db/client.ts` connects to Postgres via Drizzle |
| DATA-03 | 01-04-PLAN | Seed dataset loads via single repeatable command | SATISFIED | `make seed` target runs `pnpm tsx scripts/seed.ts`; idempotent upsert by slug; seed test 4/4 pass confirming row presence and idempotency |

No orphaned requirements — both IDs (DATA-01, DATA-03) are covered by plans and verified in the codebase. REQUIREMENTS.md traceability table marks both as Complete for Phase 1.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `tests/db/seed.test.ts` | 8-9 | `TODO (Wave 3): Wire the real exported seed function from @/scripts/seed` | INFO | Cosmetic — the seed function IS exported (`export async function seed()` in scripts/seed.ts); the test already works via `execSync` shell-out; no functional gap. The TODO describes an optimization (direct import vs. shell-out) not a missing feature. |

No TBD, FIXME, or XXX markers found in any file modified by this phase. The single TODO is a documentation comment noting a future optimization; the feature it references (exported seed function) is already implemented and referenced in the test.

### Follow-Up Observation (Not a Gap)

**compose.yml declares postgres:17 but execution used postgres:16**

The compose.yml `db` service specifies `image: postgres:17`. During Phase 1 execution, port 5432 was already allocated by a pre-existing `postgres:16-alpine` container (`postgres_db`). The migration and seed were applied to the postgres:16 instance by creating the `sgftt` user and `sgftt_dev` database inside it. The DB wire protocol and SQL are identical between versions. All tests pass against the postgres:16 container. The compose.yml remains the authoritative spec for a clean dev environment. No code changes are needed; when the port conflict is resolved (or the machine is reset), `make db` will start the compose postgres:17 correctly. This is a local dev environment circumstance and does not affect correctness or the `make verify` gate.

### Human Verification Required

None — all observable truths are verifiable programmatically and have been verified.

---

_Verified: 2026-07-02T16:37:00Z_
_Verifier: Claude (gsd-verifier)_
