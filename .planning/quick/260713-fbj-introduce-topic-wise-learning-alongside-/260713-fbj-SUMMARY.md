---
phase: quick-260713-fbj
plan: 01
subsystem: ui
tags: [nextjs, react, drizzle, topic-learning, read-only-study-view]

requires:
  - phase: 03-topic-browsing
    provides: getTopicBySlug, Breadcrumbs, Button render-prop pattern
  - phase: 04-flashcards
    provides: flashcards schema, existing StudyNotes-adjacent flashcard UI conventions
  - phase: 05-topic-quiz
    provides: questions/questionOptions schema, QuizOption/QuizQuestion types, QuestionCard verdict styling
provides:
  - Read-only /topics/[slug]/learn study route combining flashcard notes + full question reference
  - lib/db/queries/learn.ts (getTopicQuestionReference, getTopicFlashcardNotes)
  - components/learn/{AnswerReference,StudyNotes,LearnNav}.tsx
  - "Study notes" CTA on the topic detail page
affects: [topic-detail-page, future-mock-exam-review-styling]

tech-stack:
  added: []
  patterns:
    - "Deterministic (non-random, unlimited) domain query variant alongside an existing randomized/limited one — same row-shape and type reuse (QuizOption/QuizQuestion), different ordering/selection logic in a separate function"
    - "Static/server-component sibling to an interactive 'use client' component that shares the same visual verdict language (AnswerReference mirrors QuestionCard's revealed-correct styling without needing client state)"

key-files:
  created:
    - lib/db/queries/learn.ts
    - tests/queries/learn.test.ts
    - components/learn/AnswerReference.tsx
    - components/learn/StudyNotes.tsx
    - components/learn/LearnNav.tsx
    - tests/components/AnswerReference.test.tsx
    - app/topics/[slug]/learn/page.tsx
  modified:
    - app/topics/[slug]/page.tsx

key-decisions:
  - "Reused QuizOption/QuizQuestion types from lib/db/queries/questions.ts for getTopicQuestionReference rather than redefining, keeping the AnswerReference component's prop contract identical to the quiz path."
  - "Defined a small local FlashcardNote type in lib/db/queries/learn.ts instead of reusing FlashcardSessionCard — the learn view has no lastKnown/lastReviewedAt review-state concept."
  - "AnswerReference is a server component (no 'use client') since the correct answer is always visible and no interaction/hook is needed."
  - "Dropped role='group' + aria-label on the static option row after Biome's useSemanticElements lint flagged it; relied on already-visible text content (letter badge + option text + 'Correct' label) for accessibility instead of ARIA overlay."
  - "Used 'the-driving-test' as the questions-only test/reference topic (15 seeded questions, 0 flashcards) instead of 'light-goods-vehicles' (0 questions in current seed data, unusable for the full-list assertion)."

patterns-established:
  - "Read-only reference variant of an interactive quiz component: same verdict tokens (emerald-600/emerald-50/Check icon), but no red/dimmed states since there is no learner 'pick' to grade."

requirements-completed: []

