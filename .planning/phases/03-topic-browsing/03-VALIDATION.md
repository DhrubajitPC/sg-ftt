---
phase: 3
slug: topic-browsing
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-04
---
# Phase 3 — Validation Strategy
Per-phase validation contract. Derived from 03-RESEARCH.md.

## Test Infrastructure
| Property | Value |
|----------|-------|
| Framework | Vitest 4.x (installed Phase 1) + React Testing Library (to be installed) |
| Config | vitest.config.ts (exists, extends for RTL) |
| Quick run | `pnpm vitest run` |
| Full suite | `pnpm vitest run --reporter=verbose` |
| Est. runtime | ~20s (no DB needed for render tests; DB tests skip without DATABASE_URL) |

## Per-Task Verification Map
| Req | Task | Test Type | Command | Status |
|-----|------|-----------|---------|--------|
| TOPIC-01 | Topic list renders 9 cards | integration | `pnpm vitest run tests/topics/topic-list.test.ts` | ❌ W0 |
| TOPIC-01 | Skeleton renders during loading | integration | same file | ❌ W0 |
| TOPIC-01 | Empty state when no topics | integration | same file | ❌ W0 |
| TOPIC-02 | Topic detail renders counts+CTAs | integration | `pnpm vitest run tests/topics/topic-detail.test.ts` | ❌ W0 |
| TOPIC-02 | CTAs link to correct ComingSoon routes | integration | same file | ❌ W0 |
| TOPIC-01/02 | make verify green | build | `make verify` | ✅ |

## Wave 0 Requirements
- [ ] Install `@testing-library/react` + `@testing-library/jest-dom`
- [ ] `tests/topics/topic-list.test.ts` — render topic list, assert 9 cards, skeleton, empty state
- [ ] `tests/topics/topic-detail.test.ts` — render detail, assert counts, CTA links
- [ ] Extend `vitest.config.ts` for jsdom environment + RTL setup

## Manual Verifications
| Behavior | Why Manual |
|----------|------------|
| Card grid responsive layout (2-3 col desktop, 1 col mobile) | Requires browser viewport testing |
| Skeleton shimmer animation visual | Visual-only; not testable in jsdom |
| Keyboard navigation + screen reader | Requires manual a11y audit |

## Sign-Off
- [ ] All tasks have automated verify or Wave 0 deps
- [ ] No watch-mode flags
- [ ] nyquist_compliant: true (after Wave 0)
**Approval:** pending
