---
phase: 05-topic-quiz
verified: 2026-07-04T22:55:00Z
status: gaps_found
score: 13/17 must-haves verified
behavior_unverified: 1
overrides_applied: 0
gaps:
  - truth: "Quiz scoring logic lives in lib/ (out of route components) and is unit-testable (ROADMAP SC 4)"
    status: failed
    reason: "Scoring logic is inline in components/quiz/QuizSession.tsx — setScore((s) => s + 1) inside the select() handler. No scoring function exists in lib/ and the logic is not independently unit-testable."
    missing:
      - "A lib/quiz/scoring.ts or similar module containing a calculateScore() or similar function"
      - "Unit tests for that scoring function outside of component tests"
  - truth: "A completed quiz attempt can be persisted to examAttempts with per-question answers in examAttemptAnswers"
    status: failed
    reason: "saveQuizAttempt Server Action exists and works, but QuizSession always passes answers: [] — per-question answer data is never accumulated or passed, so examAttemptAnswers will always be empty for saves from this QuizSession."
    artifacts:
      - path: components/quiz/QuizSession.tsx
        issue: "Calls saveQuizAttempt with answers: [] (line 52)"
    missing:
      - "Accumulate answers array in QuizSession as user answers each question"
      - "Pass accumulated answers to saveQuizAttempt instead of empty array"
  - truth: "If the Server Action fails at quiz end, an inline error message is shown and the user can retry"
    status: failed
    reason: "No error handling exists for saveQuizAttempt failures. The call is fire-and-forget inside startTransition — any error is silently swallowed. The phase immediately transitions to 'complete' before save finishes."
    artifacts:
      - path: components/quiz/QuizSession.tsx
        issue: "next() transitions to phase 'complete' before save completes (lines 44-56), and no try-catch or error state tracks save failures"
    missing:
      - "Save error state variable (e.g., saveError)"
      - "Inline error display below the button on failure"
      - "Retry mechanism — stay in 'feedback' until save succeeds"
  - truth: "Artifact tests/components/QuizSession.test.tsx must exist with component tests"
    status: failed
    reason: "File does not exist. Plan 05-02 Task 3 Part B specified creating tests/components/QuizSession.test.tsx with 8 test cases, but no file was created."
    missing:
      - "tests/components/QuizSession.test.tsx with tests covering selection, feedback, Next advance, ScoreSummary, Try Again, save error, empty state"
behavior_unverified_items:
  - truth: "The quiz attempt is saved to the database at quiz end via the saveQuizAttempt Server Action"
    test: "Start a quiz, answer all questions, reach ScoreSummary, and verify an examAttempt row exists in the database with matching score/totalQuestions"
    expected: "examAttempts table has a row with correct score, totalQuestions, type='quiz', and the associated topic ID"
    why_human: "Requires a running Postgres instance with DATABASE_URL configured. The code calls saveQuizAttempt but we cannot verify DB persistence without the database running."
---

# Phase 5: Topic Quiz Verification Report

