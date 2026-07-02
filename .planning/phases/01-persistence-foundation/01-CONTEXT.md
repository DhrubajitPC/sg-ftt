# Phase 1: Persistence Foundation - Context

**Gathered:** 2026-07-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Stand up the data layer for SG-FTT: a Postgres database, an ORM, the core learning schema, and a single repeatable seed command.

**In scope (DATA-01, DATA-03):**
- Postgres connection configured via environment variables; the app can connect.
- Schema (via ORM migrations) for: Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, FlashcardReview.
- A single, re-runnable seed command that loads a structured seed file into the database.
- A small slice of **real** content (~5–10 questions + a few flashcards, hand-authored from one `content/raw` FTT set) proving the schema → seed → query pipeline end-to-end.
- `make verify` stays green with the ORM + schema in place.

**Out of scope (belongs to later phases):**
- Bulk content authoring — extracting all 500 question images + the FTT PDF into structured records is **Phase 2**.
- Any user-facing UI (topic browsing starts in Phase 3).
- Auth (not in V1).

</domain>

<decisions>
## Implementation Decisions

### Seed strategy (discussed)
- **D-01:** The seed command reads a **structured seed file**, not raw assets directly. Ultimate source of truth is `content/raw`, but raw images/PDF must be authored into the structured format first (that authoring, at scale, is Phase 2).
- **D-02:** Re-run behavior is **idempotent upsert** — re-running the seed upserts by stable keys and leaves other data intact, so Phase 2 can extend the same dataset without a wipe. (Not truncate-and-reload.)
- **D-03:** Phase 1 authors a **handful (~5–10 questions + a few flashcards)** of *real* content from one `content/raw/FTT` test set into the seed. This is a **foundation to extend**, not a throwaway placeholder — Phase 2 builds on these rows.
- **D-04:** Bulk authoring of the remaining content (10 test sets × 50 = **500 images**, plus `content/raw/FT ENG 9th Edition 130717.pdf`) is explicitly deferred to **Phase 2**.

### Claude's Discretion
The user chose to let me (with research/planning) decide the following. Recommended leanings noted, but not locked:
- **ORM choice — Prisma vs Drizzle** (roadmap left this open). No user preference. Decide during research/planning based on migration ergonomics, type-safety, and fit with Next.js 16 server components. Whichever is chosen, migrations must run cleanly and `make verify` must stay green.
- **Local DB environment** — how Postgres runs in dev (Docker Compose vs hosted dev DB like Neon/Supabase vs local install). No user preference; pick the lowest-friction option and document the env-var contract (`.env.local`, git-ignored). Lean: Docker Compose for a self-contained, one-command local DB.
- **Question/answer schema shape** — how MCQ options + the correct answer are modeled (e.g. an AnswerOption child table vs JSON/array column), and treating Question as a **single shared pool tagged by topic** that both topic quizzes and mock exams draw from (per EXAM-01 "generated question set drawn from the bank"). Decide the concrete modeling during planning; keep it **import-friendly** for Phase 2 bulk loading.
- **Seed file format** — user said "you decide." Lean: **JSON files under `content/seed/`** (language-agnostic, diff-friendly, easy for Phase 2's image-extraction step to emit). A typed TS module is acceptable if planning finds it materially better.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Product & architecture intent
- `docs/product.md` — V1 scope, learning flows, content-model assumptions (import-friendly, small starter dataset).
- `docs/architecture.md` — monolithic App Router decision, named domain entities (Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, FlashcardReview), Postgres + Prisma/Drizzle, `lib/` domain-boundary constraint, milestone order.
- `docs/testing.md` — `make verify` contract and how it should grow.

### Codebase map (current state)
- `.planning/codebase/STACK.md` — Next.js 16.2.10 / React 19.2 / TS strict / pnpm / Biome; Prisma/Drizzle + Postgres are planned, not installed.
- `.planning/codebase/ARCHITECTURE.md` — planned persistence layer location, anti-patterns (keep domain logic out of route components).
- `.planning/codebase/INTEGRATIONS.md` — env-var / secrets conventions (`.env.local`), no external services yet.
- `.planning/codebase/CONCERNS.md` — no ORM/DB or test framework yet; Next.js version-drift risk.

### Requirements
- `.planning/REQUIREMENTS.md` — DATA-01, DATA-03 (this phase); DATA-02, DATA-04 (Phase 2, the authoring that extends this seed).

### Framework (MANDATORY before writing Next.js/framework code)
- `node_modules/next/dist/docs/` — authoritative Next.js 16.2.10 docs. `AGENTS.md` warns this version diverges from common knowledge; read the relevant guide before writing framework/config code.

### Raw content source (input to the authored seed)
- `content/raw/FTT/FTT Test 1..10/` — 10 sets × 50 = 500 question JPGs (Phase 1 hand-authors ~5–10 from one set; Phase 2 does the rest).
- `content/raw/FT ENG 9th Edition 130717.pdf` — official FTT handbook (~8.8 MB), primary source for flashcards/topics; bulk use in Phase 2.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/verify.sh` + `Makefile` — the seed/migration step should hook into this pipeline; keep `make verify` the single gate. A `make seed` / `make db:*` target likely belongs here.
- `tsconfig.json` `@/*` path alias — use for importing seed/schema modules.

### Established Patterns
- Domain logic (and therefore DB access / seed logic) belongs in `lib/`, out of `app/*/page.tsx` (ARCHITECTURE.md anti-pattern). Likely `lib/db/` for schema/client and a `content/seed/` data dir + a seed script.
- Env/secrets via `.env.local` (git-ignored); connection string as an env var.

### Integration Points
- New: `lib/db/` (ORM client + schema), `content/seed/` (structured seed data), a seed script wired into `Makefile`, and DB env vars in `.env.local` + an `.env.example`.
- No existing DB code to integrate with — this phase creates the persistence layer from scratch on the existing scaffold. Do **not** re-scaffold the Next.js app.

</code_context>

<specifics>
## Specific Ideas

- Real content lives in `content/raw` already (the user placed it): 500 question images across 10 FTT test sets + the FTT English handbook PDF. The seed's authored data should trace back to these.
- Question filenames follow `FTT_E_P<set>_Q<nn>.jpg` (e.g. `FTT_E_P2_Q01.jpg`) — useful as stable identifiers when authoring/upserting.
- Note: the user initially recalled "4 sets of 50 (~200)"; actual is 10 sets of 50 (500). Phase 2 scope should plan for 500.

</specifics>

<deferred>
## Deferred Ideas

- **Bulk content authoring** (500 images + PDF → structured records, topic tagging, correct-answer extraction) → **Phase 2 (DATA-02, DATA-04)**. This is the heavy vision/OCR + authoring work.
- **Answer-key sourcing** — the correct answers for the 500 past questions need a source (the images themselves, an answer key, or the handbook). Flag for Phase 2 planning; may need a user-provided answer key.
- **Import tooling** for external content → v2 (per REQUIREMENTS.md out-of-scope).

</deferred>

---

*Phase: 1-Persistence Foundation*
*Context gathered: 2026-07-02*
