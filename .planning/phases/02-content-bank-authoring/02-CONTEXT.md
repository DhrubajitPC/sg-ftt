# Phase 2: Content Bank Authoring - Context

**Gathered:** 2026-07-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Author the real FTT content bank — topics, flashcards, and multiple-choice questions — from the source PDF and the question images, into the Phase-1 seed format (`content/seed/`), with every flashcard and question organized under exactly one topic. Loads via the existing Phase-1 `make seed` command.

**In scope (DATA-02, DATA-04):**
- A topic taxonomy derived from the official FTT handbook (PDF) syllabus/chapters.
- All **500** past-question MCQs (10 sets × 50) transcribed from the images and each classified into one topic, with options + the marked correct answer.
- **Comprehensive** flashcards authored from the handbook, covering **every** topic in the syllabus.
- The full authored dataset expressed in the locked Phase-1 seed shape and loaded by `make seed` (idempotent upsert by slug).
- Structural validation on every item + sampled transcription QA.

**Out of scope:**
- Any UI (topic browsing starts Phase 3; quizzes/exams later). This phase is content only.
- Schema/seed-pipeline changes — Phase 1 built those; extend the data, not the machinery (unless a small schema gap is found, e.g. a topic ordering column — flag if so).
- Runtime AI generation (V1 non-goal) — this is offline authoring.

</domain>

<decisions>
## Implementation Decisions

### Scope (discussed)
- **D-01:** Author the **FULL bank now — all 500 questions** (all 10 sets: `content/raw/FTT/FTT Test 1..10/`, files `FTT_E_P{set}_Q{nn}.jpg`). This is the maximal content push, intentionally (reverses an earlier "start small" consideration). Plan MUST batch it (e.g. per-set extraction runs) — it is the most token-heavy phase.
- **D-02:** `[informational]` Note the roadmap text says "~200 images"; the real source is **500**. Plan for 500. (The 10 per-set plans already cover all 500; this is a factual correction record, not an action item.)

### Topic taxonomy (discussed)
- **D-03:** Topics come from the **official FTT handbook syllabus** — derive the canonical topic list from the PDF's chapters/sections (`content/raw/FT ENG 9th Edition 130717.pdf`). This is the authoritative structure learners expect. Refine/merge lightly where the questions clearly warrant it, but the handbook is the spine.
- **D-04:** Every one of the 500 questions is classified into exactly one of these topics (DATA-04). Questions are not pre-tagged — the extractor assigns a topic by content.

### Flashcards (discussed)
- **D-05:** **Comprehensive** flashcards, authored from the handbook, closely following its content, covering **every** syllabus topic (full-syllabus breadth, not just topics the questions happen to touch). Flashcards are the core learning value, so breadth here is deliberate even though it is a large PDF-extraction job.

### Extraction & QA (discussed)
- **D-06:** **Structural validation on every item** — valid against the seed schema, exactly one `isCorrect: true` option per question, every `topicSlug` resolves to a defined topic, unique slugs. PLUS **sampled** spot-checking: re-read a random sample of question images and compare against the transcribed stem/options/answer.
- **D-07:** Correct answers are taken from the **marked correct answer visible in each image** (confirmed present in Phase 1). Where an image's mark is ambiguous, fall back to handbook/road-rules knowledge and flag the item.

