---
phase: quick-260711-l8j
plan: 01
subsystem: ui
tags: [react, quiz, feedback, tailwind, accessibility]

# Dependency graph
requires: []
provides:
  - "QuestionCard reveals the correct answer (Go Green verdict + Check icon) whenever feedback is showing, not only when it happens to be the selected option"
affects: [quiz, mock-exam, mistake-review]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Per-option 'verdict' derivation (showsCorrectVerdict / showsIncorrectVerdict / isDimmed) computed once per option and reused across container, badge, text, and icon classes — replaces the prior isSelected-only branching"

key-files:
  created:
    - tests/components/QuestionCard.test.tsx
  modified:
    - components/quiz/QuestionCard.tsx

key-decisions:
  - "Correct-answer verdict now keys off option.isCorrect && showFeedback (not isSelected && showFeedback), so the fix is a pure state->class remapping with no prop/API changes"
  - "Reused existing emerald-*/red-* Tailwind utilities per plan constraint; deferred DESIGN.md token reconciliation is out of scope for this fix"

patterns-established:
  - "Verdict-flag-first rendering: derive named boolean flags for each visual state, then branch class construction on the flags rather than repeating condition chains per class group"

requirements-completed: []

coverage:
  - id: D1
    description: "After a wrong pick, the correct option is highlighted Go Green (border-emerald-600 + bg-emerald-50 + Check icon) even though it wasn't selected"
    verification:
      - kind: unit
        ref: "tests/components/QuestionCard.test.tsx#reveals the correct answer after a wrong pick"
        status: pass
    human_judgment: false
  - id: D2
    description: "A correct pick still shows exactly one emerald highlight (no double-highlight regression)"
    verification:
      - kind: unit
        ref: "tests/components/QuestionCard.test.tsx#does not double-highlight on a correct pick"
        status: pass
    human_judgment: false
  - id: D3
    description: "Before any selection, no option carries verdict styling (default selectable state unchanged)"
    verification:
      - kind: unit
        ref: "tests/components/QuestionCard.test.tsx#shows no verdict styling before a selection"
        status: pass
    human_judgment: false

duration: 15min
completed: 2026-07-11
status: complete
---

# Quick Task 260711-l8j: Reveal Correct Answer After Wrong Quiz Pick Summary

**QuestionCard now always lights up the correct option in Go Green + Check when feedback is showing, fixing the bug where a wrong pick never revealed the right answer**

## Performance

- **Duration:** 15 min
- **Started:** 2026-07-11T07:20:00Z (approx)
- **Completed:** 2026-07-11T07:22:52Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- Fixed the per-option verdict logic in `QuestionCard.tsx` so the correct option is always shown with emerald border/badge/text + Check icon while feedback is active, regardless of whether it was the learner's pick
- Added `tests/components/QuestionCard.test.tsx` with 3 cases locking in: (1) correct-answer reveal on a wrong pick, (2) no double-highlight on a correct pick, (3) no verdict styling before selection
- Updated the file's header "States" comment block to document the corrected behavior

## Task Commits

Each task was committed atomically (TDD RED -> GREEN -> formatting fix):

1. **Test (RED): failing test for correct-answer reveal** - `8e231c1` (test)
2. **Task 1 (GREEN): reveal correct option in feedback state** - `8853862` (feat)
3. **Task 2 (formatting): biome format fix on new test file** - `9b24c88` (test)

**Plan metadata:** committed separately by the orchestrator (docs commit)

_TDD gate sequence verified in git log: test(RED) -> feat(GREEN) -> test(refinement)._

## Files Created/Modified
- `components/quiz/QuestionCard.tsx` - Per-option verdict now derived from `option.isCorrect && showFeedback` (correct verdict) and `isSelected && !option.isCorrect && showFeedback` (incorrect verdict), applied consistently to container/badge/text classes and Check/X icon slots; header comment updated
- `tests/components/QuestionCard.test.tsx` - New jsdom component test with 3 cases covering the reveal behavior, no-regression on correct picks, and no-premature-feedback

## Decisions Made
- Introduced three named boolean flags per option (`showsCorrectVerdict`, `showsIncorrectVerdict`, `isDimmed`) instead of repeating `isSelected`/`option.isCorrect` condition chains three times (container, badge, text) — reduces duplication and makes the fix's intent explicit at the point of change
- Kept existing emerald-*/red-* Tailwind utility classes; did not introduce new color tokens (DESIGN.md token reconciliation explicitly deferred per plan)
- Did not touch `QuestionCardProps`, `onSelect`/`onClick` guard logic, `disabled` handling, or `QuizSession.tsx` — fix confined to the class/icon derivation as scoped

## Deviations from Plan

None - plan executed exactly as written. The only addition beyond the plan's literal task list was running `biome check --fix` on the new test file to satisfy formatting (line-wrapping of a multi-line `expect(...).not.toBeNull()` call), which is standard tooling application, not a logic change.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- No blockers. The fix is presentational-only and self-contained to `QuestionCard.tsx`.
- `make verify` (biome + vitest + next build) passes in full; the 7 pre-existing biome warnings (unused imports in `lib/db/queries/exam.ts`, `lib/db/queries/progress.ts`, and the `noImgElement` warning in this same file) are unrelated to this change and were left untouched per the scope-boundary rule.

## Self-Check: PASSED
- FOUND: components/quiz/QuestionCard.tsx
- FOUND: tests/components/QuestionCard.test.tsx
- FOUND commit 8e231c1 in git log
- FOUND commit 8853862 in git log
- FOUND commit 9b24c88 in git log

---
*Phase: quick-260711-l8j*
*Completed: 2026-07-11*
