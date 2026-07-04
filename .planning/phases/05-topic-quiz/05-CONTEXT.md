# Phase 5: Topic Quiz - Context

**Gathered:** 2026-07-04
**Status:** Ready for planning

## Phase Boundary

Per-topic multiple-choice quiz: answer 10 randomly-selected questions one at a time, see immediate correct/incorrect feedback, get a score at the end. Replaces the Phase-3 ComingSoon at `/topics/{slug}/quiz`. Mistake review (QUIZ-04) is Phase 6.

**In scope (QUIZ-01..03):** quiz page, question selection, answer interaction, scoring, attempt persistence.
**Out of scope:** Mistake review (Phase 6), mock exam (Phase 7), progress tracking (Phase 9).

## Implementation Decisions

### Quiz UX (discussed)
- **D-01:** One question at a time — single question per screen. Select an option, see immediate feedback, then tap "Next" to advance.
- **D-02:** Immediate answer feedback — selecting an option shows green check (correct) or red X (incorrect) on the selected option. After brief display, "Next" button appears.

### Quiz Length & Selection (Claude's Discretion)
- **D-03:** 10 questions per quiz. Randomly selected from the topic's available question pool. Topics with fewer than 10 questions show all available.
- **D-04:** Questions shuffled per session. Same order for a given session (resumable).

### Scoring (Claude's Discretion)
- **D-05:** Raw score after the last question: "You got X out of 10 correct." No pass/fail threshold. "Try Again" button to restart.
- Quiz attempts are persisted to `examAttempts`/`examAttemptAnswers` (the schema already exists — Phase 1).

### Claude's Discretion
- Question selection query (random 10 from topicSlug pool).
- QuizSession client component state management (currentIndex, selectedAnswer, isCorrect, score).
- Score persistence via Server Action.
- Follow Phase 4's server/client component split pattern: server `page.tsx` fetches questions → passes to `'use client'` QuizSession.

## Canonical References

- `.planning/REQUIREMENTS.md` — QUIZ-01..03
- `lib/db/schema.ts` — questions, questionOptions, examAttempts, examAttemptAnswers tables
- `content/seed/questions-test1..10.json` — 500 questions across 10 sets
- `app/topics/[slug]/quiz/page.tsx` — ComingSoon placeholder to replace
- `components/flashcards/FlashcardSession.tsx` — Phase 4 client-component pattern to follow
- `.planning/phases/03-topic-browsing/03-UI-SPEC.md` — design system carried forward
- `node_modules/next/dist/docs/` — Next.js 16 patterns (params=Promise)

## Existing Code Insights

- `examAttempts` + `examAttemptAnswers` tables exist from Phase 1 schema.
- 500 questions with 3 options each. Topics vary from 194 Q (basic-driving-techniques) to 1 Q (learner-driver-restrictions).
- Phase 4 established the server-client split + Server Action pattern — replicate for quiz.

---
*Phase: 5-Topic Quiz*
*Context gathered: 2026-07-04*
