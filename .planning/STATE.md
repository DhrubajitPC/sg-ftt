---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
current_phase: 9
status: executing
last_updated: "2026-07-13T03:24:44.784Z"
last_activity: 2026-07-13
last_activity_desc: "Completed quick task 260713-0i9: Allow taking all questions of a topic in a full-length quiz via ?length=full"
progress:
  total_phases: 9
  completed_phases: 7
  total_plans: 28
  completed_plans: 28
  percent: 78
current_phase_name: Progress & Weak Topics
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-02)

**Core value:** Topic-wise learning and quizzes — pick a topic, study its flashcards, and immediately test yourself, quickly seeing what you know and where you're weak.
**Current focus:** Phase 5 — topic-quiz

## Current Position

Phase: 9
Plan: Not started
Status: Ready to execute
Last activity: 2026-07-13 - Completed quick task 260713-j72: Topic detail page made mobile friendly (responsive CTA stack)

Progress: [████████░░] 84%

## Performance Metrics

**Velocity:**

- Total plans completed: 19 (Phase 1: 4, Phase 2: 15)
- Average duration: Varies by plan complexity

**Recent Trend:**

- Phase 2: 15 plans completed across W1-W3 (02-01 through 02-15)

*Updated after each plan completion*
| Phase | Plans | Notes |
|-------|-------|-------|
| Phase 01-persistence-foundation | 4 plans | Seed pipeline, schema, migration, content |
| Phase 02-content-bank-authoring | 15 plans | Topic taxonomy, 10 question sets, 2 flashcard sets, aggregate QA |
| Phase 3 P01 | 68s | - tasks | - files |
| Phase 03 P02 | 900 | 3 tasks | 6 files |
| Phase 03-topic-browsing P03 | ~6m | 3 tasks | 6 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Core value = topic-wise learning + quizzes (not the mock exam); sequence topic flows before the mock exam.
- Author the question bank offline from the FTT PDF + ~200 past-question images (no runtime AI generation); source assets live in `content/raw/`.
- Persistence = Postgres via Prisma or Drizzle (ORM choice open, to be made in Phase 1); single source of truth.
- No auth in V1 — single shared access.
- [Phase 01-persistence-foundation]: Schema test guarded by DATABASE_URL in Wave 0 because lib/db/schema does not exist until Wave 1 — prevents vitest collection failures — Without this guard vitest exits non-zero even with --passWithNoTests when a file-level import fails at collection time
- [Phase 01-persistence-foundation]: biome.json uses !drizzle not !drizzle/** per Biome 2.2.0 semantics — Biome 2.2.0 lint rule useBiomeIgnoreFolder flags the /** suffix as deprecated
- [Phase 01-persistence-foundation]: tsconfig.json @/* alias corrected to ./* (repo root) so Vitest alias and test imports are consistent — Original src/ directory was removed; alias pointed at deleted location
- [Phase ?]: Lazy Proxy pattern for DB client — DATABASE_URL not read at module load; pnpm build passes with no DB
- [Phase ?]: drizzle.config.ts uses empty string fallback (process.env.DATABASE_URL ?? '') to satisfy Biome noNonNullAssertion
- [Phase ?]: schema.test.ts DATABASE_URL guard removed in Wave 1 — schema is pure TS; 8 unit tests run unconditionally
- [Phase ?]: Used existing local Postgres (postgres_db container) instead of compose Postgres — port 5432 was already allocated; created sgftt user+database in existing container with identical result
- [Phase ?]: Added tests/__mocks__/server-only.ts + vitest.config.ts alias — server-only unconditionally throws in Vitest Node context; no-op mock allows integration test imports while production guard remains intact
- [Phase ?]: Required for onConflictDoUpdate target; generated migration 0001_lean_synch.sql
- [Phase ?]: Real FTT Test 1 images use 3-option format; authored from actual content per D-03
- [Phase 02-02]: FTT topic taxonomy extracted from handbook PDF — 9 topics in TOC order; no standalone "safe-driving" topic (handbook has no such chapter); Phase 1 questions using that slug need remapping in a future plan
- [Phase 02-03]: 50 FTT Test 1 questions extracted via OCR into questions-test1.json; Phase 1 questions re-homed from safe-driving to real topicSlugs; Phase 1 flashcards also re-homed to driving-in-traffic/vehicle-controls
- [Phase 02-03]: Used tesseract OCR for image transcription (Read tool could not render JPGs); minor digit artifacts corrected manually
- [Phase ?]: Authored 132 flashcards for 5 largest FTT topics from handbook PDF
- [Phase 02-15]: Legacy Phase 1 seed.json removed (ad-hoc safe-driving topic) to prevent duplicate content on seed load
- [Phase 02-15]: All seed JSON files now include top-level topics/flashcards/questions arrays for compatibility with seed runner's array-spreading logic
- [Phase 02-15]: Biome formatting applied to all 12 seed JSON files for consistent 2-space indentation
- [Phase 02-15]: Phase 2 complete — 500 questions (10 test sets × 50), 132 flashcards, 9 topics, 1500 question_options loaded and verified idempotent
- [Phase ?]: Home page uses shadcn Button with Base UI render prop for the Browse Topics CTA link
- [Phase ?]: TopicCard wraps entire card in a Next.js Link for full-card clickability
- [Phase ?]: SkeletonCard uses static SKELETON_KEYS array for stable map keys to satisfy Biome noArrayIndexKey lint
- [Phase 03-03]: Used Button render prop (not asChild) for polymorphic link wrapping (shadcn v4 @base-ui/react)
- [Phase ?]: Use two-query approach for getFlashcardSession ordering — simpler to read, safe given small per-topic card counts (<50)
- [Phase ?]: COUNT(*) FILTER (WHERE ...) for getLastSessionSummary — single-pass aggregation over raw sql template
- [Phase ?]: Server Action returns error object instead of throwing — preserves Next.js 16 single-roundtrip RSC response pattern (RESEARCH.md Pitfall 5)
- [Phase ?]: Used the-driving-test as the questions-only reference topic instead of light-goods-vehicles (0 questions in current seed data)
- [Phase ?]: AnswerReference is a server component reusing QuizOption/QuizQuestion types; accessibility relies on visible text content instead of an ARIA overlay on static option rows

### Pending Todos

None yet.

### Blockers/Concerns

- Next.js 16.2.10 diverges from common knowledge (HIGH): read `node_modules/next/dist/docs/` before writing framework code (per AGENTS.md). Per-phase implementation concern.
- No test framework yet (HIGH for the `make verify` gate): introduce a runner + Playwright and wire `test` into `scripts/verify.sh` as flows land — do not bypass the gate.
- Keep domain logic (scoring, question-set generation, weak-topic aggregation) in `lib/`, out of `app/*/page.tsx` (ARCHITECTURE.md anti-pattern).
- [Phase 03-01]: Use shadcn v4 base-nova preset with manual zinc CSS variable conversion — v4 uses preset-based init, not --style/--base-color flags
- [Phase 03-01]: Use countDistinct() from drizzle-orm/sql/functions/aggregate instead of raw sql template for type-safe COUNT(DISTINCT)
- [Phase 03-01]: Keep vitest environment: "node" as default; per-file // @vitest-environment jsdom pragma for browser-component tests
- [Phase 03-01]: tw-animate-css verified as legitimate package (wombosvideo maintainer, GitHub repo, npm registry)

### Quick Tasks Completed

| # | Description | Date | Commit | Status | Directory |
|---|-------------|------|--------|--------|-----------|
| 260711-l8j | In the quiz UI, when the user selects an incorrect answer, also highlight the correct answer so they can see what the right choice was | 2026-07-11 | 9b24c88 | | [260711-l8j-in-the-quiz-ui-when-the-user-selects-an-](./quick/260711-l8j-in-the-quiz-ui-when-the-user-selects-an-/) |
| 260713-0i9 | Allow taking all questions of a topic in a full-length quiz via ?length=full | 2026-07-13 | d1327b8 | | [260713-0i9-allow-taking-all-questions-of-a-topic-in](./quick/260713-0i9-allow-taking-all-questions-of-a-topic-in/) |
| 260713-fbj | Topic-wise learning study view at /topics/[slug]/learn — flashcard notes + full question reference | 2026-07-13 | 8161496 | | [260713-fbj-introduce-topic-wise-learning-alongside-](./quick/260713-fbj-introduce-topic-wise-learning-alongside-/) |
| 260713-fwe | Migrate to fully static client-side build for GitHub Pages — Dexie local user data, bundled content, output export + /sg-ftt basePath, Pages deploy workflow | 2026-07-13 | 92cd1f6 | Verified | [260713-fwe-migrate-to-fully-static-client-side-buil](./quick/260713-fwe-migrate-to-fully-static-client-side-buil/) |
| 260713-j72 | Make the topic detail page mobile friendly — responsive TopicActions CTA stack at small viewports | 2026-07-13 | 22174e8 | | [260713-j72-make-the-topic-detail-page-mobile-friend](./quick/260713-j72-make-the-topic-detail-page-mobile-friend/) |

## Deferred Items

Items acknowledged and carried forward from previous milestone close:

| Category | Item | Status | Deferred At |
|----------|------|--------|-------------|
| *(none)* | | | |

## Session Continuity

**Resume file:** .planning/phases/07-mock-exam/07-CONTEXT.md

Last session: 2026-07-13T03:23:57.676Z
Stopped at:
Phase 7 context gathered
None