**Phase Goal:** A learner can start and complete a short multiple-choice quiz for a single topic and see their score at the end.
**Verified:** 2026-07-04T22:55:00Z
**Status:** gaps_found
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Learner can start a short multiple-choice quiz for a single topic from that topic's page (SC 1) | VERIFIED | Topic detail page (`app/topics/[slug]/page.tsx` line 69-73) renders "Take Quiz" button linking to `/topics/{slug}/quiz` |
| 2 | Learner can answer each quiz question and advance through the quiz (SC 2) | VERIFIED | QuizSession (`components/quiz/QuizSession.tsx`) manages answering/feedback/complete phases with Next button advancing through questions |
| 3 | Learner sees their score when the quiz ends (SC 3) | VERIFIED | ScoreSummary (`components/quiz/ScoreSummary.tsx`) renders "Quiz Complete", score body with emerald-green numerator, and "Try Again" button |
| 4 | Quiz scoring logic lives in `lib/` and is unit-testable (SC 4) | FAILED | Scoring is inline in QuizSession.tsx — `setScore((s) => s + 1)` inside the `select()` handler. No scoring function exists in `lib/`. |
| 5 | Questions are randomly selected, limited to 10 | VERIFIED | `getQuizQuestionsByTopicSlug` uses `ORDER BY sql\`RANDOM()\` LIMIT limit` (default 10) |
| 6 | Questions are shuffled; ordering random per session | VERIFIED | `ORDER BY RANDOM()` produces different ordering each call |
| 7 | Each question includes options with isCorrect flag | VERIFIED | `QuizOption` type includes `isCorrect: boolean`; returned in query result |
| 8 | Quiz attempt can be persisted with per-question answers | FAILED | `saveQuizAttempt` exists but QuizSession calls it with `answers: []` (line 52) — no per-question data is saved |
| 9 | Quiz page shows one question at a time | VERIFIED | QuizSession renders single `QuestionCard`; indexing via `idx` |
| 10 | User can select option and see green/red feedback | VERIFIED | QuestionCard renders `Check` (emerald) for correct, `X` (red) for incorrect |
| 11 | Unselected options are visually dimmed after selection | VERIFIED | `opacity-50 pointer-events-none` applied to unselected options after feedback |
| 12 | "Next" button appears after selection and advances | VERIFIED | Button renders in "feedback" phase; `next()` increments `idx` |
| 13 | Progress indicator shows "Question N of M" | VERIFIED | Rendered as "Question {idx + 1} of {questions.length}" above QuestionCard |
| 14 | ScoreSummary shows "Quiz Complete", "You got X out of M", "Try Again" | VERIFIED | ScoreSummary renders all three elements per spec |
| 15 | Quiz attempt is saved via saveQuizAttempt at quiz end | PRESENT_BEHAVIOR_UNVERIFIED | Code calls saveQuizAttempt but with `answers: []`. DB persistence is unverifiable without a running Postgres instance. |
| 16 | Empty state "No Questions Yet" is shown | VERIFIED | page.tsx renders "No Questions Yet" heading + body + "Back to Topic" link when `questions.length === 0` |
| 17 | If Server Action fails, inline error shown and user can retry | FAILED | No error handling — errors from saveQuizAttempt are silently swallowed inside startTransition |

**Score:** 13/17 truths verified (1 present, behavior-unverified — see behavior_unverified_items above)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `lib/db/queries/questions.ts` | `getQuizQuestionsByTopicSlug` with two-step random query | VERIFIED | Exists (124 lines), exports `QuizQuestion`, `QuizOption`, `getQuizQuestionsByTopicSlug`. Two-step query pattern, RANDOM() ordering, limit parameter. |
| `lib/actions/quiz.ts` | `saveQuizAttempt` Server Action | VERIFIED | Exists (137 lines), `"use server"` directive, exports `SaveQuizAttemptInput`, `SaveQuizAttemptResult`, `saveQuizAttempt`. Never throws. | 
| `tests/queries/questions.test.ts` | Integration tests for query module | VERIFIED | Exists (93 lines), 8 test cases covering limit, edge cases, isCorrect validation, unique IDs, randomness. Skipped without DATABASE_URL. |
| `components/quiz/QuestionCard.tsx` | Option selection + feedback display | VERIFIED | Exists (130 lines), renders stem, option buttons with letter badges, Check/X icons, state-driven Tailwind classes. |
| `components/quiz/ScoreSummary.tsx` | End-of-quiz results display | VERIFIED | Exists (49 lines), renders CheckCircle2 icon, "Quiz Complete" heading, score body, "Try Again" button. |
| `components/quiz/QuizSession.tsx` | Interactive quiz loop manager | PARTIAL | Exists (102 lines), manages answering/feedback/complete phases. **Issues:** (1) passes `answers: []` to saveQuizAttempt, (2) no save error handling, (3) `useCallback` unused import, (4) `feedback` unused variable. |
| `app/topics/[slug]/quiz/page.tsx` | Quiz page server component | PARTIAL | Exists (50 lines), renders QuizSession or empty state. **Issues:** breadcrumb uses `{slug}` instead of topic name (did not fetch topic data). |
| `tests/components/QuizSession.test.tsx` | Component tests | MISSING | **File does not exist.** Plan specified 8 test cases covering selection, feedback, advance, ScoreSummary, Try Again, save error, empty state. |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| QuizSession | saveQuizAttempt | import + call inside startTransition | WIRED | `import { saveQuizAttempt } from "@/lib/actions/quiz"` (line 6); called at line 48. However, called with `answers: []`. |
| page.tsx | QuizSession | import + JSX render | WIRED | `import { QuizSession } from "@/components/quiz/QuizSession"`; rendered with `questions` and `topicSlug`. |
| page.tsx | getQuizQuestionsByTopicSlug | import + call | WIRED | `import { getQuizQuestionsByTopicSlug } from "@/lib/db/queries/questions"`; called with `slug`. |
| QuizSession | QuestionCard | import + JSX render | WIRED | Rendered with stem, options, selectedOptionId, onSelect, disabled props. |
| QuizSession | ScoreSummary | import + JSX render | WIRED | Rendered in "complete" phase with score, total, onTryAgain. |
| Topic detail page | quiz page | Link component | WIRED | "Take Quiz" button renders `<Link href={\`/topics/${topic.slug}/quiz\`} />`. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| getQuizQuestionsByTopicSlug | question rows | DB query via Drizzle | Two-step query: RANDOM() ID selection + full fetch with options | FLOWING |
| saveQuizAttempt | attempt ID | DB insert via Drizzle | INSERT + batch INSERT + returning ID | FLOWING (but receives empty answers array) |
| QuizSession | questions | From parent page.tsx → getQuizQuestionsByTopicSlug | Real DB data passed through | FLOWING |
| QuizSession | answers to save | Accumulated in component state | Empty — `answers: []` hardcoded | DISCONNECTED |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| TypeScript compilation | `pnpm build` | Build succeeds. Quiz page compiled. | PASS |
| Biome lint/format | `pnpm biome check .` | 2 warnings (unused import, unused variable) | PASS (with warnings) |
| Test suite (no DB) | `pnpm vitest run` | 4 passed, 7 skipped, 0 failed | PASS |
| Questions query test | `pnpm vitest run tests/queries/questions.test.ts` | 1 file skipped (no DATABASE_URL) | SKIP (no DB) |
| QuizSession component test | `pnpm vitest run tests/components/QuizSession.test.tsx` | File does not exist | FAIL (missing) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| QUIZ-01 | 05-01, 05-02 | User can start a short multiple-choice quiz for a single topic | SATISFIED | "Take Quiz" button on topic detail page links to `/topics/[slug]/quiz`. Quiz page renders interactive QuizSession. |
| QUIZ-02 | 05-01, 05-02 | User can answer each quiz question and advance through the quiz | SATISFIED | QuestionCard renders options with click handler; QuizSession advances on "Next" click through all questions. |
| QUIZ-03 | 05-01, 05-02 | User sees their score when the quiz ends | SATISFIED | ScoreSummary renders "Quiz Complete", score, and "Try Again" after all questions answered. |

