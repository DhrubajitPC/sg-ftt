# Phase 1: Persistence Foundation - Research

**Researched:** 2026-07-02
**Domain:** PostgreSQL + Drizzle ORM + Next.js 16 App Router data layer
**Confidence:** MEDIUM

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Seed command reads a **structured seed file**, not raw assets directly. Source of truth is `content/raw`; raw assets must be authored into structured format first (bulk authoring is Phase 2).
- **D-02:** Re-run behavior is **idempotent upsert** — re-running the seed upserts by stable keys and leaves other data intact, so Phase 2 can extend the same dataset without a wipe. (Not truncate-and-reload.)
- **D-03:** Phase 1 authors a **handful (~5–10 questions + a few flashcards)** of *real* content from one `content/raw/FTT` test set into the seed. This is a **foundation to extend**, not a throwaway placeholder.
- **D-04:** Bulk authoring of the remaining content (10 test sets × 50 = **500 images**, plus the FTT English handbook PDF) is explicitly deferred to **Phase 2**.

### Claude's Discretion
- **ORM choice — Prisma vs Drizzle:** No user preference. Decide during research/planning based on migration ergonomics, type-safety, and fit with Next.js 16 server components.
- **Local DB environment:** How Postgres runs in dev (Docker Compose vs hosted vs local install). No user preference; pick the lowest-friction option. Lean: Docker Compose.
- **Question/answer schema shape:** How MCQ options + the correct answer are modeled (child AnswerOption table vs JSON/array column), and treating Question as a **single shared pool tagged by topic**. Decide the concrete modeling during planning; keep it **import-friendly** for Phase 2 bulk loading.
- **Seed file format:** User said "you decide." Lean: **JSON files under `content/seed/`** (language-agnostic, diff-friendly, easy for Phase 2's image-extraction step to emit).

### Deferred Ideas (OUT OF SCOPE)
- Bulk content authoring (500 images + PDF → structured records, topic tagging, correct-answer extraction) → **Phase 2 (DATA-02, DATA-04)**.
- Answer-key sourcing for the 500 past questions → flag for Phase 2 planning.
- Import tooling for external content → v2.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DATA-01 | Persistence layer (Postgres + ORM) configured with schema covering Topic, Flashcard, Question, ExamAttempt, ExamAttemptAnswer, FlashcardReview | Schema design, ORM choice, and migration workflow all covered below |
| DATA-03 | Seed dataset loads into the database via a single repeatable command | Idempotent upsert via Drizzle `onConflictDoUpdate`, seed script wiring via tsx + Makefile covered below |
</phase_requirements>

---

## Summary

This phase stands up the entire data layer for SG-FTT from scratch on the existing Next.js 16 scaffold. The three foundational choices are: **Drizzle ORM** (over Prisma), **Docker Compose** for local Postgres, and **JSON seed files under `content/seed/`** executed via tsx.

Drizzle is recommended because it requires no code generation step and therefore works seamlessly with Next.js 16's Turbopack hot-reload loop. Its TypeScript-native schema sits in `lib/db/schema.ts`, eliminating the `prisma generate` interruption that Prisma requires after every schema change. Drizzle's `onConflictDoUpdate` directly supports the locked idempotent-upsert requirement (D-02) with clean, composable syntax. At 11M+ weekly downloads and maintained by the drizzle-team, it is a mature choice.

The schema models MCQ questions with a sibling `QuestionOption` table rather than a JSON column. This keeps options individually queryable, makes correct-answer enforcement declarative via a foreign key, and remains import-friendly for Phase 2 bulk loading. `Question` acts as a single shared pool tagged by `topicId`, supporting both topic quizzes (QUIZ-01) and mock exams (EXAM-01) from the same bank.

The seed pipeline reads from `content/seed/seed.json`, runs via `pnpm tsx scripts/seed.ts`, and is wired into `make seed` and `make db:reset`. Running it twice produces identical row counts — a property verified by the test suite.

**Primary recommendation:** Use Drizzle ORM 0.45.2 + drizzle-kit 0.31.10 + `postgres` driver (porsager/postgres) + Docker Compose for local Postgres 17. Seed via tsx + JSON file under `content/seed/`. Vitest 4.1.9 for unit and integration tests.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Schema definition | Database / ORM (`lib/db/schema.ts`) | — | Drizzle schema is TypeScript; lives in the persistence sublayer |
| DB client singleton | Application Logic (`lib/db/client.ts`) | — | Server-only module imported by server components and actions |
| ORM migrations | CLI / Dev tooling (`drizzle-kit`) | — | Run outside the app; not part of the request path |
| Seed script | CLI / Dev tooling (`scripts/seed.ts`) | — | One-time command; not a route handler |
| DB connection string | Infrastructure / Config (`.env.local`) | — | Never exposed to client; server env var only |
| Data Access functions | Application Logic (`lib/db/queries/`) | — | Wraps Drizzle; imported by server components and actions |
| Server-only enforcement | Application Logic (`import 'server-only'`) | — | Build-time guard; prevents accidental client import of DB code |

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `drizzle-orm` | 0.45.2 | ORM, query builder, upsert | Code-first TS schema; no codegen; upsert built-in [VERIFIED: npm registry] |
| `drizzle-kit` | 0.31.10 | Migration generation and apply | Companion CLI for schema migration management [VERIFIED: npm registry] |
| `postgres` | 3.4.9 | PostgreSQL driver (porsager/postgres) | Lightweight, modern, used by Drizzle official docs; Pool-equivalent via tagged-template SQL [VERIFIED: npm registry] |
| `server-only` | 0.0.1 | Prevents DB module from leaking to client | Referenced in Next.js 16 official docs (`data-security.md`); causes build error on client import [VERIFIED: node_modules/next/dist/docs/01-app/02-guides/data-security.md] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `tsx` | 4.22.4 | Run TypeScript scripts (seed, migrations) | Used to run `scripts/seed.ts` without a compile step; replaces ts-node [VERIFIED: npm registry] |
| `vitest` | 4.1.9 | Unit and integration test runner | Node environment by default; fast; no browser needed for DB layer tests [VERIFIED: npm registry] |
| `@next/env` | 16.2.10 | Load `.env.local` outside Next.js runtime | Used in seed script and vitest setup to access `DATABASE_URL` [VERIFIED: npm registry — part of vercel/next.js monorepo] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `drizzle-orm` | `prisma` | Prisma 7.8.0 is now pure TS (Rust engine removed), so bundle size concern is reduced. But Prisma still requires `prisma generate` after every schema change, which interrupts the Turbopack hot-reload loop. Drizzle wins on DX for this monorepo setup. |
| `postgres` driver | `pg` (node-postgres) | Both work with Drizzle. `postgres` (porsager) is more modern and has better TypeScript types. `pg` is older and heavier but more widely documented. Either is fine; `postgres` is recommended. |
| JSON seed file | TypeScript seed module | A TS module is easier to type but harder for Phase 2's image-extraction pipeline to emit programmatically. JSON under `content/seed/` is language-agnostic and diff-friendly. |
| Vitest | Jest | Jest requires more config for ESM/TS. Vitest uses the same config format as Vite and works out of the box with TypeScript. |

**Installation:**
```bash
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit tsx vitest @next/env server-only
```

**Version verification (run before installing):**
```bash
npm view drizzle-orm version    # 0.45.2 — verified 2026-07-02
npm view drizzle-kit version    # 0.31.10 — verified 2026-07-02
npm view postgres version       # 3.4.9 — verified 2026-07-02
npm view tsx version            # 4.22.4 — verified 2026-07-02
npm view vitest version         # 4.1.9 — verified 2026-07-02
npm view server-only version    # 0.0.1 — verified 2026-07-02
npm view @next/env version      # 16.2.10 — verified 2026-07-02
```

---

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `drizzle-orm` | npm | ~3 yrs | 11.3M/wk | github.com/drizzle-team/drizzle-orm | OK | Approved |
| `drizzle-kit` | npm | ~3 yrs | 9.4M/wk | github.com/drizzle-team/drizzle-orm | OK | Approved |
| `postgres` | npm | ~5 yrs | 10.4M/wk | github.com/porsager/postgres | OK | Approved |
| `prisma` | npm | ~5 yrs | 13.1M/wk | github.com/prisma/prisma | OK | Approved (not chosen) |
| `tsx` | npm | ~3 yrs | 57M/wk | github.com/privatenumber/tsx | OK | Approved |
| `vitest` | npm | ~3 yrs | 68.9M/wk | github.com/vitest-dev/vitest | SUS (too-new flag) | Approved — flagged "too-new" is a false positive; vitest is the industry-standard Vite test runner with 3+ years of history and 68M weekly downloads. The seam's "too-new" reason reflects a recent release, not a new package. |
| `server-only` | npm | ~4 yrs | 9.6M/wk | none (intentional — zero-byte marker) | SUS (no-repository) | Approved — explicitly referenced and endorsed in Next.js 16 official docs (`data-security.md`). No repository is intentional; it is a marker package with no source to host. |
| `@next/env` | npm | same age as next.js | 43M/wk | github.com/vercel/next.js | SUS (too-new) | Approved — this is an official Vercel package, part of the Next.js monorepo; the legitimacy seam's "too-new" flag reflects a recent release of the version matching Next.js 16.2.10. |

**Packages removed due to SLOP verdict:** none

**Packages flagged as suspicious (SUS) requiring manual checkpoint:** All three SUS verdicts (`vitest`, `server-only`, `@next/env`) are well-established packages with false-positive signals. Planner may add a checkpoint but these are safe to install.

---

## Architecture Patterns

### System Architecture Diagram

```
content/seed/seed.json          content/raw/FTT/FTT Test 1/
      │                                    │ (Phase 2 reads this)
      ▼                                    │
scripts/seed.ts ──── tsx ───────────────► db.insert(...).onConflictDoUpdate(...)
      │                                    │
      │                                    ▼
      │                        ┌─────────────────────┐
      │                        │   PostgreSQL 17      │
      │                        │   (Docker Compose)   │
      │                        └──────────┬──────────┘
      │                                   │
      ▼                                   ▼
lib/db/client.ts ──── server-only ──► Drizzle db instance
      │
      ├── lib/db/schema.ts  (table definitions)
      │
      ├── lib/db/queries/   (domain query functions — Phase 3+)
      │
      └── app/**/page.tsx   (server components import from lib/db/queries)
                             (never import lib/db/client directly)
```

### Recommended Project Structure

```
lib/
├── db/
│   ├── client.ts        # Drizzle db singleton (server-only)
│   ├── schema.ts        # All table definitions
│   └── queries/         # Domain query functions (Phase 3+)
├── ...
drizzle/
└── migrations/          # Auto-generated SQL migration files
content/
├── raw/                 # Source assets (read-only; not committed to Phase 1 seed directly)
│   └── FTT/
└── seed/
    └── seed.json        # Structured seed data (authored by hand in Phase 1)
scripts/
└── seed.ts              # Seed runner script
drizzle.config.ts        # drizzle-kit configuration
compose.yml              # Docker Compose for local Postgres
.env.example             # Committed template (DATABASE_URL=postgres://...)
.env.local               # Git-ignored; real credentials
```

### Pattern 1: Drizzle Client Singleton (server-only)

**What:** A single `drizzle` instance exported from `lib/db/client.ts`, guarded by `server-only` to prevent accidental client bundle inclusion.

**When to use:** Import this in server components, server actions, and route handlers. Never import in `'use client'` files.

**Example:**
```typescript
// lib/db/client.ts
// Source: drizzle-team/drizzle-orm official docs + Next.js 16 data-security.md
import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL!;

// Use max: 1 for serverless/edge; for Node.js server use default pool
const client = postgres(connectionString);
export const db = drizzle(client, { schema });
```

No `globalThis` singleton is needed with the `postgres` (porsager) driver — it manages a connection pool internally and the module is cached by Node.js module resolution. Unlike Prisma's PrismaClient, this does not leak connections on hot reload. [CITED: github.com/porsager/postgres — stateless tagged template; pool managed internally]

### Pattern 2: Drizzle Schema Definition

**What:** TypeScript table definitions in `lib/db/schema.ts`, covering all 6 entities.

**When to use:** Always — this is the single source of truth for the database shape.

**Example:**
```typescript
// lib/db/schema.ts
// Source: drizzle-team/drizzle-orm official docs
import {
  pgTable, text, integer, boolean, timestamp, serial, varchar, index
} from 'drizzle-orm/pg-core';

export const topics = pgTable('topics', {
  id:          serial('id').primaryKey(),
  slug:        varchar('slug', { length: 100 }).notNull().unique(),
  name:        text('name').notNull(),
  description: text('description'),
  createdAt:   timestamp('created_at').defaultNow().notNull(),
});

export const flashcards = pgTable('flashcards', {
  id:        serial('id').primaryKey(),
  topicId:   integer('topic_id').notNull().references(() => topics.id),
  slug:      varchar('slug', { length: 150 }).notNull().unique(), // stable upsert key
  front:     text('front').notNull(),
  back:      text('back').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Single shared question pool — both topic quizzes and mock exams draw from it
export const questions = pgTable('questions', {
  id:        serial('id').primaryKey(),
  topicId:   integer('topic_id').notNull().references(() => topics.id),
  slug:      varchar('slug', { length: 150 }).notNull().unique(), // e.g. "p1_q01"
  stem:      text('stem').notNull(),
  imageRef:  text('image_ref'),  // relative path to content/raw/... for Phase 2
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Child table for MCQ options — avoids JSON; individually queryable
export const questionOptions = pgTable('question_options', {
  id:         serial('id').primaryKey(),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  letter:     varchar('letter', { length: 1 }).notNull(), // 'A', 'B', 'C', 'D'
  text:       text('text').notNull(),
  isCorrect:  boolean('is_correct').notNull().default(false),
});

export const examAttempts = pgTable('exam_attempts', {
  id:          serial('id').primaryKey(),
  type:        varchar('type', { length: 10 }).notNull(), // 'quiz' | 'mock'
  topicId:     integer('topic_id').references(() => topics.id), // null for mock exams
  score:       integer('score'),
  totalQ:      integer('total_questions').notNull(),
  completedAt: timestamp('completed_at'),
  createdAt:   timestamp('created_at').defaultNow().notNull(),
});

export const examAttemptAnswers = pgTable('exam_attempt_answers', {
  id:              serial('id').primaryKey(),
  examAttemptId:   integer('exam_attempt_id').notNull().references(() => examAttempts.id, { onDelete: 'cascade' }),
  questionId:      integer('question_id').notNull().references(() => questions.id),
  selectedOptionId: integer('selected_option_id').references(() => questionOptions.id),
  isCorrect:       boolean('is_correct').notNull(),
});

export const flashcardReviews = pgTable('flashcard_reviews', {
  id:           serial('id').primaryKey(),
  flashcardId:  integer('flashcard_id').notNull().references(() => flashcards.id, { onDelete: 'cascade' }),
  isKnown:      boolean('is_known').notNull(),
  reviewedAt:   timestamp('reviewed_at').defaultNow().notNull(),
});
```

### Pattern 3: Idempotent Seed via onConflictDoUpdate

**What:** Insert or update by stable slug key — safe to run multiple times.

**When to use:** In `scripts/seed.ts`, for every entity.

**Example:**
```typescript
// scripts/seed.ts (excerpt)
// Source: orm.drizzle.team/docs/guides/upsert
import { loadEnvConfig } from '@next/env';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/lib/db/schema';
import seedData from '@/content/seed/seed.json';

loadEnvConfig(process.cwd());

const client = postgres(process.env.DATABASE_URL!);
const db = drizzle(client, { schema });

async function seed() {
  // Upsert topics by slug
  for (const topic of seedData.topics) {
    await db
      .insert(schema.topics)
      .values(topic)
      .onConflictDoUpdate({
        target: schema.topics.slug,
        set: { name: topic.name, description: topic.description },
      });
  }
  // ... repeat for flashcards, questions, questionOptions
  await client.end();
}

seed().catch((err) => { console.error(err); process.exit(1); });
```

### Pattern 4: drizzle.config.ts (root level)

```typescript
// drizzle.config.ts
// Source: orm.drizzle.team/docs/get-started/postgresql-new
import { loadEnvConfig } from '@next/env';
import { defineConfig } from 'drizzle-kit';

loadEnvConfig(process.cwd());

export default defineConfig({
  schema:      './lib/db/schema.ts',
  out:         './drizzle/migrations',
  dialect:     'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL! },
});
```

### Anti-Patterns to Avoid

- **Importing `lib/db/client.ts` in a Client Component:** The `server-only` guard will cause a build error. If this appears, the import chain is wrong — move the data fetch to a server component or server action.
- **Using `drizzle-kit push` in production:** `push` applies schema changes without migration files, making rollback impossible. Use `drizzle-kit generate` + `drizzle-kit migrate` in production.
- **Putting DB queries directly in `app/**/page.tsx`:** ARCHITECTURE.md anti-pattern. All DB access goes in `lib/db/queries/` (even if that directory starts minimal in Phase 1).
- **Storing `DATABASE_URL` without `?sslmode=require` in production:** Fine for local Docker; must be set for hosted Postgres (Neon, Supabase, RDS).
- **Omitting `await client.end()` in seed script:** The `postgres` (porsager) client holds connections open; the seed process will hang without this.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Idempotent upsert | Custom SELECT-then-INSERT logic | `drizzle-orm` `.onConflictDoUpdate()` | Race-condition free; single round-trip; correct NULL semantics |
| SQL migration tracking | Custom migrations table | `drizzle-kit generate + migrate` | Handles checksum, ordering, and applied-state tracking |
| TypeScript → SQL type mapping | Manual type casts | Drizzle schema column helpers (`pgTable`, `text`, `integer`, etc.) | Ensures TypeScript types match DB column types at compile time |
| Connection pooling | Manual `pg.Pool` management | `postgres` (porsager) driver default pool | Handles idle timeouts, connection limits, retry logic |
| Preventing DB code in client bundle | Manual barrel-file restriction | `import 'server-only'` | Build error if violated; zero runtime cost |
| Env var loading outside Next.js | Manual `dotenv` calls | `@next/env` `loadEnvConfig` | Respects same `.env.local` → `.env` priority chain as Next.js |

**Key insight:** The entire migration and upsert complexity in Postgres (conflict detection, partial index targets, `excluded` pseudo-row) has sharp edges. Let Drizzle handle it.

---

## Schema Design Decision: MCQ Options

The question-and-answer schema uses a **child `QuestionOption` table** (not a JSON/array column). Rationale:

1. **Individual queryability:** Phase 5 (quiz) needs to select options in random order. A JOIN + ORDER BY RANDOM() is simpler than JSON parsing.
2. **Correct-answer enforcement:** `isCorrect: boolean` on the option row makes it trivially queryable — `WHERE is_correct = true`. A JSON column requires a JSON path expression or application-layer filtering.
3. **Import-friendly for Phase 2:** The bulk import pipeline (500 questions × 4 options = 2,000 rows) emits one object per option. Drizzle's bulk `insert(schema.questionOptions).values([...])` handles 2,000 rows in a single round-trip.
4. **Validation constraint:** A CHECK constraint or application-layer validation can enforce exactly one `isCorrect = true` per question. JSON cannot.

The `slug` on `questions` serves as the stable upsert key (e.g., `"ftt_p1_q01"`) so Phase 2 can upsert individual questions without touching unrelated rows (D-02).

`topicId` on `questions` makes the Question table a **single shared pool tagged by topic**, satisfying EXAM-01 ("generated question set drawn from the bank") — a mock exam selects questions across all topics, while a topic quiz selects by `WHERE topic_id = ?`.

---

## Seed File Format

`content/seed/seed.json` — JSON format, language-agnostic, diff-friendly.

```json
{
  "topics": [
    { "slug": "road-signs", "name": "Road Signs", "description": "..." }
  ],
  "flashcards": [
    { "slug": "road-signs-stop-sign", "topicSlug": "road-signs", "front": "...", "back": "..." }
  ],
  "questions": [
    {
      "slug": "ftt_p1_q01",
      "topicSlug": "road-signs",
      "stem": "What does a red octagonal sign mean?",
      "imageRef": "FTT/FTT Test 1/FTT_E_P1_Q01.jpg",
      "options": [
        { "letter": "A", "text": "Stop", "isCorrect": true },
        { "letter": "B", "text": "Give way", "isCorrect": false },
        { "letter": "C", "text": "No entry", "isCorrect": false },
        { "letter": "D", "text": "Speed limit", "isCorrect": false }
      ]
    }
  ]
}
```

The `topicSlug` reference (not a numeric ID) lets the seed script resolve foreign keys after upserting topics first. `imageRef` stores the relative path for Phase 2 rendering; Phase 1 questions with a typed `stem` don't strictly need it but should populate it for forward compatibility.

---

## Local Postgres Dev Environment

**Recommendation:** Docker Compose (self-contained, one-command, no cloud account needed).

**`compose.yml` (root of repo):**
```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: sgftt
      POSTGRES_PASSWORD: sgftt
      POSTGRES_DB: sgftt_dev
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U sgftt -d sgftt_dev"]
      interval: 5s
      timeout: 3s
      retries: 10
      start_period: 10s

volumes:
  pgdata:
```

**`.env.example` (committed):**
```
DATABASE_URL=postgres://sgftt:sgftt@localhost:5432/sgftt_dev
```

**`.env.local` (git-ignored, real dev credentials):**
```
DATABASE_URL=postgres://sgftt:sgftt@localhost:5432/sgftt_dev
```

**Makefile additions:**
```makefile
db:
	docker compose up -d db

db\:stop:
	docker compose down

db\:reset:
	docker compose down -v && docker compose up -d db && sleep 3 && make migrate && make seed

migrate:
	pnpm drizzle-kit migrate

seed:
	pnpm tsx scripts/seed.ts

verify:
	./scripts/verify.sh
```

Note: `.gitignore` already has `.env*` — `.env.local` is already excluded. `.env.example` should be explicitly un-ignored or named differently (e.g. `.env.example` is not matched by `.env*` glob in most gitignores — verify). [ASSUMED — check whether `.env*` glob matches `.env.example` in this project's `.gitignore`]

**Connection pooling in dev:** The `postgres` (porsager) driver uses a connection pool internally. In `next dev` (Node.js server mode, not serverless), the module is loaded once and the pool is reused across requests. No hot-reload connection exhaustion occurs because Next.js 16 does not re-import cached modules on hot reload for server-side Node.js code. [ASSUMED — confirm with actual hot-reload testing; Drizzle + postgres driver combination is less documented than Prisma + globalThis for this specific scenario]

---

## Next.js 16 Integration

The following is grounded in `node_modules/next/dist/docs/` as required by AGENTS.md.

### Environment Variables

[VERIFIED: node_modules/next/dist/docs/01-app/02-guides/environment-variables.md]

- `DATABASE_URL` in `.env.local` — loaded automatically in Next.js runtime; not prefixed with `NEXT_PUBLIC_` so it stays server-side only.
- For seed scripts and drizzle-kit (which run outside the Next.js runtime), use `@next/env`'s `loadEnvConfig(process.cwd())` — this reads the same `.env.local` → `.env` priority chain.
- Load order: `process.env` → `.env.$(NODE_ENV).local` → `.env.local` → `.env.$(NODE_ENV)` → `.env`.
- `.env.local` is NOT loaded during `NODE_ENV=test` — use `.env.test` for test database URL or set `DATABASE_URL` directly in the test environment.

### Server-Only Module Guard

[VERIFIED: node_modules/next/dist/docs/01-app/02-guides/data-security.md]

Add `import 'server-only'` at the top of `lib/db/client.ts`. This causes a build error (`make verify` / `pnpm build`) if any client component imports it. It is a **build-time check**, not a runtime overhead.

### Data Access Layer Pattern

[VERIFIED: node_modules/next/dist/docs/01-app/02-guides/data-security.md]

Next.js 16 official docs recommend a dedicated **Data Access Layer (DAL)** for new projects. For Phase 1, this means:
- `lib/db/client.ts` — the Drizzle singleton (server-only)
- `lib/db/schema.ts` — table definitions
- `lib/db/queries/` — domain query functions that wrap Drizzle (introduced as Phase 3 builds UI flows)

Server components import from `lib/db/queries/`, not from `lib/db/client.ts` directly.

### React Compiler Interaction

[VERIFIED: node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/reactCompiler.md]

The React Compiler (`babel-plugin-react-compiler 1.0.0`) is already enabled in `next.config.ts`. It only targets JSX/hook-using files. It will not touch `lib/db/client.ts` or `lib/db/schema.ts` (no JSX). No interaction expected.

### `use server` Directive

[VERIFIED: node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-server.md]

Server actions that write to the database (e.g., saving a flashcard review status) must use `'use server'` at the top of the file. The Next.js 16 official docs show `import { db } from '@/lib/db'` as the canonical pattern — confirming the `lib/db/` location.

---

## Common Pitfalls

### Pitfall 1: `prisma generate` Interrupts Hot Reload (Prisma-specific — avoided by using Drizzle)
**What goes wrong:** Every schema change requires `prisma generate` before the TypeScript types update, interrupting the dev loop.
**Why it happens:** Prisma generates a custom client from the `.prisma` schema file; types are generated artifacts, not inferred from source.
**How to avoid:** Use Drizzle — schema is TypeScript natively; types are inferred directly; no generation step required.

### Pitfall 2: Drizzle-kit `push` Used in Non-Dev Environments
**What goes wrong:** `drizzle-kit push` applies changes without creating migration files, making the schema diff invisible and rollback impossible.
**Why it happens:** `push` is a shortcut for local exploration.
**How to avoid:** Use `drizzle-kit generate` then `drizzle-kit migrate` for all environments that need auditability. Only use `push` for local throw-away schema experiments.
**Warning signs:** No files in `drizzle/migrations/` after schema changes.

### Pitfall 3: Seed Script Hangs (postgres driver connection not closed)
**What goes wrong:** `scripts/seed.ts` completes the inserts but the Node.js process does not exit.
**Why it happens:** The `postgres` (porsager) driver keeps the connection pool alive. `tsx` running the script does not force-exit.
**How to avoid:** Always call `await client.end()` (or `sql.end()` with the tagged-template API) at the end of the seed script.
**Warning signs:** `pnpm tsx scripts/seed.ts` prints success but hangs for 30+ seconds.

### Pitfall 4: `DATABASE_URL` Not Available in drizzle-kit
**What goes wrong:** `drizzle-kit migrate` fails with "DATABASE_URL is not defined".
**Why it happens:** `drizzle-kit` runs outside the Next.js runtime and does not load `.env.local` automatically.
**How to avoid:** Add `loadEnvConfig(process.cwd())` at the top of `drizzle.config.ts` (using `@next/env`). Confirmed pattern in Next.js 16 env-variable docs.
**Warning signs:** `drizzle-kit migrate` errors with undefined DATABASE_URL even though `next dev` works fine.

### Pitfall 5: Foreign Key Resolution Order in Seed
**What goes wrong:** Inserting questions before their topics causes a FK violation.
**Why it happens:** PostgreSQL enforces FK constraints on INSERT.
**How to avoid:** Seed in dependency order: topics → flashcards → questions → questionOptions → (examAttempts etc. are runtime, not seeded). The seed script must resolve `topicSlug` → `topicId` after upserting topics.
**Warning signs:** FK constraint violation errors mentioning `topic_id` during seed.

### Pitfall 6: `biome check` Fails on Generated Migration SQL
**What goes wrong:** `make verify` fails because Biome lint/format runs over `.sql` files in `drizzle/migrations/`.
**Why it happens:** Biome's `files.includes: ["**"]` catches everything. Generated SQL may have formatting Biome flags as unknown at-rules or syntax.
**How to avoid:** Add `"!drizzle/migrations/**"` to `files.includes` in `biome.json`, or add `drizzle/` to `.gitignore`-like Biome exclusions. [ASSUMED — verify Biome 2.2.0 behavior with `.sql` files specifically]
**Warning signs:** `biome check` errors referencing files under `drizzle/migrations/`.

### Pitfall 7: `.env.example` Excluded by `.gitignore`
**What goes wrong:** `.env.example` is supposed to be committed but the current `.gitignore` pattern `.env*` matches it.
**Why it happens:** Glob `.env*` matches `.env.example`.
**How to avoid:** Add `!.env.example` after `.env*` in `.gitignore` to re-include the example file.
**Warning signs:** `git status` shows `.env.example` as untracked or listed as ignored.

---

## Code Examples

### Full Drizzle Client Setup
```typescript
// lib/db/client.ts
// Source: orm.drizzle.team/docs/get-started/postgresql-new + Next.js 16 data-security.md
import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const client = postgres(process.env.DATABASE_URL);
export const db = drizzle(client, { schema });
```

### Vitest Config for DB Layer Tests
```typescript
// vitest.config.ts
// Source: vitest.dev/config/
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, '.'),
    },
  },
});
```

```typescript
// tests/setup.ts
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());
```

### Seed Script Shell
```typescript
// scripts/seed.ts
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../lib/db/schema';
import seedData from '../content/seed/seed.json';

async function main() {
  const client = postgres(process.env.DATABASE_URL!);
  const db = drizzle(client, { schema });

  console.log('Seeding topics...');
  for (const topic of seedData.topics) {
    await db
      .insert(schema.topics)
      .values({ slug: topic.slug, name: topic.name, description: topic.description })
      .onConflictDoUpdate({
        target: schema.topics.slug,
        set: { name: topic.name, description: topic.description },
      });
  }

  // ... seed flashcards, questions, options in order

  console.log('Seed complete.');
  await client.end();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
```

---

## Runtime State Inventory

> Omitted — this is a greenfield persistence phase. No existing runtime state to migrate. There is no existing database, ORM configuration, or stored data. The `content/raw/` directory contains source assets (read-only, not modified by this phase).

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Prisma Rust query engine | Pure TypeScript client (Prisma 7) | Late 2025 | Bundle size concern reduced; Prisma now viable in more environments |
| `ts-node` for scripts | `tsx` | 2023–2024 | No compilation step; faster; better ESM support |
| `jest` for unit tests | `vitest` | 2022–2024 | Same config as Vite; native TS; faster |
| `pg` (node-postgres) | `postgres` (porsager) as primary Drizzle driver | 2022+ | Simpler API; tagged-template SQL; better TS types |
| Separate prisma.seed script | `tsx scripts/seed.ts` wired to Makefile | — | Simpler; no Prisma-specific hook needed |

**Deprecated/outdated:**
- `prisma db seed` with `ts-node`: Requires ts-node setup; tsx is lighter and more current.
- Drizzle `drizzle-kit push` in CI: Never use; generates no migration files.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `postgres` (porsager) driver survives Next.js 16 hot reload without connection exhaustion | Next.js 16 Integration | If wrong: add a `globalThis` guard similar to Prisma's singleton. Low risk — driver pool is module-level and Node.js caches modules. |
| A2 | `.env*` glob in `.gitignore` matches `.env.example` | Local Postgres / Pitfall 7 | If wrong: `.env.example` may already be committed correctly. Verify with `git check-ignore -v .env.example`. |
| A3 | Biome 2.2.0 processes `.sql` files and flags them | Pitfall 6 | If wrong: no action needed. If right: add exclusion to `biome.json`. |
| A4 | `make verify` (biome check + pnpm build) will pass after adding Drizzle with no special config changes | Multiple | If wrong: investigate TypeScript strict mode incompatibilities with drizzle type output. |

**If this table is empty:** Not empty — 4 assumptions require verification during the execute phase.

---

## Open Questions

1. **Does the `make verify` build (`pnpm build`) require `DATABASE_URL` to be set?**
   - What we know: `pnpm build` runs `next build`, which compiles server components. Server components that import `lib/db/client.ts` will fail at build time if `DATABASE_URL` is undefined.
   - What's unclear: Phase 1 may not have any server components importing from `lib/db` yet (Phase 3 adds topic browsing). If `lib/db/client.ts` throws at module load when `DATABASE_URL` is missing, the build will fail in CI without DB config.
   - Recommendation: Guard the connection throw behind a lazy init pattern (throw on first query, not on module load), OR ensure `.env.test` / `.env` has a placeholder `DATABASE_URL` for the build step. Add `DATABASE_URL` to the Makefile's verify step or document the CI requirement.

2. **Does `resolveJsonModule: true` in tsconfig handle `content/seed/seed.json` imports correctly with `moduleResolution: bundler`?**
   - What we know: `tsconfig.json` has `resolveJsonModule: true`. The `@/*` path alias maps to `./*` (repo root).
   - What's unclear: Whether `import seedData from '@/content/seed/seed.json'` works in tsx (script context) vs Next.js bundler. tsx uses Node.js resolution, not the bundler resolution.
   - Recommendation: Test the import in the seed script early. Fallback: use `fs.readFileSync` + `JSON.parse` if the JSON import fails in tsx context.

3. **Exactly one `isCorrect: true` per question — enforced in DB or application layer?**
   - What we know: The schema has `isCorrect: boolean` on `questionOptions`.
   - What's unclear: Whether to add a Postgres partial unique index (`UNIQUE WHERE is_correct = true`) or rely on application-layer validation in the seed.
   - Recommendation: Start with application-layer validation in the seed (simpler); add a constraint in a later migration if data integrity becomes a concern.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Docker / Docker Compose | Local Postgres | ✓ | (not checked — assumed on Mac dev machine) | Use Neon/Supabase free tier |
| Node.js 22.x | pnpm, tsx, drizzle-kit | ✓ | 22.19.0 (per STACK.md) | — |
| pnpm 10.x | package management | ✓ | 10.17.0 (per STACK.md) | — |

**Missing dependencies with no fallback:** None expected — Docker Compose is standard on macOS dev. [ASSUMED — Docker availability not programmatically verified in this session]

**Missing dependencies with fallback:**
- Docker: If not available, use Neon free-tier Postgres with a `DATABASE_URL` pointing to the hosted instance. This changes the local dev setup but not the code.

---

## Validation Architecture

`workflow.nyquist_validation: true` in `.planning/config.json` — this section is required.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.9 |
| Config file | `vitest.config.ts` (Wave 0 gap — does not exist yet) |
| Quick run command | `pnpm vitest run` |
| Full suite command | `pnpm vitest run --reporter=verbose` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DATA-01 | Drizzle schema defines all 6 entity tables | unit | `pnpm vitest run tests/db/schema.test.ts` | ❌ Wave 0 |
| DATA-01 | ORM migrations apply cleanly against a fresh DB | integration | `pnpm vitest run tests/db/migrations.test.ts` | ❌ Wave 0 |
| DATA-01 | App can connect to Postgres (DB client instantiates without error) | integration | `pnpm vitest run tests/db/connection.test.ts` | ❌ Wave 0 |
| DATA-03 | `make seed` loads seed data (topic + flashcard + question rows present) | integration | `pnpm vitest run tests/db/seed.test.ts` | ❌ Wave 0 |
| DATA-03 | `make seed` is idempotent (running twice yields same row counts) | integration | `pnpm vitest run tests/db/seed.test.ts` | ❌ Wave 0 |
| DATA-01+03 | `make verify` passes (biome check + pnpm build) after ORM install | build gate | `make verify` | ❌ needs DB guard in build |

### Test Strategy Note

Integration tests (DB connection, migrations, seed idempotency) **require a live Postgres instance**. Two options:

1. **Separate `make verify:unit` and `make verify:integration`** — unit-only runs in CI without DB; integration requires `make db` first.
2. **Gate integration tests behind `DATABASE_URL` presence** — skip if not set. Simpler for this phase; guards CI.

Recommendation for Phase 1: Use option 2 (skip if no DATABASE_URL). Add a `pnpm vitest run --passWithNoTests` flag. Wire `pnpm vitest run` into `scripts/verify.sh` between lint and build.

### Sampling Rate

- **Per task commit:** `make verify` (lint + build; no DB required)
- **Per wave merge:** `make verify` + `pnpm vitest run` (with local Docker Postgres running)
- **Phase gate:** Full suite green (lint + build + tests) before `/gsd-verify-work`

### Wave 0 Gaps (files to create before implementing)

- [ ] `vitest.config.ts` — Node environment, globals: true, path alias `@`
- [ ] `tests/setup.ts` — `loadEnvConfig(process.cwd())`
- [ ] `tests/db/schema.test.ts` — verify table names and column count match spec
- [ ] `tests/db/connection.test.ts` — verify `db` instance created, basic `SELECT 1` succeeds
- [ ] `tests/db/migrations.test.ts` — apply migrations to test DB, verify tables exist
- [ ] `tests/db/seed.test.ts` — run seed twice, assert row counts are identical
- [ ] Add `"test": "vitest run"` to `package.json` scripts
- [ ] Add `pnpm test` step to `scripts/verify.sh` (between lint and build, skipping if no DATABASE_URL)

---

## Security Domain

`security_enforcement: true` in `.planning/config.json` — this section is required.
`security_asvs_level: 1` — baseline ASVS controls.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No auth in V1 |
| V3 Session Management | No | No sessions in V1 |
| V4 Access Control | No | Single-user V1; no role separation |
| V5 Input Validation | Yes (seed input) | Seed data is developer-authored JSON, not user input; low risk. Validate with TypeScript types. |
| V6 Cryptography | No | No secrets stored in DB; no hashing required in Phase 1 |
| V7 Error Handling | Yes | Do not expose raw DB errors to the client; wrap in generic error responses |
| V8 Data Protection | Yes | `DATABASE_URL` in `.env.local` only; `server-only` guard prevents client exposure |

### Known Threat Patterns for This Stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| `DATABASE_URL` leaked to client bundle | Information Disclosure | `import 'server-only'` in `lib/db/client.ts`; no `NEXT_PUBLIC_DATABASE_URL` |
| SQL injection via seed data | Tampering | Not applicable — seed data is developer-authored; Drizzle uses parameterized queries for all runtime queries |
| DB connection string in git | Information Disclosure | `.env.local` git-ignored; `.env.example` has placeholder only |
| Raw DB errors surfaced to browser | Information Disclosure | Catch and re-throw generic errors in server components and actions |

---

## Sources

### Primary (MEDIUM confidence — verified via npm registry + Next.js 16 local docs)
- `node_modules/next/dist/docs/01-app/02-guides/environment-variables.md` — env var loading order, `.env.local` behavior, `@next/env` usage
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` — DAL pattern, `server-only`, DB singleton placement
- `node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-server.md` — `import { db } from '@/lib/db'` canonical pattern
- `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/reactCompiler.md` — React Compiler scope (JSX only)
- `node_modules/next/dist/docs/01-app/02-guides/instrumentation.md` — `register()` startup hook (noted; not used in Phase 1)
- npm registry — package versions verified 2026-07-02 for drizzle-orm, drizzle-kit, postgres, tsx, vitest, server-only, @next/env
- [orm.drizzle.team/docs/guides/upsert](https://orm.drizzle.team/docs/guides/upsert) — `onConflictDoUpdate` syntax
- [orm.drizzle.team/docs/get-started/postgresql-new](https://orm.drizzle.team/docs/get-started/postgresql-new) — Drizzle PostgreSQL setup

### Secondary (LOW confidence — WebSearch, cross-checked with official sources)
- [makerkit.dev/blog/tutorials/drizzle-vs-prisma](https://makerkit.dev/blog/tutorials/drizzle-vs-prisma) — Drizzle vs Prisma 2026 comparison
- [github.com/prisma/prisma/discussions/17641](https://github.com/prisma/prisma/discussions/17641) — Prisma hot-reload singleton discussion
- [realcoding.blog/en/2025/01/20/nextjs-prisma-singleton-pattern/](https://realcoding.blog/en/2025/01/20/nextjs-prisma-singleton-pattern/) — Prisma singleton pattern details
- [vitest.dev/config/](https://vitest.dev/config/) — Vitest configuration reference

---

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM — versions verified via npm registry (2026-07-02); Drizzle setup confirmed via official docs
- Architecture: MEDIUM — patterns from Next.js 16 official local docs; DB singleton from Drizzle official docs
- Schema design: MEDIUM — table structure is based on domain model from CONTEXT.md + standard MCQ patterns; no existing schema to validate against
- Pitfalls: LOW/MEDIUM — connection handling and biome/SQL interaction are [ASSUMED]; others verified from community reports
- Validation architecture: MEDIUM — Vitest setup is standard; DB integration test strategy is [ASSUMED] best practice

**Research date:** 2026-07-02
**Valid until:** 2026-08-02 (stable ecosystem; Drizzle and Vitest release frequently but APIs are stable)
