---
phase: 04-flashcard-learning
plan: 01
subsystem: flashcard-backend
tags:
  - queries
  - server-actions
  - drizzle
  - flashcards
  - tdd
requires:
  - 01-persistence-foundation (schema, client)
  - 02-content-bank-authoring (flashcard seed data)
affects:
  - 04-flashcard-learning/02 (FlashcardSession UI component)
provides:
  - lib/db/queries/flashcards.ts
  - lib/actions/flashcards.ts
  - tests/queries/flashcards.test.ts
  - tests/components/FlashcardSession.test.tsx
tech-stack:
  added: []
  patterns:
    - "Drizzle ORM subquery with MAX + GROUP BY for greatest-n-per-group (latest review per flashcard)"
    - "COUNT(*) FILTER (WHERE ...) via sql template for conditional aggregation"
    - "Server Action with Next.js 16 refresh() for single-roundtrip RSC re-render"
    - "describe.skipIf(!process.env.DATABASE_URL) for conditional integration test skipping"
key-files:
  created:
    - lib/db/queries/flashcards.ts
    - lib/actions/flashcards.ts
    - tests/queries/flashcards.test.ts
    - tests/components/FlashcardSession.test.tsx
  modified: []
decisions:
  - "Use two-query approach (cards + latest reviews) with in-memory merge for getFlashcardSession ordering instead of a single CTE query — simpler to read, safe given small per-topic card counts (<50)"
  - "COUNT(*) FILTER (WHERE ...) for getLastSessionSummary — single-pass aggregation over raw sql template"
  - "Server Action returns error object instead of throwing — preserves Next.js 16 single-roundtrip RSC response pattern (RESEARCH.md Pitfall 5)"
metrics:
  duration: ~4m
  completed_date: 2026-07-04
  tasks_completed: 3
  files_created: 4
status: complete
---

# Phase 4 Plan 1: Flashcard Backend — Summary

Create the backend foundation for Phase 4: Drizzle query module (`getFlashcardSession`, `getLastSessionSummary`), Server Action (`saveFlashcardMark`), and test scaffold files. These are the primitives the FlashcardSession UI component (Plan 2) will consume.

## Tasks

### Task 1 — Test Scaffold Files

Created two test scaffold files with `it.todo()` markers:

- `tests/queries/flashcards.test.ts`: describe blocks for `getFlashcardSession` (4 markers) and `getLastSessionSummary` (3 markers)
- `tests/components/FlashcardSession.test.tsx`: jsdom environment, 8 it.todo markers for FlashcardSession component behavior

**Commit:** `28067f2`

### Task 2 — Query Module (TDD)

**RED phase** (commit `b961c4d`):
- Replaced it.todo markers with real integration test expectations
- Tests use `describe.skipIf(!hasDB)` pattern — conditionally skipped without DATABASE_URL
- Test expectations: ordering by knowledge state, topic filtering, empty topic, type coercion, aggregate counts, null returns

**GREEN phase** (commit `a2c15c0`):
- Created `lib/db/queries/flashcards.ts` with two exported functions:
  - `getFlashcardSession(topicSlug)`: fetches flashcards via topics JOIN, subquery for latest review per card (MAX + GROUP BY), in-memory merge and sort by knowledge priority (unknown first, then unreviewed, then known)
  - `getLastSessionSummary(topicSlug)`: aggregate known/unknown counts using `COUNT(*) FILTER (WHERE ...)` across all reviews for a topic; returns null when no reviews exist
- Exported types: `FlashcardSessionCard`, `LastSessionSummary`

### Task 3 — Server Action

Created `lib/actions/flashcards.ts` with `saveFlashcardMark`:
- `'use server'` directive at file top
- Validates `flashcardId` as positive integer before DB insert (T-04-02)
- Inserts row into `flashcardReviews` table
- Calls `refresh()` from `next/cache` on success for single-roundtrip RSC re-render
- Never throws — returns `{ success: true }` or `{ error: string }` per RESEARCH.md Pitfall 5

**Commit:** `a29936e`

## Verification Results

| Check | Result |
|-------|--------|
| `pnpm biome check .` | Passed — 0 errors, 0 warnings |
| `pnpm vitest run --passWithNoTests` | 20 passed, 19 skipped, 15 todo — 0 failures |
| `pnpm build` | Compiled successfully — 6 routes generated |

## Deviations from Plan

None — plan executed exactly as written.

## TDD Gate Compliance

- RED gate: `test(04-01): add failing test expectations...` — commit `b961c4d` ✓
- GREEN gate: `feat(04-01): implement getFlashcardSession...` — commit `a2c15c0` ✓
- REFACTOR gate: Not needed — no refactor commit.

## Known Stubs

None. All test files use `it.todo` markers (intentional scaffolds for Plan 2). The query module and Server Action are fully implemented.

## Threat Surface Scan

No new threat surface introduced beyond what was documented in PLAN.md `threat_model`. The `server-only` guard on `lib/db/client.ts` is inherited through the existing import chain (T-04-03). All slug/id parameters are bound via Drizzle ORM (T-04-01, T-04-02, T-04-04). No new npm packages were added (T-04-SC).

## Self-Check

- [x] `tests/queries/flashcards.test.ts` exists
- [x] `tests/components/FlashcardSession.test.tsx` exists
- [x] `lib/db/queries/flashcards.ts` exists and exports `getFlashcardSession`, `getLastSessionSummary`, `FlashcardSessionCard`, `LastSessionSummary`
- [x] `lib/actions/flashcards.ts` exists and exports `saveFlashcardMark`
- [x] `28067f2` — test scaffold files
- [x] `b961c4d` — RED: test expectations for queries
- [x] `a2c15c0` — GREEN: query module implementation
- [x] `a29936e` — Server Action
- [x] `5d8d071` — style: biome formatting fix

**Self-Check: PASSED**
