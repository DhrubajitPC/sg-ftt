---
phase: 01-persistence-foundation
plan: "04"
subsystem: persistence
tags: [seed, drizzle, idempotent-upsert, content-authoring, integration-test, wave-3]
requires: [drizzle-migrations, live-db-tables]
provides: [seed-pipeline, starter-content, idempotent-seed]
affects:
  - content/seed/seed.json
  - scripts/seed.ts
  - lib/db/schema.ts
  - drizzle/migrations/0001_lean_synch.sql
  - drizzle/migrations/meta/_journal.json
  - drizzle/migrations/meta/0001_snapshot.json
tech-stack:
  added: []
  patterns:
    - loadEnvConfig(@next/env) before any DB import in scripts (Pitfall 4)
    - Idempotent upsert via onConflictDoUpdate keyed on stable slug (D-02)
    - questionOptions upsert by composite unique(questionId, letter) — requires explicit constraint
    - FK insertion order: topics → flashcards → questions → questionOptions (Pitfall 5)
    - Hand-authored real FTT content from images — 10 questions + 3 flashcards (D-03)
    - Application-layer exactly-one-correct-option validation before any DB write (T-01-05)
    - Generic error logging — connection string and raw driver errors not exposed (T-01-03)
key-files:
  created:
    - content/seed/seed.json
    - scripts/seed.ts
    - drizzle/migrations/0001_lean_synch.sql
    - drizzle/migrations/meta/0001_snapshot.json
  modified:
    - lib/db/schema.ts
    - drizzle/migrations/meta/_journal.json
decisions:
  - "Added unique(questionId, letter) constraint to question_options — required for onConflictDoUpdate idempotent upsert of options; new migration 0001_lean_synch.sql generated and applied (Rule 2: missing correctness requirement)"
  - "Questions have 3 options (A/B/C), not 4 — real FTT Test 1 images use 3-option format; seed.json and schema accommodate any number of options, no hard 3/4 enforcement at DB layer"
  - "Seed function exported for test invocation; entry point calls void seed().catch() to avoid floating-promise lint issues while still running on direct execution"
  - "topicId resolved by per-slug SELECT after upsert — simpler and safer than batch query given the small seed dataset; Phase 2 bulk loader can optimise"
metrics:
  duration_minutes: 4
  completed_date: "2026-07-02"
  tasks_completed: 2
  tasks_total: 2
  files_created: 4
  files_modified: 2
status: complete
---

# Phase 01 Plan 04: Seed Pipeline and Starter Content Summary

**One-liner:** Idempotent seed pipeline (scripts/seed.ts + onConflictDoUpdate) loads 10 real FTT Test 1 questions and 3 flashcards via `make seed`; re-running leaves row counts unchanged; 20/20 tests pass and `make verify` is green.

---

## What Was Built

Wave 3 of the persistence foundation: the end-to-end data slice is now proven. A single repeatable command (`make seed`) loads the starter content into the live Postgres database, the seed test confirms idempotency, and `make verify` is fully green.

### Task 1: Real starter seed dataset (content/seed/seed.json)

- 1 topic: `safe-driving` ("Safe Driving Practices") — FTT Test 1 questions cluster around this theme
- 3 flashcards under `safe-driving`: following-distance rationale, handbrake wheel location, alcohol effects
- 10 questions (ftt_p1_q01 through ftt_p1_q10) transcribed verbatim from FTT_E_P1_Q01.jpg through FTT_E_P1_Q10.jpg
- Each question has 3 options (A/B/C) matching the real FTT format; correct answer marked via `isCorrect: true` from the image's "Correct answer" highlight
- Slugs follow `ftt_p1_q{nn}` convention; `imageRef` points to `FTT/FTT Test 1/FTT_E_P1_Q{nn}.jpg` for Phase 2 rendering forward-compatibility

### Task 2: Idempotent seed runner (scripts/seed.ts) + schema fix + migration