coverage:
  - id: D1
    description: "getTopicQuestionReference returns the full, deterministically id-ordered question bank with options (no RANDOM(), no limit)"
    verification:
      - kind: integration
        ref: "tests/queries/learn.test.ts#getTopicQuestionReference"
        status: pass
    human_judgment: false
  - id: D2
    description: "getTopicFlashcardNotes returns full flashcard notes for a topic, [] for questions-only topics"
    verification:
      - kind: integration
        ref: "tests/queries/learn.test.ts#getTopicFlashcardNotes"
        status: pass
    human_judgment: false
  - id: D3
    description: "AnswerReference marks the correct option with the Go Green verdict (emerald tint + Check icon), leaves other options neutral (no red, no dimming)"
    verification:
      - kind: unit
        ref: "tests/components/AnswerReference.test.tsx#marks the correct option with the Go Green verdict (icon + tint)"
        status: pass
      - kind: unit
        ref: "tests/components/AnswerReference.test.tsx#leaves non-correct options neutral — not red, not dimmed"
        status: pass
    human_judgment: false
  - id: D4
    description: "/topics/[slug]/learn renders notes then questions with resolvable #notes/#questions anchors, breadcrumbs, and correct empty-state for questions-only topics"
    verification:
      - kind: manual_procedural
        ref: "curl smoke test against /topics/basic-driving-techniques/learn (200, Notes·34, Questions·194, 194 emerald verdicts, 0 red) and /topics/the-driving-test/learn (200, empty-state copy rendered)"
        status: pass
    human_judgment: true
    rationale: "Verified programmatically via curl + grep during this session, but visual/UX quality of the rendered page (spacing, readability, calm register) has not been eyeballed in a browser by a human."
  - id: D5
    description: "Study notes CTA always renders on the topic detail page, linking to /topics/[slug]/learn"
    verification:
      - kind: automated_ui
        ref: "pnpm build (route /topics/[slug]/learn compiles and type-checks) + curl smoke test confirming CTA href present on /topics/basic-driving-techniques"
        status: pass
    human_judgment: false

duration: 35min
completed: 2026-07-13
status: complete
---

# Quick Task 260713-fbj: Topic-wise learning alongside flashcards Summary

**Read-only `/topics/[slug]/learn` study view combining flashcard notes and the full question bank as a Go-Green-verdict Q&A reference, reached via a new "Study notes" CTA on every topic page.**

## Performance

- **Duration:** ~35 min
- **Tasks:** 3
- **Files modified:** 8 (7 created, 1 modified)

## Accomplishments
- New domain module `lib/db/queries/learn.ts` with two deterministic, full-list queries (`getTopicQuestionReference`, `getTopicFlashcardNotes`) that reuse existing types where possible and stay separate from the randomized quiz / spaced-review flashcard queries.
- Three new presentational components (`AnswerReference`, `StudyNotes`, `LearnNav`) plus a server-component route at `/topics/[slug]/learn` that renders a single scrolling study view: notes first (or a calm empty state), then every question with its correct answer marked via the Go Green verdict (emerald tint + Check icon + text).
- "Study notes" CTA added to the topic detail page action row, always rendered regardless of flashcard count, using the project's existing `Button` + `render={<Link/>}` + `nativeButton={false}` polymorphic pattern.
- Verified end-to-end against the local seeded Postgres DB: `basic-driving-techniques` (34 notes, 194 questions, 194 emerald verdicts, 0 red) and `the-driving-test` (questions-only, correct empty-state copy).

## Task Commits

Each task was committed atomically:

1. **Task 1: Add learn-content domain queries + DB-guarded integration test** - `e20e738` (feat)
2. **Task 2: Build learn-page presentational components + the /topics/[slug]/learn server route** - `2b3dba8` (feat)
3. **Task 3: Add the "Study notes" CTA to the topic detail page** - `8161496` (feat)

## Files Created/Modified
- `lib/db/queries/learn.ts` - getTopicQuestionReference (full, id-ordered question bank) and getTopicFlashcardNotes (full flashcard notes, [] for questions-only topics)
- `tests/queries/learn.test.ts` - DB-guarded integration tests covering full-list, deterministic ordering, one-correct-per-question, and empty-topic behavior
- `components/learn/AnswerReference.tsx` - static server-component Q&A item; correct option gets emerald verdict + Check icon + "Correct" label, others stay neutral
- `components/learn/StudyNotes.tsx` - renders flashcard notes as calm cards; empty state points learners to the question reference below
- `components/learn/LearnNav.tsx` - lightweight in-page nav linking to #notes/#questions with counts, standard link styling (not a primary button)
- `tests/components/AnswerReference.test.tsx` - jsdom tests for the Go Green verdict, neutral non-correct styling, stem rendering, and conditional image rendering
- `app/topics/[slug]/learn/page.tsx` - server component fetching topic + notes + questions in parallel via Promise.all, notFound() on missing topic, breadcrumbs, #notes/#questions sections
- `app/topics/[slug]/page.tsx` - added the "Study notes" outline CTA between Flashcards and Quiz

