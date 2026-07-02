# Walking Skeleton — SG-FTT

**Phase:** 1 (Persistence Foundation)
**Generated:** 2026-07-02

## Capability Proven End-to-End

A single command loads real FTT content into a live Postgres database, and a passing Vitest integration test reads those rows back — proving the schema → migrate → seed → query data pipeline works end-to-end, with `make verify` green.

> Scope note: Phase 1's locked boundary (CONTEXT.md) is **persistence only — NO UI**. UI starts in Phase 3. This walking skeleton is therefore the thinnest *end-to-end data* slice, not a UI+deploy slice. No routes, pages, or public deployment are in scope for Phase 1.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js 16.2.10 App Router (existing scaffold) | Already scaffolded; Phase 1 adds the data layer only, does not re-scaffold. Framework docs live in `node_modules/next/dist/docs/` (diverges from common knowledge per AGENTS.md). |
| ORM | Drizzle 0.45.2 + drizzle-kit 0.31.10 | Code-first TS schema, no codegen step (works with Turbopack hot reload); `onConflictDoUpdate` supports the locked idempotent-upsert requirement (D-02). CONTEXT left ORM to research; research chose Drizzle over Prisma. |
| DB driver | `postgres` (porsager) 3.4.9 | Modern tagged-template driver; internal pool; no globalThis singleton needed. |
| Local DB | Docker Compose Postgres 17 (`compose.yml`, `make db`) | Self-contained, one-command local DB, no cloud account. Fallback: hosted Neon/Supabase with the same `DATABASE_URL` contract. |
| Migrations | `drizzle-kit generate` + `migrate` (versioned SQL under `drizzle/migrations/`) | Auditable, reviewable, rollback-capable. `drizzle-kit push` is prohibited (RESEARCH.md Pitfall 2). |
| DB client | `lib/db/client.ts`, `import 'server-only'`, lazy connect | Build-time guard against client-bundle leak (Next.js 16 `data-security.md`); lazy connect so `pnpm build` passes without `DATABASE_URL`. |
| Seed format | JSON at `content/seed/seed.json`, run via `pnpm tsx scripts/seed.ts` | Language-agnostic, diff-friendly, easy for Phase 2's image-extraction step to emit (D-01). Idempotent upsert by stable `slug` (D-02). |
| Env contract | `DATABASE_URL` in git-ignored `.env.local`; placeholder in committed `.env.example` | Server-only secret; `.gitignore` `!.env.example` negation commits only the template (RESEARCH.md Pitfall 7). |
| Test runner | Vitest 4.1.9 (Node env) | Native TS, same config style as Vite; integration tests gated behind `DATABASE_URL` so CI stays green without a DB. |
| Directory layout | `lib/db/` (schema + client + future `queries/`), `scripts/`, `content/seed/`, `content/raw/` (read-only source), `drizzle/migrations/`, `tests/db/` | Domain/data logic in `lib/`, out of `app/*/page.tsx` (ARCHITECTURE.md anti-pattern). |

## Schema Contract (built on by all later phases)

Six domain entities + one child table (7 physical tables). `Question` is a **single shared pool tagged by `topicId`** — topic quizzes (Phase 5) filter by topic; mock exams (Phase 7) draw across the pool. MCQ options are a child `question_options` table with an `isCorrect` boolean (not JSON).

| TS export | SQL table | Role |
|---|---|---|
| `topics` | `topics` | FTT syllabus topics (slug upsert key) |
| `flashcards` | `flashcards` | Study cards, FK → topics (slug upsert key) |
| `questions` | `questions` | Shared MCQ pool, FK → topics (slug upsert key, `imageRef` for Phase 2) |
| `questionOptions` | `question_options` | MCQ options, FK → questions (cascade), `isCorrect` answer key |
| `examAttempts` | `exam_attempts` | Quiz/mock attempt records (`topicId` null for mock) |
| `examAttemptAnswers` | `exam_attempt_answers` | Per-question outcomes, FK → attempts (cascade) + questions |
| `flashcardReviews` | `flashcard_reviews` | known/not-known marks, FK → flashcards (cascade) |

## Stack Touched in Phase 1

- [x] Project scaffold extended (Drizzle/Postgres/Vitest/tsx installed; test runner wired into `make verify`)
- [x] Database — real schema applied via migrations (real write via `make seed`; real read via integration test)
- [ ] Routing — **out of scope** (Phase 3)
- [ ] UI — **out of scope** (Phase 3)
- [ ] Public deployment — **out of scope** (persistence-only phase; documented local full-stack run: `make db` → `make migrate` → `make seed` → `pnpm vitest run`)

## Out of Scope (Deferred to Later Slices)

- Any user-facing UI, routes, or pages — Phase 3 (Topic Browsing) onward.
- Bulk content authoring: all 500 question images + the FTT handbook PDF → structured records — **Phase 2** (DATA-02, DATA-04).
- Answer-key sourcing for the full 500 questions — Phase 2 concern (Phase 1 hand-sets answers for ~5-10 questions only).
- Import tooling for external content — v2.
- Auth / user accounts — not in V1.
- `lib/db/queries/` domain query functions — introduced as Phase 3 builds UI flows.

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without altering its architectural decisions:

- **Phase 2:** Author the full FTT content bank (500 questions + PDF) into `content/seed/`; the Phase 1 `make seed` command loads it via the same idempotent upsert.
- **Phase 3:** Topic browsing UI reading `topics` via `lib/db/queries/`.
- **Phase 4:** Flashcard study UI writing `flashcard_reviews`.
- **Phase 5:** Topic quiz drawing `questions WHERE topic_id = ?`; scoring in `lib/`.
- **Phase 6:** Quiz mistake review from attempt answers.
- **Phase 7:** Mock exam drawing across the shared `questions` pool; generation + scoring in `lib/`.
- **Phase 8:** Exam mistake review.
- **Phase 9:** Progress + weak-topic aggregation from `exam_attempts` / `exam_attempt_answers`.
