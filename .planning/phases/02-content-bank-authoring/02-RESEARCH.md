# Phase 2 Research: Content Bank Authoring

**Phase:** 2 — Content Bank Authoring
**Research date:** 2026-07-02
**Status:** Complete — ready for planning

## Key Findings

### 1. Topic Taxonomy from the FTT Handbook (D-03 / DATA-04)

The handbook (`content/raw/FT ENG 9th Edition 130717.pdf`) is **118 pages** — confirmed via `mdls`. The PDF cannot be rendered at the orchestrator level (poppler not installed), but executor agents with vision OR `pdftotext` extraction can extract the chapter/section structure.

**Recommended approach for the planner:**
1. A plan task reads the PDF (either `pdftotext -layout` or, if that's unavailable, the Read tool with page ranges in a vision-capable subagent) to extract the **Table of Contents + chapter headings**.
2. The extracted chapter/section names become the **canonical topic list** (with a short slug). Planner should produce a concrete topic manifest as a task output.
3. Every question and flashcard is tagged with exactly one `topicSlug` from this manifest (DATA-04).

**Confidence: MEDIUM** — the chapter structure is inferred from standard FTT handbook layout; actual page/chapter mapping depends on PDF extraction fidelity during execution.

### 2. Image → MCQ Extraction at 500 Scale (D-01)

**Image format confirmed (Phase 1):** Each `FTT_E_P{set}_Q{nn}.jpg` contains:
- A question stem (text at the top of the image)
- Multiple-choice options (A/B/C, each with text)
- A **marked correct answer** (visually indicated — confirmed in Phase 1 extraction)
- Filenames encode set number + question number (stable external identifiers)

**Batching strategy for 500 images:**
- **One plan per test set (50 questions each)** — 10 plans, each an independent executor run.
- Within each per-set run, the executor reads ~50 images one at a time, transcribes each into the seed JSON format (`slug`, `topicSlug`, `stem`, `imageRef`, `options[]` with `letter`/`text`/`isCorrect`).
- **Resumability:** idempotent `onConflictDoUpdate`-by-slug means re-running a set's plan just upserts the same rows. A crashed executor can be re-dispatched with zero data loss.
- **Question→topic classification:** each question is assigned a `topicSlug` by the executor during transcription (read the question stem, match to the topic manifest produced by the taxonomy plan). This happens inline — not a separate classification pass.
- **Parallelism:** per-set plans can run in parallel (each set is independent) within the same wave, subject to session limits.

**Token estimate:** each image read + transcription is ~1-3k tokens. 500 images ≈ 500K–1.5M tokens total. This is the single largest token budget of the project. Batching into 10 per-set plans makes it manageable (each plan ~50-150K tokens).

### 3. Comprehensive Flashcards Per Topic (D-05)

Flashcards cover every topic in the syllabus and are authored from the handbook.

**Recommended approach:**
- One plan task per topic (or small topic groups if topics are numerous — likely 5-15 topics total).
- For each topic, the executor reads the relevant PDF pages/sections and produces flashcards following the locked seed format: `{slug: "...", topicSlug: "topic-slug", front: "question/prompt", back: "answer/fact"}`.
- Flashcard quality: front = a question or fill-in-the-blank testing recall; back = the answer with supporting detail from the handbook.
- Comprehensive = no fixed card count per topic — author as many as the material warrants. This is inherently more subjective than question extraction; plan a review/supplement pass.

### 4. Seed File Organization at Scale

**Current state:** single `content/seed/seed.json` with ~10 questions + 3 flashcards + 1 topic. At 500 questions + comprehensive flashcards + N topics, a single JSON becomes unwieldy.

**Recommendation:** Split into separate files by type:
- `content/seed/topics.json` — the topic manifest (derived from the handbook TOC task)
- `content/seed/flashcards.json` — all flashcards (could further split per-topic at the executor's option)
- `content/seed/questions-test1.json` .. `content/seed/questions-test10.json` — per-set question files

**Loader change (scripts/seed.ts):** instead of `import seedData from "../content/seed/seed.json"`, use `fs.readdirSync` + `JSON.parse` to glob `content/seed/*.json` and merge into a single topics/flashcards/questions dataset for the upsert pipeline. **This is a small, mechanical change** — the upsert logic itself does not change.

**Phase-1 re-home:** the 10 existing questions (slugs `ftt_p1_q01..10`, under ad-hoc topic `safe-driving`) will be re-assigned to real handbook topics during the Test 1 extraction plan (they upsert by slug, so updating `topicSlug` and `stem`/`options` in the seed file + re-running `make seed` is safe).

### 5. QA — Structural & Sampled (D-06)

**Structural validation script** (runs over the full seed dataset before/after loading):
- Every question has `options` array with non-empty `letter`/`text` fields
- Exactly one option has `isCorrect === true`
- Every `topicSlug` resolves to a defined topic in the manifest
- All slugs are unique across questions and across flashcards
- Options have no duplicate `letter` values within a question
- All required fields present on every item

**Sampled QA:**
- After each set's extraction, randomly select 3-5 questions and re-read their source images, comparing the transcribed stem/options/answer against the image. Flag any discrepancy.
- A post-extraction aggregate QA task does a second random sample across all sets (10-15 total) for cross-set consistency.

**Hardening from Phase 1 review:**
- WR-01 (seed idempotency test ignores question_options): **extend the test** to count `question_options` rows pre- and post- re-run.
- WR-03 (seed runs without a wrapping transaction): **wrap the seed in a transaction** — if any upsert fails midway, roll back the whole run so the DB never has a half-seeded state. This matters at 500×3 = 1,500 option inserts.
- WR-02 (one-correct is app-enforced only): acceptable for Phase 2 (content is hand-authored). A DB-level partial unique index (`WHERE is_correct = true AND question_id = ?`) is a later hardening; note it for the plan as a stretch task.

### 6. DB Instance Mismatch

The Phase 1 live DB is `sgftt/sgftt_dev` inside a pre-existing `postgres:16-alpine` container (port 5432), not `compose.yml`'s `postgres:17`. The seed command works against whatever `DATABASE_URL` points to, so this is **operational, not blocking.** The planner should note the mismatch; either reconcile `compose.yml` to postgres:16 (the live version), or migrate to postgres:17 during this phase. If the Phase 1 container stays, the `compose.yml` should be updated to match (just change `image: postgres:17` → `image: postgres:16`).

---

## Validation Architecture

`workflow.nyquist_validation: true` in config — this section is required.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.x (already installed Phase 1) |
| Config file | `vitest.config.ts` (exists) |
| Quick run command | `pnpm vitest run` |
| Full suite command | `pnpm vitest run --reporter=verbose` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DATA-02 | The full authored seed JSON is structurally valid (all required fields, no duplicate slugs) | unit | `pnpm vitest run tests/seed/validate.test.ts` | ❌ Wave 0 |
| DATA-02 | `make seed` loads the full bank (expected row counts: N topics, M flashcards, 500 questions, 500×N options) | integration | `pnpm vitest run tests/db/seed.test.ts` (extended) | ❌ Wave 0 |
| DATA-02 | `make seed` is idempotent — re-running leaves ALL row counts unchanged (topics, flashcards, questions, **question_options**) | integration | `pnpm vitest run tests/db/seed.test.ts` (extended) | ❌ Wave 0 |
| DATA-04 | Every flashcard and question has a `topicSlug` that resolves to a defined topic | unit | `pnpm vitest run tests/seed/topics.test.ts` | ❌ Wave 0 |
| DATA-04 | Every question has exactly one correct option (isCorrect: true) | unit | `pnpm vitest run tests/seed/validate.test.ts` | ❌ Wave 0 |
| DATA-02+04 | `make verify` stays green (biome + vitest + build) | build gate | `make verify` | ❌ needs seed verify wired |

### Wave 0 Gaps (test files to create)

- [ ] `tests/seed/validate.test.ts` — validate all seed JSON files: schema conformity, unique slugs, exactly-one-correct, resolvable topicSlugs
- [ ] `tests/seed/topics.test.ts` — verify topic manifest exists; every item's topicSlug maps to a defined topic
- [ ] Extend `tests/db/seed.test.ts` — assert full-bank row counts; assert **question_options** count unchanged on re-run (fix WR-01)
- [ ] Optionally add a `content/seed/*.json` glob + merge step to `tests/seed/validate.test.ts` that validates the full dataset before `make seed`

### Sampling Rate

- **Per task commit:** `make verify` (lint + build; no DB required)
- **Per plan wave:** `pnpm vitest run` + spot-check sampled transcriptions
- **Phase gate:** full suite green before `/gsd-verify-work`

---

## Pitfalls

### 1. PDF extraction reliability (MEDIUM)
The orchestrator cannot render the PDF (poppler not installed). Executor agents must extract chapter/TOC structure. If `pdftotext` is unavailable, fall back to the Read tool with page ranges (the model can process PDF text pages). The handbook's exact chapter count and naming is an execution-time discovery.

### 2. Session limits on 500-image reads (HIGH)
Phase 1's executor consumed ~50-130K tokens per plan for ~2 files. Phase 2's per-set plans will be **3-5× larger** (50 image reads + transcriptions per plan). This is the single biggest token-consumption phase. Mitigations:
- Each set plan is self-contained (resumable via idempotent upsert).
- A per-set plan that hits the limit can be re-dispatched — the executor re-upserts the same slugs, no duplication.
- Consider running the ten set plans across sessions (not all in one chain).

### 3. One-correct-option is app-enforced (MEDIUM — from Phase 1 review WR-02)
No DB-level constraint prevents multiple `isCorrect: true` rows for the same question. At 500-scale, structural validation in tests is the primary safety net. The plan should wrap the seed in a transaction (WR-03 fix) so a mid-run failure doesn't leave partial data.

### 4. idempotency test gap (MEDIUM — from Phase 1 review WR-01)
`tests/db/seed.test.ts` counts `topics`/`flashcards`/`questions` but never `question_options`. Extend the test in this phase's plans to count all four table types.

### 5. Question → topic classification is manual (LOW)
Executors assign topicSlug during transcription by reading the question stem and matching to the topic manifest. No automated classification. For 500 questions, this is correctly manual but tedious — the per-set batching makes it manageable.

### 6. Flashcard comprehensiveness is subjective (LOW)
"Comprehensive" has no fixed metric. The plan should include a review pass: after per-topic flashcard authoring, a QA task spot-checks coverage against the source PDF sections and flags thin topics for a supplement pass.

---

## Sources

- `content/seed/seed.json` — Phase-1 seed format (verified via `node -e` inspection)
- `content/raw/FT ENG 9th Edition 130717.pdf` — 118-page FTT handbook (page count from `mdls`)
- `content/raw/FTT/FTT Test 1..10/` — 500 question images (verified file counts: 50 per set)
- `.planning/phases/01-persistence-foundation/01-04-SUMMARY.md` — Phase 1's 10-question extraction pattern (images contain marked correct answers)
- `.planning/phases/01-persistence-foundation/01-REVIEW.md` — Phase 1 review warnings (WR-01, WR-02, WR-03) folded into this phase's planning
- `lib/db/schema.ts` — 7-table Drizzle schema with unique constraints on slugs and `(question_id, letter)`
- `scripts/seed.ts` — existing `onConflictDoUpdate`-by-slug idempotent loader

---

**Research date:** 2026-07-02
**Valid until:** 2026-08-02
