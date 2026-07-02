---
phase: 2
slug: content-bank-authoring
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-02
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Derived from `02-RESEARCH.md` § Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.x (Node environment; installed Phase 1) |
| **Config file** | `vitest.config.ts` (exists) |
| **Quick run command** | `pnpm vitest run` |
| **Full suite command** | `pnpm vitest run --reporter=verbose` |
| **Estimated runtime** | ~30 seconds (seed validation checks; DB tests require live Postgres, skip if no DATABASE_URL) |

---

## Sampling Rate

- **After every task commit:** Run `make verify` (biome + build; no DB required)
- **After every per-set extraction plan:** Run `pnpm vitest run` against the current seed state + sampled spot-check of 3-5 transcriptions
- **After all content plans (full bank):** Full suite green + aggregate QA sample (10-15 across all sets) + structural validation across all seed files
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~30 seconds (biome+build); ~60s with full vitest + DB

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 2-W0-01 | 02-01 | 0 | DATA-04 | — | N/A | infra | `pnpm vitest run tests/seed/validate.test.ts tests/seed/topics.test.ts` | ❌ W0 | ⬜ pending |
| 2-W0-02 | 02-01 | 0 | DATA-02 | — | N/A | infra | `node -e "require('./content/seed/topics.json')"` | ❌ W0 | ⬜ pending |
| 2-01-01 | 02-01 | 1 | DATA-04 | — | N/A | unit | `pnpm vitest run tests/seed/topics.test.ts` | ❌ W0 | ⬜ pending |
| 2-02-01* | 02-02..11 | 2 | DATA-02 | — | N/A | integration | `pnpm vitest run tests/db/seed.test.ts` | ❌ needs W0 extend | ⬜ pending |
| 2-03-01* | 02-12..N | 3 | DATA-02 | — | N/A | integration | `pnpm vitest run tests/db/seed.test.ts` (with flashcard counts) | ❌ needs W0 extend | ⬜ pending |
| 2-XX-0X | QA plan | N | DATA-02+04 | — | N/A | sampling | manual: spot-check 10-15 transcriptions across sets vs source images | — | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red*

---

## Wave 0 Requirements

- [ ] `tests/seed/validate.test.ts` — validate all seed JSON files: schema conformity, unique slugs, exactly-one-correct per question, resolvable topicSlugs, option letter uniqueness
- [ ] `tests/seed/topics.test.ts` — topic manifest exists; every seed item's topicSlug maps to a defined topic
- [ ] Extend `tests/db/seed.test.ts` — add `question_options` row-count to idempotency check (fix Phase 1 review WR-01); add full-bank expected-count assertions
- [ ] Modify `scripts/seed.ts` — glob `content/seed/*.json` instead of a single default import; wrap upserts in a transaction (fix WR-03)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Sampled transcription accuracy | DATA-02 | Requires human/model vision comparison of transcription vs source image | Per-set: re-read 3-5 source images, compare stem/options/answer. Aggregate: 10-15 across all sets. Flag discrepancies. |
| Flashcard comprehensiveness per topic | DATA-02 | Per-topic coverage is inherently subjective | QA pass: spot-check flashcard completeness against the source PDF sections for 2-3 topics |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter (after Wave 0 files exist)

**Approval:** pending
