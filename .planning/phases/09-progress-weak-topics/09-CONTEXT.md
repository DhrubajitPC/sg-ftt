# Phase 9: Progress & Weak Topics - Context
**Gathered:** 2026-07-05 | **Status:** Ready for planning
## Phase Boundary
Surface quiz/exam attempt history and weakest topics (PROG-01, PROG-02). Final phase — ties together all prior work.
**In scope:** `/progress` page, per-topic quiz accuracy, weak-topic ranking, attempt history summary.
**Out of scope:** Auth/accounts (not in V1 — single shared access)

## Decisions
- **D-01:** Weak topics computed by quiz accuracy per topic (correct/total from examAttemptAnswers). Lowest accuracy = weakest.
- **D-02:** Dedicated `/progress` page with overall stats + per-topic breakdown sorted by weakness.
- **D-03:** PROG-01 is already satisfied — quiz + exam attempts persist via Phase 5/7 Server Actions. This phase adds the query/surface for already-stored data.

## Claude's Discretion
- Query: aggregate examAttemptAnswers grouped by topic, compute correct/total per topic.
- Page: `/progress` — server component, await query, render stats + topic list.
- Link from home page or nav.
- Consider flashcardReviews for a combined view (stretch, not required for V1).
