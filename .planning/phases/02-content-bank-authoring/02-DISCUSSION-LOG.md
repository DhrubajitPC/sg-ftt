# Phase 2: Content Bank Authoring - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-02
**Phase:** 2-Content Bank Authoring
**Areas discussed:** Scope, Topic taxonomy, Flashcard strategy, Extraction & QA

---

## Gray-area selection

User selected all four offered areas: Scope, Topic taxonomy, Flashcard strategy, Extraction & QA.

---

## Scope — how much of the 500 to author now

| Option | Description | Selected |
|--------|-------------|----------|
| All 500 | Full bank, all 10 sets | ✓ (final) |
| Representative subset (~150) | ~3 sets spanning syllabus | |
| Start small (~50-100) | 1-2 sets, expand later | ✓ (initial, later revised) |

**User's choice:** Initially "Start small (~50-100)"; then revised via free text — "let's do comprehensive with all questions across all topics" → **All 500**.
**Notes:** The revision resolved a tension between a small question scope and comprehensive flashcards. Final scope is the maximal content push. Cost/scale implication was surfaced and explicitly accepted.

## Topic taxonomy

| Option | Description | Selected |
|--------|-------------|----------|
| Handbook syllabus | Topics from the FTT PDF chapters/sections | ✓ |
| Derived from questions | Cluster questions into emergent topics | |
| Hybrid | Handbook canonical + refine from questions | |

**User's choice:** Handbook syllabus (canonical topic set from the PDF; light refinement allowed).

## Flashcard strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Concise key rules | ~5-10 summarized cards/topic | |
| Comprehensive | Many cards closely following handbook | ✓ |
| Minimal | ~3 highest-yield cards/topic | |

**User's choice:** Comprehensive; and (via the revision) across **all** syllabus topics, not just topics the questions cover.

## Extraction & QA

| Option | Description | Selected |
|--------|-------------|----------|
| Structural + sampled | Validate every item + spot-check a sample vs images | ✓ |
| Full re-read | Second pass re-reads every image | |
| Structural only | Trust transcriptions; structural checks only | |

**User's choice:** Structural + sampled.

---

## Claude's Discretion

- Batching/orchestration for 500 image extractions + per-topic flashcard authoring.
- Exact topic names/count and slugs (from handbook TOC).
- Flashcards-per-topic (comprehensive, no fixed cap).
- Slug scheme extending `ftt_p{set}_q{nn}` to sets 1–10.
- Whether to split the seed into per-set/per-topic JSON files.

## Deferred Ideas

- External/bulk import tooling → v2.
- Full question-image asset handling for the UI → Phase 3+.
- DB-level exactly-one-correct constraint + seed transaction (Phase 1 review WR-02/03) → harden if flaky at scale.