**Note:** While QUIZ-02 user flow works, per-question answer data is not persisted (empty `answers: []`). The user flow is functional.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `components/quiz/QuizSession.tsx` | 4 | Unused import `useCallback` | Warning | Cleanup issue; does not affect functionality |
| `components/quiz/QuizSession.tsx` | 23-25 | Unused state variable `feedback` | Warning | Dead code; `setFeedback` is called but `feedback` is never read |
| `components/quiz/QuizSession.tsx` | 52 | Hardcoded `answers: []` passed to saveQuizAttempt | Gap | No per-question answer data persisted; Phase 6 (mistake review) cannot function without this data |
| `components/quiz/QuizSession.tsx` | 44-55 | Fire-and-forget save inside startTransition with no error handling | Gap | Save failures are silently swallowed; user never sees errors |

### Gaps Summary

**4 gaps found, blocking full goal achievement:**

1. **SC 4: Scoring not in lib/ (BLOCKER for SC 4).** The ROADMAP explicitly requires "Quiz scoring logic lives in `lib/` and is unit-testable." The current scoring is inline in the client component (`setScore((s) => s + 1)` in QuizSession.tsx). Extract to a `lib/quiz/scoring.ts` module with a unit-testable function.

2. **Per-question answers not saved (BLOCKER for full attempt persistence).** `saveQuizAttempt` is called with `answers: []`, so `examAttemptAnswers` will always be empty. The QuizSession needs to accumulate an `answers` array as the user answers each question and pass it to `saveQuizAttempt`. This is also a prerequisite for Phase 6 (mistake review).

3. **No save error handling (BLOCKER for truth 17).** The Plan explicitly requires: "If the Server Action fails at quiz end, an inline error message is shown and the user can retry." The current implementation has no error handling — save is fire-and-forget. Need to: track save error state, stay in "feedback" phase until save succeeds, show inline error, allow retry.

4. **No QuizSession test file (BLOCKER for PLAN artifact).** `tests/components/QuizSession.test.tsx` does not exist despite being explicitly specified in Plan 05-02 Task 3 Part B. The file needs to be created with tests covering option selection, correct/incorrect feedback, Next advance, ScoreSummary, Try Again, save error handling, and empty state.

**Root cause observation:** Gaps 1-3 stem from the same pattern — the QuizSession component was implemented as a simplified version of the spec. Core user-facing flow works (see questions, select options, see score) but backend integration (answer tracking, error handling, testability) was skipped.

---

_Verified: 2026-07-04T22:55:00Z_
_Verifier: Claude (gsd-verifier)_
