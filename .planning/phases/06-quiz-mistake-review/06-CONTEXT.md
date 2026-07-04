# Phase 6: Quiz Mistake Review - Context

**Gathered:** 2026-07-04 | **Status:** Ready for planning

## Phase Boundary
Review wrong quiz answers with correct answers shown (QUIZ-04). Extends Phase 5: after the quiz score, a "Review Mistakes" link navigates to a page showing all wrong answers — question stem, the user's selected answer (marked incorrect), and the correct answer.

**In scope:** "Review Mistakes" link on ScoreSummary, mistake review page, DB query for attempt answers.
**Out of scope:** Exam mistake review (Phase 8), progress tracking (Phase 9).

## Implementation Decisions

### Mistake UX (discussed)
- **D-01:** After the quiz score, show a "Review Mistakes" link. Opens a separate page (`/topics/[slug]/quiz/[attemptId]/review`) showing ALL wrong answers at once — one-page list with question stem, selected answer (marked wrong), correct answer (highlighted green).
- **D-02:** If all answers correct, show "Perfect score! All answers correct." instead of a review link.

### Claude's Discretion
- DB query: fetch examAttemptAnswers for the attempt, join with questions + questionOptions to show the selected and correct options.
- ScoreSummary modification: add "Review Mistakes" button conditionally.
- Follow Phase 5/4 UI patterns (zinc+blue+emerald+red, shadcn).
- Server component page.tsx fetches attempt data → renders inline (no client state needed).

## Canonical References
- `.planning/REQUIREMENTS.md` — QUIZ-04
- `lib/db/schema.ts` — examAttempts, examAttemptAnswers, questions, questionOptions
- `lib/actions/quiz.ts` — saveQuizAttempt returns `{success: true, attemptId: number}`
- `components/quiz/ScoreSummary.tsx` — add "Review Mistakes" link
- `components/quiz/QuizSession.tsx` — score state to pass attemptId

---
*Phase: 6-Quiz Mistake Review* *Context gathered: 2026-07-04*