### Claude's Discretion
- Batching/orchestration strategy for 500 images (per-set waves, parallelism) and comprehensive flashcard authoring (per-topic) — decide in research/planning; optimize for reliability + resumability.
- Exact topic count/names and slugs (from the handbook TOC).
- Flashcard count per topic (comprehensive = as many as the topic's material warrants; no fixed cap).
- Slug scheme extending Phase 1's `ftt_p{set}_q{nn}` to sets 1–10; flashcard/topic slugs.
- Whether to split authoring into a topics+taxonomy plan, question-extraction plans (batched), and a flashcard-authoring plan.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Locked seed format & pipeline (Phase 1 — extend, do not rebuild)
- `content/seed/seed.json` — the exact shape to produce at scale: top-level `topics[] {slug,name,description}`, `flashcards[] {slug,topicSlug,front,back}`, `questions[] {slug,topicSlug,stem,imageRef,options[]}`, `options[] {letter,text,isCorrect}`.
- `lib/db/schema.ts` — the 7 tables the seed populates (topics, flashcards, questions, question_options, + attempt/review tables unused here). Column names/constraints the data must satisfy (unique slugs; `(question_id, letter)` unique; exactly-one-correct is app-enforced).
- `scripts/seed.ts` — the idempotent `onConflictDoUpdate`-by-slug loader `make seed` runs; new content must conform to its expectations (`imageRef`, option letters, etc.).
- `.planning/phases/01-persistence-foundation/01-SUMMARY.md`, `01-04-SUMMARY.md` — how the Phase-1 10-question starter was authored (the pattern to scale).

### Source material
- `content/raw/FT ENG 9th Edition 130717.pdf` — the FTT handbook (~8.8 MB) — source for the topic taxonomy (D-03) and comprehensive flashcards (D-05).
- `content/raw/FTT/FTT Test 1..10/` — 500 question JPGs (`FTT_E_P{set}_Q{nn}.jpg`); include marked correct answers (D-07).

### Requirements
- `.planning/REQUIREMENTS.md` — DATA-02 (author bank), DATA-04 (organized by topic). DATA-01/DATA-03 already Complete (Phase 1).

### Follow-ups from Phase 1 (fold in where cheap)
- `.planning/phases/01-persistence-foundation/01-REVIEW.md` — advisory warnings: seed idempotency test ignores `question_options` counts; "exactly one correct" is app-only (no DB constraint); no transaction wrapping the seed. As the dataset grows to 500×~3 options, consider hardening these (a wrapping transaction + counting options in the idempotency test).
- ⚠ **DB instance mismatch (from Phase 1):** the live DB is `sgftt/sgftt_dev` inside a pre-existing postgres:16 container, not `compose.yml`'s postgres:17 (port 5432 conflict). Seeding the full bank must target the same live DB; reconcile compose.yml or the port before/if it matters.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/seed.ts` + `make seed` — the loader is done and idempotent; Phase 2 only grows `content/seed/seed.json` (or adds structured seed files it reads). No new loader needed.
- The seed JSON schema is proven with 10 questions + 3 flashcards + 1 topic — scaling is a data-volume problem, not a mechanism problem.
- `tests/db/seed.test.ts` — extend to assert the full bank loads and stays idempotent (and, per the review, to count `question_options`).

### Established Patterns
- Slugs are stable upsert keys (`ftt_p1_q01` style). Extend consistently to p1–p10.
- Content authoring is offline → structured JSON → `make seed`. No runtime generation.

### Integration Points
- Purely additive to `content/seed/`. If the seed file grows unwieldy, splitting into per-set / per-topic JSON files that `scripts/seed.ts` globs is acceptable (a small loader tweak, flag it) — otherwise keep one file.

</code_context>

<specifics>
## Specific Ideas

- Images already carry the correct-answer mark — the extractor reads it directly rather than inferring (validated in Phase 1).
- Handbook is the 9th edition (`FT ENG 9th Edition 130717.pdf`) — use its own chapter/section structure verbatim for topic names where sensible.
- Phase 1 already seeded 10 real questions from Test 1 under an ad-hoc `safe-driving` topic — Phase 2 should re-home those into the real taxonomy (their slugs `ftt_p1_q01..10` upsert cleanly) rather than duplicating them.

</specifics>

<deferred>
## Deferred Ideas

- Import tooling for external/bulk content beyond this hand-authored bank → v2 (REQUIREMENTS out-of-scope).
- Media/diagram extraction from question images (some FTT questions are image-based) — if a question is inherently visual, record `imageRef` (already in schema) and transcribe what's answerable; full image-asset handling for the UI is a later (Phase 3+) concern.
- DB-level "exactly one correct option" constraint + seed transaction wrapping (Phase 1 review WR-02/WR-03) — harden if it proves flaky at 500-scale; otherwise a later cleanup.

</deferred>

---

*Phase: 2-Content Bank Authoring*
*Context gathered: 2026-07-02*
