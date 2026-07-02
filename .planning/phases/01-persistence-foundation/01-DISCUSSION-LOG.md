# Phase 1: Persistence Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-02
**Phase:** 1-Persistence Foundation
**Areas discussed:** Phase-1 seed contents

---

## Gray-area selection

| Option | Description | Selected |
|--------|-------------|----------|
| ORM choice (Prisma vs Drizzle) | Roadmap left open; migrations/type-safety tradeoffs | |
| Local DB environment | Docker Compose vs hosted vs local install | |
| Question/answer schema | MCQ options + correct-answer modeling; shared pool | |
| Phase-1 seed contents | What DATA-03's seed loads now vs Phase 2 | ✓ |

**User's choice:** Discuss "Phase-1 seed contents" only; delegate the other three to Claude.

---

## Phase-1 seed contents

### Q1 — What should the Phase-1 seed load?

| Option | Description | Selected |
|--------|-------------|----------|
| Tiny realistic sample | 1 topic + a few flashcards + a few MCQs, hand-written | |
| One row per table | Minimal placeholder touching every table | |
| Schema-only, empty seed | Runnable command, inserts nothing | |

**User's choice (free text):** "i have added the content in the content/raw folder use that as the seed."
**Notes:** User had already placed real source material in `content/raw`. Triggered a scope reconciliation: raw = 500 question images + FTT PDF; turning raw → structured records at scale is Phase 2. Resolved as: Phase 1 authors a small real slice into a structured seed file; bulk authoring deferred to Phase 2.

### Q2 — Re-run behavior (DATA-03 "safely re-runnable")

| Option | Description | Selected |
|--------|-------------|----------|
| Reset then reload | Truncate seeded tables and re-insert each run | |
| Idempotent upsert | Upsert by stable keys; leaves other data intact | ✓ |

**User's choice:** Idempotent upsert.

### Q3 — Relationship to the real Phase-2 bank

| Option | Description | Selected |
|--------|-------------|----------|
| Disposable placeholder | Throwaway; Phase 2 replaces wholesale | |
| Foundation to extend | Phase 2 keeps and builds on these rows | ✓ |

**User's choice:** Foundation to extend.

### Q4 — How much real content Phase 1 authors

| Option | Description | Selected |
|--------|-------------|----------|
| One test set (~50 Q) | Hand-author one full FTT set | |
| A handful (~5–10 Q) | Few questions + few flashcards from one set | ✓ |
| Defer all authoring to P2 | Tiny hand-typed example, not from content/raw | |

**User's choice:** A handful (~5–10 Q) from one set.

### Q5 — Structured seed file format

| Option | Description | Selected |
|--------|-------------|----------|
| JSON files | `content/seed/*.json` — language-agnostic, diff-friendly | |
| TypeScript module | `content/seed/*.ts` — type-checked, couples to app types | |
| You decide | Claude picks during planning | ✓ |

**User's choice:** You decide (Claude leans JSON under `content/seed/`).

---

## Claude's Discretion

- ORM choice (Prisma vs Drizzle) — decide in research/planning.
- Local DB environment (Docker Compose vs hosted vs local) — lean Docker Compose.
- Question/answer schema shape — shared topic-tagged Question pool; concrete modeling in planning.
- Seed file format — lean JSON under `content/seed/`.

## Deferred Ideas

- Bulk content authoring (500 images + PDF → structured records) → Phase 2 (DATA-02, DATA-04).
- Answer-key sourcing for the 500 past questions → flag for Phase 2 planning.
- External-content import tooling → v2.
- Factual correction logged: content is 10 sets × 50 = 500 images (user initially recalled ~200).
