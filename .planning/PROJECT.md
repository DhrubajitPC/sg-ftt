# SG-FTT

## What This Is

SG-FTT is a web application that helps learners prepare for the Singapore Final Theory Test (FTT). It centers on **topic-wise learning** — studying flashcards within a topic and testing that knowledge with short per-topic quizzes — and adds a **full-length mock exam** and a **mistake-review** flow. The question and flashcard content is authored from the official Singapore Traffic Police FTT material plus a set of past exam questions.

## Core Value

Topic-wise learning and quizzes: a learner can pick a topic, study its flashcards, and immediately test themselves — quickly seeing what they know and where they're weak. If everything else fails, this loop must work.

## Requirements

### Validated

<!-- Inferred from existing codebase (see .planning/codebase/). Scaffold + harness are in place and relied upon. -->

- ✓ Next.js 16 (App Router) + React 19 monolith scaffold — existing
- ✓ TypeScript strict mode with `@/*` path alias — existing
- ✓ Tailwind CSS 4 styling pipeline — existing
- ✓ Biome formatting/linting configured — existing
- ✓ Deterministic verification entrypoint (`make verify` → lint + build) — existing
- ✓ Persistence layer: Postgres + Drizzle ORM, 7-table learning schema (Topic, Flashcard, Question, QuestionOption, ExamAttempt, ExamAttemptAnswer, FlashcardReview), migrations, and a single idempotent `make seed` command — Phase 1 (DATA-01, DATA-03)

### Active

<!-- V1 scope. Hypotheses until shipped and validated. -->

- [ ] Content bank authored from the FTT PDF + past-question images (topics, flashcards, questions) as a structured seed dataset
- [ ] Topic browsing — browse the theory syllabus by topic
- [ ] Flashcard learning — study flashcards in a topic; mark known / not known
- [ ] Topic quiz — short quiz for a single topic with review of incorrect answers
- [ ] Mock exam — full-length mock theory exam with scoring
- [ ] Mistake & score review — review incorrect answers and scores after quizzes/exams
- [ ] Progress tracking — identify weak topics from attempt/review history

### Out of Scope

<!-- Explicit boundaries with reasoning (from docs/product.md non-goals + this session). -->

- Runtime AI-generated questions — content is authored offline into a fixed bank; no live generation in the app
- User accounts / authentication — V1 is single shared access; not core to the study loop
- Payments or subscriptions — not needed to validate the learning value
- Social features / leaderboards — out of scope for V1 focus
- Native mobile apps — web-first
- Instructor / admin dashboards — no content-management UI in V1
- Automated scraping / import tooling for external question banks — content is a hand-curated seed; import tooling deferred
- Advanced spaced-repetition algorithms — simple known/not-known marking only for V1

## Context

- **Product docs** already exist and drive scope: `docs/product.md`, `docs/architecture.md`, `docs/testing.md`.
- **Codebase map** at `.planning/codebase/` — Phase 1 added the persistence layer (`lib/db/`, Drizzle schema + migrations, `scripts/seed.ts`, Vitest test infra, `compose.yml`); learning-flow UI, `components/`, and routes are not yet built.
- **Content sources**: the FTT PDF and **500 past-question images (10 sets of 50)** live in `content/raw/`; the images include marked correct answers. Claude authors the structured question/flashcard bank from these at build time (a 10-question starter slice from "FTT Test 1" is seeded as of Phase 1; bulk authoring is Phase 2).
- **Target user**: a learner preparing for the Singapore FTT who wants faster theory study, question practice, and quick identification of weak areas.
- ⚠ **Framework knowledge risk**: `AGENTS.md` warns this Next.js version (16.2.10) has breaking changes vs. common knowledge; authoritative docs live in `node_modules/next/dist/docs/` and must be read before writing framework code.

## Constraints

- **Tech stack**: Next.js 16 App Router + React 19 monolith — established; keep V1 in one repository.
- **Persistence**: Postgres via Prisma or Drizzle (ORM choice open) — single source of truth; no CQRS/eventual-consistency in V1.
- **Architecture**: Keep domain logic (scoring, selection, validation) in `lib/`, out of route components; explicit domain boundaries.
- **Verification**: `make verify` is the single quality gate; extend it (never bypass) as tests are added.
- **Content model**: Keep import-friendly for future bulk content, but no import tooling required in V1.
- **Framework**: Read `node_modules/next/dist/docs/` before writing Next.js code (breaking-change warning in `AGENTS.md`).

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Core value = topic-wise learning + quizzes (not the mock exam) | It's the loop learners use most often to find and close gaps | — Pending |
| Mock exam included in V1 | Learners want full-length rehearsal before the real test; reuses the question bank | — Pending |
| Author the question bank from the FTT PDF + ~200 past-question images | Real, exam-accurate content; offline authoring avoids the runtime-AI non-goal | — Pending |
| Source assets live in `content/raw/` | Single known drop location for the PDF and question images | — Pending |
| No auth in V1 | Single shared access keeps focus on the study loop | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-02 after Phase 1 (Persistence Foundation) completion*
