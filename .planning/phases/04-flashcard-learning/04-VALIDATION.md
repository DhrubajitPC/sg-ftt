---
phase: 4 slug: flashcard-learning status: draft
nyquist_compliant: false wave_0_complete: false created: 2026-07-04
---
# Phase 4 — Validation Strategy
## Test Infrastructure
| Framework | Vitest 4.x + RTL (Phase 3) |
| Quick run | `pnpm vitest run` | Full suite | `pnpm vitest run --reporter=verbose` |
| Est. runtime | ~20s |

## Per-Task Verification
| Req | Task | Test | Command | Status |
|-----|------|------|---------|--------|
| CARD-01..04 | flashcard session renders cards | integration | `pnpm vitest run tests/components/FlashcardSession.test.tsx` | ❌ W0 |
| CARD-01 | front visible, back hidden initially | integration | same file | ❌ W0 |
| CARD-02 | click reveals back, buttons appear | integration | same file | ❌ W0 |
| CARD-03 | mark saves to flashcardReviews | integration | `pnpm vitest run tests/queries/flashcards.test.ts` | ❌ W0 |
| CARD-03 | auto-advance on mark | integration | same component test | ❌ W0 |
| CARD-04 | last session summary on return | integration | same component test | ❌ W0 |
| spaced-by-knowledge | unknown first, then un-reviewed, then known | unit | `pnpm vitest run tests/queries/flashcards.test.ts` | ❌ W0 |

## Wave 0
- [ ] `tests/components/FlashcardSession.test.tsx` — mock flashcard data, test reveal/mark/advance/summary
- [ ] `tests/queries/flashcards.test.ts` — test getFlashcardSession ordering, getLastSessionSummary

## Manual Verifications
| Behavior | Why Manual |
|----------|------------|
| Card flip animation visual | Visual-only; jsdom can't verify CSS transforms |

## Sign-Off
- [ ] nyquist_compliant: true **Approval:** pending
