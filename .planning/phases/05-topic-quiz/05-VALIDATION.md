---
phase: 5 slug: topic-quiz status: draft nyquist_compliant: false wave_0_complete: false created: 2026-07-04
---
# Phase 5 — Validation Strategy
| Framework | Vitest 4.x + RTL | Quick run | `pnpm vitest run` | Est. runtime | ~20s |

## Per-Task Verification
| Req | Task | Test | Status |
|-----|------|------|--------|
| QUIZ-01 | Quiz session renders 10 questions | `tests/components/QuizSession.test.tsx` | ❌ W0 |
| QUIZ-01 | Random 10 from topic | `tests/queries/questions.test.ts` | ❌ W0 |
| QUIZ-02 | Select option → green/red feedback | component test | ❌ W0 |
| QUIZ-02 | "Next" button appears after feedback | component test | ❌ W0 |
| QUIZ-03 | Score displayed after all questions | component test | ❌ W0 |
| QUIZ-03 | "Try Again" restarts | component test | ❌ W0 |
| QUIZ-03 | Attempt persisted to DB | `tests/queries/questions.test.ts` | ❌ W0 |

## Wave 0
- [ ] `tests/queries/questions.test.ts` — random selection + count
- [ ] `tests/components/QuizSession.test.tsx` — full quiz flow

## Manual
| Behavior | Why |
|----------|-----|
| Option hover/focus states | Visual CSS |

**Approval:** pending
