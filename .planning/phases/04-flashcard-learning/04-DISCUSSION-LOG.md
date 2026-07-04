# Phase 4: Flashcard Learning - Discussion Log
> Audit trail only. Decisions in CONTEXT.md.

**Date:** 2026-07-04 **Phase:** 4-Flashcard Learning
**Areas discussed:** Mark known/not-known, Session flow, Return state

## Gray-area selection
Selected: Mark known/not-known, Session flow, Return state. Card interaction → Claude's discretion.

## Mark known/not-known
| Option | Selected |
|--------|----------|
| Two buttons after reveal | |
| Two buttons, then advance | ✓ |
| Swipe gestures | |
**Choice:** "I Knew It" / "Didn't Know" buttons; auto-advance on selection. Immediate save to flashcardReviews.

## Session flow
| Option | Selected |
|--------|----------|
| All cards in sequence | |
| Random order | |
| Spaced by knowledge | ✓ |
**Choice:** Cards ordered by knowledge state — unknown first, then un-reviewed, then known. Session summary after last card.

## Return state
| Option | Selected |
|--------|----------|
| Last session summary | ✓ |
| Knowledge state | |
| Fresh start only | |
**Choice:** Show last session summary + "Study Again" button on return.

## Claude's Discretion
- Card reveal interaction (front→click→reveal back→buttons)
- Exact component design (UI-SPEC zinc+blue)
- flashcardReviews query for spaced-by-knowledge ordering
- client vs server component split for interactive card
