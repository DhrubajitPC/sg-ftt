# Phase 7: Mock Exam - Context

**Gathered:** 2026-07-05 | **Status:** Ready for planning

## Phase Boundary
Full-length mock theory exam: 50 random questions from the full 500-question bank, pass/fail scoring at 45/50. Reuses Phase 5's QuizSession/QuestionCard/ScoreSummary architecture with exam-specific config. Exam mistake review is Phase 8.

**In scope (EXAM-01..03):** `/exam` page, 50 random Q from full pool, pass/fail (45/50), attempt persistence.
**Out of scope:** Exam mistake review (Phase 8), progress tracking (Phase 9).

## Implementation Decisions

### Exam Config (discussed)
- **D-01:** 50 questions — matches the real Singapore FTT format. Pass threshold: 45/50 (90%).
- **D-02:** Questions randomly selected from the full 500-question pool (all topics). Pure random, not proportional.

### Claude's Discretion
- Route: `/exam` (single page, no topic context needed).
- Reuse QuizSession + QuestionCard + ScoreSummary from Phase 5. Add `poolSize` or `isExam` flag for 50 Q + pass/fail display.
- Exam attempt persistence: same `saveQuizAttempt` Server Action (use `exam` as type/topicSlug or extend the schema — or create a dedicated `saveExamAttempt`).
- Pass/fail UI: green "PASSED" banner (45/50+) or red/orange "FAILED" with score display.
- Home page / topic detail should link to the exam.

## Canonical References
- `REQUIREMENTS.md` — EX-01..03 (use EXAM IDs)
- Phase 5 quiz components: `components/quiz/*`, `lib/actions/quiz.ts`, `lib/db/queries/questions.ts`
- `lib/db/schema.ts` — examAttempts.examAttemptAnswers (schema already has `type` field for "quiz" vs "exam")

---
*Phase: 7-Mock Exam* *Context gathered: 2026-07-05*
