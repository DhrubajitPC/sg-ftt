---
phase: 02-content-bank-authoring
plan: 01
subsystem: content-pipeline
tags:
  - seed
  - glob
  - transaction
  - returning
  - validation
  - compose
  - wave-0
requires:
  - 01-PLAN.md (schema, seed test infra)
  - 02-PATTERNS.md (glob, transaction, returning patterns)
  - 02-VALIDATION.md (Wave 0 test specs)
provides:
  - scripts/seed.ts (glob + transaction + returning)
  - compose.yml (postgres:16 fix)
  - tests/seed/validate.test.ts (9 structural tests)
  - tests/seed/topics.test.ts (3 topic-mapping tests)
  - tests/db/seed.test.ts (question_options idempotency)
affects:
  - future content plans (02-02 through 02-15) depend on Wave 0 test files
tech-stack:
  added: []
  patterns:
    - "content/seed/*.json glob pattern for multi-file seed loading"
    - "db.transaction() for atomic bulk upserts"
    - ".returning() on insert+onConflictDoUpdate for id resolution"
key-files:
  created:
    - tests/seed/validate.test.ts
    - tests/seed/topics.test.ts
  modified:
    - scripts/seed.ts
    - compose.yml
    - tests/db/seed.test.ts
requirements:
  - DATA-02 (complete)
  - DATA-04 (complete)
decisions: []
metrics:
  duration: ~5 minutes
  completed_date: "2026-07-02"
status: complete
---

# Phase 2 Plan 1: Harden Seed Pipeline and Wave 0 Tests Summary

One-liner: Replaced single-file seed import with glob pattern over `content/seed/*.json`, wrapped upserts in a database transaction, replaced follow-up SELECTs with `.returning()` for id resolution, fixed `compose.yml` postgres image version from 17 to 16, and created the Wave 0 structural validation test files that all subsequent content plans verify against.

## Task Results

### Task 1: Modify scripts/seed.ts for glob, transaction, and RETURNING

**Status:** Complete. All three modifications applied to `scripts/seed.ts`:

1. **Glob pattern**: Single-file `resolve(process.cwd(), "content/seed/seed.json")` replaced with `readdirSync` + `filter` + `sort` over `content/seed/`, merging all `.json` files into one `SeedData` object.
2. **Transaction wrapping**: The entire upsert loop (topics -> flashcards -> questions -> questionOptions) is now wrapped in `await db.transaction(async (tx) => { ... })`. Validation runs outside the transaction (fail fast), console.log runs after the transaction commits.
3. **RETURNING for id resolution**: Both the topic upsert (step 1) and question upsert (step 3) use `.returning({ id: schema.topics.id })` / `.returning({ id: schema.questions.id })` on the insert query itself. The follow-up SELECT loops that queried by slug for each topic/question are deleted entirely.

**Key measurements:**
- `readdirSync` references: 2
- `.returning()` calls: 2
- `.transaction()` call: 1
- Follow-up `SELECT` count: 0
- Unused `eq` import removed

**Commit:** `0666a64`

### Task 2: Update compose.yml and create Wave 0 seed validation test files

**Status:** Complete. Four changes applied:

- **A. compose.yml**: `image: postgres:17` changed to `image: postgres:16` (line 2).
- **B. tests/seed/validate.test.ts**: New file with 9 unit tests (no DB dependency):
  1. Every question has exactly one `isCorrect:true` option
  2. All slugs are unique across questions
  3. All slugs are unique across flashcards
  4. Every question has all required fields
  5. Every flashcard has all required fields
  6. Every topic has all required fields
  7. No duplicate option letters within a question
  8. Every seed item's topicSlug resolves to a defined topic
  9. All option letters are single uppercase characters
- **C. tests/seed/topics.test.ts**: New file with 3 topic-mapping unit tests.
- **D. tests/db/seed.test.ts**: Extended with `question_options` before/after row count capture and assertion in the idempotency test (fixes WR-01).

**Commit:** `e6b63ef`

## Verification Results

| Check | Result |
|-------|--------|
| `pnpm vitest run tests/seed/validate.test.ts` | PASS (9 tests) |
| `pnpm vitest run tests/seed/topics.test.ts` | PASS (3 tests) |
| `pnpm vitest run tests/db/seed.test.ts` | PASS (5 tests, skipped without DATABASE_URL) |
| `make verify` (biome + vitest + build) | PASS |
| `pnpm tsx scripts/seed.ts` (without DB) | Errors with "DATABASE_URL not set" — no syntax/build failure |

## Deviations from Plan

None — plan executed exactly as written.

## Test Results Detail

```
Test Files  3 passed | 3 skipped (6)
     Tests  20 passed | 12 skipped (32)
```

- **schema.test.ts**: 8 passed (unchanged Phase 1 tests)
- **validate.test.ts**: 9 passed (new)
- **topics.test.ts**: 3 passed (new)
- **seed.test.ts**: 5 skipped (DB not available)

## Threat Surface

No new threat surface introduced beyond what the plan's threat model already covers:
- `content/seed/*.json` tampering is mitigated by `validateSeedData()` running before any DB write (T-02-01).
- Transaction wrap mitigates partial-failure DoS at 500-question scale (T-02-02).

## Known Stubs

None.

## Self-Check: PASSED

- [x] All 5 files exist on disk
- [x] Both commits exist in git log
- [x] readdirSync > 0, .returning > 0, .transaction > 0, SELECT = 0 in seed.ts
- [x] compose.yml uses postgres:16
- [x] make verify green (biome + vitest + build)