## Decisions Made
- Reused `QuizOption`/`QuizQuestion` from `lib/db/queries/questions.ts` for the question reference query so `AnswerReference`'s prop contract matches `QuestionCard`'s exactly.
- Kept flashcard notes on a separate, smaller `FlashcardNote` type (`{ id, front, back }`) rather than reusing `FlashcardSessionCard`, since the learn view has no review/knowledge-state concept.
- `AnswerReference` is a server component — no `"use client"` — since the correct answer is always shown and no hooks are needed.
- Substituted `the-driving-test` for the plan's suggested `light-goods-vehicles` as the questions-only test topic, because `light-goods-vehicles` has 0 questions in the current seed data (would have made the "returns [] for questions-only topic" assertion meaningless); confirmed against `content/seed/questions-test*.json` topicSlug counts before choosing.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed invalid `aria-label`/`role="group"` on a plain `<div>` option row**
- **Found during:** Task 2 (Biome check on AnswerReference.tsx)
- **Issue:** Biome's `lint/a11y/useAriaPropsSupportedByRole` flagged `aria-label` on a bare `<div>`; adding `role="group"` to fix that then tripped `lint/style/useSemanticElements` (recommending `<fieldset>`), which would have changed the row's rendering semantics inside a flex layout.
- **Fix:** Removed the ARIA overlay entirely. The letter badge, option text, and "Correct" label are already visible text content, so the row is fully accessible without ARIA. Updated the component test to query by visible text instead of `getByLabelText`.
- **Files modified:** `components/learn/AnswerReference.tsx`, `tests/components/AnswerReference.test.tsx`
- **Verification:** `pnpm biome check .` clean (only the pre-existing, QuestionCard-consistent `<img>` performance warning remains); all 5 AnswerReference tests pass.
- **Committed in:** `2b3dba8` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 bug/lint-correctness fix)
**Impact on plan:** No scope creep — the fix kept the component's accessibility intact via visible text rather than removing it.

## Issues Encountered
- `light-goods-vehicles` (the plan's suggested questions-only slug) has 0 questions in the current seed data — confirmed via `content/seed/questions-test*.json` topicSlug counts and swapped to `the-driving-test` (15 questions, 0 flashcards) for both the integration test and manual smoke check.
- `make verify` currently fails on two pre-existing, out-of-scope issues unrelated to this plan's files:
  - `tests/queries/flashcards.test.ts` — `getLastSessionSummary` test expects `reviewedAt` to be a `Date` instance but Postgres returns a raw timestamp string in this environment (file last touched in phase 04-01, not modified by this plan).
  - `tests/db/seed.test.ts` — the idempotent-reseed test times out at the default 5s Vitest timeout when re-running the full seed against the local Postgres container (file last touched in phase 02, not modified by this plan; passes when re-run with a longer `--testTimeout`).
  Excluding those two known-flaky/pre-existing files, the full suite passes (66 passed, 7 todo, 2 skipped) alongside a clean `pnpm biome check .` and successful `pnpm build`. Per the plan's scope boundary rule, these were logged rather than fixed since they are unrelated to `lib/db/queries/learn.ts` or any file this plan touches.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- The learn route, its queries, and its CTA are complete and independently verified (tests + build + manual smoke against real seeded data).
- The two pre-existing `make verify` failures (flashcards summary date-type mismatch, seed idempotency timeout) are unrelated to this task and should be triaged separately — they will continue to block a clean `make verify` run until addressed in their own fix.

---
*Phase: quick-260713-fbj*
*Completed: 2026-07-13*

## Self-Check: PASSED

All 8 created/modified files verified present on disk; all 3 task commit hashes (e20e738, 2b3dba8, 8161496) verified present in git log.
