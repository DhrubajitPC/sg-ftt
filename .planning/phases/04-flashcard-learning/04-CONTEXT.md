# Phase 4: Flashcard Learning - Context

**Gathered:** 2026-07-04
**Status:** Ready for planning

## Phase Boundary

The core study loop: study a topic's flashcards one at a time, reveal the answer, mark known/not-known, with marks persisted and reflected on return. Replaces the Phase-3 ComingSoon placeholder at `/topics/{slug}/flashcards`.

**In scope (CARD-01..04):**
- `/topics/{slug}/flashcards` — flashcard study page: one card at a time, reveal back, two mark buttons, auto-advance
- Review persistence: each mark saved immediately to `flashcardReviews` table
- "Spaced by knowledge" ordering: unknown cards first, then un-reviewed, then known
- Session summary after all cards studied (X known, Y unknown)
- Return state: last session summary + "Study Again" button on re-visit

**Out of scope:**
- Quiz (Phase 5), mock exam (Phase 7), progress tracking (Phase 9)
- Spaced-repetition scheduling (v2 — SRS-01)
- Auth — single shared access; no per-user data

## Implementation Decisions

### Mark Known/Not-Known (discussed)
- **D-01:** Two clear buttons after revealing the back: "I Knew It" (positive/green) and "Didn't Know" (neutral). Choosing one auto-advances to the next card. Each mark saves immediately to `flashcardReviews`.

### Session Flow (discussed)
- **D-02:** Cards are ordered **"spaced by knowledge"** — cards previously marked "unknown" come first, then cards never reviewed, then cards previously marked "known". This maximizes learning efficiency by surfacing weak spots.
- **D-03:** After the last card, show a **session summary**: "You studied X cards — Y known, Z unknown." A "Study Again" button restarts the session.

### Return State (discussed)
- **D-04:** On return to a previously-studied topic, show the **last session summary** + a "Study Again" button. Cards reset each session (marks are recorded but ordering is recomputed from all past reviews).

### Card Interaction (Claude's Discretion)
- Card UX: front visible by default. User clicks/taps to reveal the back. After reveal, the two mark buttons appear. Responsive — works on mobile and desktop. Cartoon flip effect optional (nice but not required for V1).
- Empty state: if a topic has no flashcards, show a message ("No flashcards for this topic yet") with a back link.
- Navigation: breadcrumb (Home / Topics / [Topic Name] / Flashcards), consistent with Phase 3.

### Claude's Discretion
- Exact card component design (card dimensions, animation if any, button placement) — follow UI-SPEC from Phase 3 (zinc+blue, 8pt spacing, Geist, shadcn).
- `flashcardReviews` query design: `getFlashcardSession(topicSlug)` returning cards ordered by knowledge state.
- Whether to require `'use client'` for the card reveal interaction. Mark buttons + state (front/back revealed) likely needs client-side interactivity. The component shell can be a server component fetching data, with a client sub-component for the interactive card.

## Canonical References

- `.planning/REQUIREMENTS.md` — CARD-01..04
- `lib/db/schema.ts` — flashcardReviews table (id, flashcardId, known: boolean, reviewedAt: timestamp)
- `content/seed/flashcards.json` — 132 flashcards across 5 topics
- `.planning/phases/03-topic-browsing/03-UI-SPEC.md` — Phase 3 UI design contract (carried forward)
- `app/topics/[slug]/flashcards/page.tsx` — the ComingSoon placeholder to replace
- `lib/db/queries/topics.ts` — existing query patterns (getTopicsWithCounts, getTopicBySlug)
- `node_modules/next/dist/docs/` — MANDATORY: Next.js 16 patterns (params=Promise, server/client components)

## Existing Code Insights

- `flashcardReviews` table exists (Phase 1 schema) with `known: boolean` and `reviewedAt: timestamp` — ready for this phase.
- 132 flashcards exist across topics. The `flashcards` table has `slug`, `topicSlug`, `front`, `back`.
- Phase 3 established the topic detail page with "Study Flashcards" CTA → currently ComingSoon. Replace the ComingSoon page with the real flashcard study component.
- shadcn Card/Button/Skeleton components available from Phase 3.

---
*Phase: 4-Flashcard Learning*
*Context gathered: 2026-07-04*