- `scripts/seed.ts`: calls `loadEnvConfig(process.cwd())` before any DB import; reads seed.json via `fs.readFileSync` (reliable in tsx context); validates exactly-one-correct-option per question before writing; upserts in FK order (topics → flashcards → questions → questionOptions); calls `await client.end()` in `finally` to prevent tsx hang
- `lib/db/schema.ts`: added `unique("question_options_question_id_letter_unique").on(t.questionId, t.letter)` to enable `onConflictDoUpdate` on options (Rule 2 auto-fix)
- `drizzle/migrations/0001_lean_synch.sql`: `ALTER TABLE "question_options" ADD CONSTRAINT … UNIQUE("question_id","letter")` — applied to live DB
- DB row counts after `make seed`: topics=1, flashcards=3, questions=10, question_options=30
- Running `make seed` a second time leaves all counts identical (idempotent)

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical Functionality] Added unique(questionId, letter) constraint to question_options**

- **Found during:** Task 2 — implementing `onConflictDoUpdate` on `questionOptions` requires a unique target column or constraint; the original schema had no unique constraint on `question_options`
- **Issue:** Without the constraint, `db.insert(schema.questionOptions).onConflictDoUpdate({ target: [...] })` would fail at runtime with a Postgres error (no unique constraint matching the ON CONFLICT specification)
- **Fix:** Added `unique("question_options_question_id_letter_unique").on(t.questionId, t.letter)` to the `questionOptions` table definition; generated and applied migration `0001_lean_synch.sql`
- **Files modified:** `lib/db/schema.ts`, `drizzle/migrations/0001_lean_synch.sql`, `drizzle/migrations/meta/_journal.json`, `drizzle/migrations/meta/0001_snapshot.json`
- **Commit:** f44eee4

**2. [Rule 1 - Bug] Biome formatting errors in seed.json and schema.ts**

- **Found during:** Task 2 — `make verify` biome check run
- **Issue:** `seed.json` options arrays on single lines exceeded Biome's print width; `schema.ts` unique constraint call exceeded line length
- **Fix:** Ran `pnpm biome format --write` on both files; no logic changes
- **Files modified:** `content/seed/seed.json`, `lib/db/schema.ts`
- **Commit:** f44eee4

### Content Observation (not a deviation)

The real FTT Test 1 questions use a 3-option format (A, B, C) rather than 4 options (A-D). The plan mentioned "four options lettered A-D" as expected format, but real content takes precedence per D-03 ("REAL content that is a foundation Phase 2 extends"). The schema and seed runner impose no hard limit on option count — Phase 2 bulk loading accommodates any format.

---

## Verification Evidence

- `node -e "require('./content/seed/seed.json')"`: valid JSON
- `pnpm tsx scripts/seed.ts` (first run): "Seed completed successfully."
- `pnpm tsx scripts/seed.ts` (second run): "Seed completed successfully." — row counts identical
- Row counts in DB: topics=1, flashcards=3, questions=10, question_options=30
- `DATABASE_URL=... pnpm vitest run tests/db/seed.test.ts`: 4/4 pass (rows present + idempotency)
- `DATABASE_URL=... make verify`: biome (21 files clean) + vitest (20 pass) + next build — Verification passed

---

## Threat Surface Scan

No new network endpoints. `scripts/seed.ts` validates input before writing (T-01-05 mitigated). Error handler logs `err.message` only, not the connection string or raw driver internals (T-01-03 mitigated). `DATABASE_URL` sourced from git-ignored `.env.local` via `loadEnvConfig` (T-01-02 mitigated). No new threat surface beyond the plan's threat model.

---

## Known Stubs

None — `content/seed/seed.json` contains real authored content, not placeholder text. The 10 questions and 3 flashcards are a genuine foundation for Phase 2 bulk loading (D-03, D-04). The remaining 490 questions (FTT Test 1 Q11-Q50 + Tests 2-10) are explicitly deferred to Phase 2 as planned.

---

## Self-Check: PASSED

**Files exist:**
- FOUND: content/seed/seed.json
- FOUND: scripts/seed.ts
- FOUND: drizzle/migrations/0001_lean_synch.sql
- FOUND: drizzle/migrations/meta/0001_snapshot.json

**Commits exist:**
- FOUND: 64b2ea1 — feat(01-04): author real starter seed dataset — 10 FTT Test 1 questions + 3 flashcards
- FOUND: f44eee4 — feat(01-04): implement idempotent seed runner + unique constraint for options upsert
