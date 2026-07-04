# Phase 2: Content Bank Authoring - Pattern Map

**Mapped:** 2026-07-02
**Files analyzed:** 8 (3 modified, 3 new tests, 2+ new data files)
**Analogs found:** 8 / 8

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `scripts/seed.ts` (modified) | script/utility | CRUD | `scripts/seed.ts` (self) | exact |
| `tests/db/seed.test.ts` (modified) | test/integration | CRUD | `tests/db/seed.test.ts` (self) | exact |
| `compose.yml` (modified) | config | config | `compose.yml` (self) | exact |
| `tests/seed/validate.test.ts` | test/unit | validation (no DB) | `tests/db/schema.test.ts` | role-match |
| `tests/seed/topics.test.ts` | test/unit | validation (no DB) | `tests/db/schema.test.ts` | role-match |
| `content/seed/topics.json` | data/seed | static data | `content/seed/seed.json` | structural |
| `content/seed/questions-test1..10.json` | data/seed | static data | `content/seed/seed.json` | structural |
| `content/seed/flashcards.json` | data/seed | static data | `content/seed/seed.json` | structural |

## Pattern Assignments

### `scripts/seed.ts` (modified, CRUD — glob + transaction)

**Analog:** `scripts/seed.ts` (self — current state)

The existing seed script reads a single file via `readFileSync`. The modification is two-fold:

**1. Directory glob pattern** (replaces lines 96-104):

Replace single-file read:
```typescript
// FROM (lines 96-101):
const seedPath = resolve(process.cwd(), "content/seed/seed.json");
const seedData: SeedData = JSON.parse(
  readFileSync(seedPath, "utf-8"),
) as SeedData;
```

WITH glob + merge pattern (import `readdirSync`, `join` from `node:path`):
```typescript
// TO — glob all content/seed/*.json, merge into single SeedData
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";

const seedDir = resolve(process.cwd(), "content/seed");
const seedFiles = readdirSync(seedDir).filter((f) => f.endsWith(".json"));

const merged: SeedData = { topics: [], flashcards: [], questions: [] };
for (const file of seedFiles.sort()) {
  const filePath = join(seedDir, file);
  const data: SeedData = JSON.parse(readFileSync(filePath, "utf-8")) as SeedData;
  merged.topics.push(...data.topics);
  merged.flashcards.push(...data.flashcards);
  merged.questions.push(...data.questions);
}
```

**2. Transaction wrapping** (wraps lines 109-215):

The current try/finally block has individual upsert calls with no transaction. The postgres.js driver (already imported) supports `client.begin()` or Drizzle's `db.transaction()`.

```typescript
// Import transaction helper (add to imports):
// No new import needed — postgres client supports .begin() or use db.transaction()

// Wrap the existing upsert loop (lines 109-215) in a transaction:
try {
  await db.transaction(async (tx) => {
    // 1. Upsert topics by slug
    for (const topic of seedData.topics) {
      await tx
        .insert(schema.topics)
        .values({ ... })
        .onConflictDoUpdate({ ... });
    }
    // 2. Build topicSlug map
    // ... (use tx instead of db)
    // 3. Upsert flashcards
    // ... (use tx instead of db)
    // 4. Upsert questions + options
    // ... (use tx instead of db)
  });
  console.log("Seed completed successfully.");
} finally {
  await client.end();
}
```

**Imports pattern** (lines 1-34):
```typescript
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "../lib/db/schema";
```

**Type definitions** (lines 38-70) — keep as-is; these are the locked seed data shapes.

**Error handling pattern** (lines 227-234):
```typescript
void seed().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : "Unknown error";
  console.error("Seed failed:", message);
  process.exit(1);
});
```

---

### `tests/db/seed.test.ts` (modified, integration test — CRUD idempotency)

**Analog:** `tests/db/seed.test.ts` (self — current state)

**Extension pattern** — add `question_options` to the idempotency check (alongside existing topics, flashcards, questions checks in the "idempotency" test):

```typescript
// Within the "seed is idempotent" test (line 45), ADD beforeTopics for question_options:

it("seed is idempotent — row counts unchanged on second run", async () => {
  const beforeTopics = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM topics`,
  );
  const beforeFlashcards = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM flashcards`,
  );
  const beforeQuestions = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM questions`,
  );
  const beforeOptions = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM question_options`,  // NEW
  );

  execSync("pnpm tsx scripts/seed.ts", { stdio: "pipe" });

  const afterTopics = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM topics`,
  );
  const afterFlashcards = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM flashcards`,
  );
  const afterQuestions = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM questions`,
  );
  const afterOptions = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM question_options`,  // NEW
  );

  expect(Number(afterTopics[0].count)).toBe(Number(beforeTopics[0].count));
  expect(Number(afterFlashcards[0].count)).toBe(Number(beforeFlashcards[0].count));
  expect(Number(afterQuestions[0].count)).toBe(Number(beforeQuestions[0].count));
  expect(Number(afterOptions[0].count)).toBe(Number(beforeOptions[0].count));  // NEW
});
```

**Existing patterns to keep** (the rest of the file):

**Imports** (lines 1-14):
```typescript
import { execSync } from "node:child_process";
import { sql } from "drizzle-orm";

const hasDB = !!process.env.DATABASE_URL;

describe.skipIf(!hasDB)("DB seed", () => {
```

**DB connection pattern** (lines 17-23):
```typescript
  let db: Awaited<typeof import("@/lib/db/client")>["db"];

  beforeAll(async () => {
    const client = await import("@/lib/db/client");
    db = client.db;
  });
```

**COUNT query pattern** (lines 24-28):
```typescript
  const result = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM topics`,
  );
  expect(Number(result[0].count)).toBeGreaterThan(0);
```

---

### `tests/seed/validate.test.ts` (NEW — unit test, no DB)

**Analog:** `tests/db/schema.test.ts` — same role (unit test, zero DB dependency), same structure (describe/it, static assertions). This is the closest pattern because both are pure-TypeScript tests that operate on static data without needing a database connection.

**Pattern to follow:**

**Imports pattern** (`tests/db/schema.test.ts` lines 1-8):
```typescript
import { getTableName } from "drizzle-orm";
import * as schema from "@/lib/db/schema";
```

For the validate test, analog becomes:
```typescript
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
```

**No DB guard pattern** — unlike integration tests, unit tests do NOT use `describe.skipIf(!hasDB)`. Straight `describe("...", () => { ... })` (matching `schema.test.ts`).

**Test structure pattern** (`schema.test.ts` lines 11-51):
```typescript
describe("Test group name", () => {
  it("should validate specific condition", () => {
    // synchronous assertion, no async needed
    expect(condition).toBe(expected);
  });
});
```

**Validation tests to write:**
- Every question has `options` array with non-empty `letter`/`text`
- Exactly one option per question has `isCorrect === true`
- All `topicSlug` values resolve to a defined topic
- All slugs are unique across questions and across flashcards
- No duplicate `letter` values within a single question
- All required fields (`slug`, `topicSlug`, `stem`, `options` for questions; `slug`, `topicSlug`, `front`, `back` for flashcards; `slug`, `name` for topics) are present

---

### `tests/seed/topics.test.ts` (NEW — unit test, topicSlug verification)

**Analog:** `tests/db/schema.test.ts` — same role (unit test, no DB dependency).

**Pattern to follow:**

Same structural pattern as validate test:
```typescript
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";

describe("Seed data — topic mapping", () => {
  it("every question's topicSlug resolves to a defined topic", () => {
    // Read all seed JSON files
    // Collect all topic slugs from topics[]
    // Assert that every question.topicSlug and flashcard.topicSlug exists in the topic set
  });

  it("topics.json defines at least one topic", () => {
    // Assert topics array is non-empty
  });
});
```

No DB guard needed — `describe("...")` (not `describe.skipIf`), matching `schema.test.ts`.

---

### `compose.yml` (modified — config)

**Analog:** `compose.yml` (self)

**Change pattern:** single-line image reference change:
```yaml
# FROM:
    image: postgres:17

# TO:
    image: postgres:16
```

The rest of the compose file (environment, ports, volumes, healthcheck) stays unchanged.

---

### `content/seed/topics.json` (NEW — static data)

**Analog:** `content/seed/seed.json` (lines 1-7) — the `topics` array shape.

**Follow this pattern:**
```json
{
  "topics": [
    {
      "slug": "topic-slug",
      "name": "Topic Display Name",
      "description": "Description of what this topic covers (optional but recommended)"
    }
  ],
  "flashcards": [],
  "questions": []
}
```

Each topic is authored from the handbook's chapter/section structure (D-03). Slugs are stable upsert keys.

---

### `content/seed/questions-test1.json` through `questions-test10.json` (NEW — static data)

**Analog:** `content/seed/seed.json` (lines 29-237) — the `questions` array shape.

**Follow this pattern** (from `seed.json` lines 29-50):
```json
{
  "topics": [],
  "flashcards": [],
  "questions": [
    {
      "slug": "ftt_p1_q01",
      "topicSlug": "topic-slug",
      "stem": "The question stem text",
      "imageRef": "FTT/FTT Test 1/FTT_E_P1_Q01.jpg",
      "options": [
        { "letter": "A", "text": "Option text", "isCorrect": true },
        { "letter": "B", "text": "Option text", "isCorrect": false },
        { "letter": "C", "text": "Option text", "isCorrect": false }
      ]
    }
  ]
}
```

Key constraints to follow:
- `slug` format: `ftt_p{set}_q{nn}` (padded 2-digit set and question number)
- `imageRef` format: `FTT/FTT Test {set}/FTT_E_P{set}_Q{nn}.jpg`
- Exactly one option with `isCorrect: true` (validated in tests)
- `topicSlug` must be drawn from the topic manifest

---

### `content/seed/flashcards.json` (NEW — static data)

**Analog:** `content/seed/seed.json` (lines 8-27) — the `flashcards` array shape.

**Follow this pattern** (from `seed.json` lines 8-27):
```json
{
  "topics": [],
  "flashcards": [
    {
      "slug": "topic-slug-card-name",
      "topicSlug": "topic-slug",
      "front": "Question or prompt for recall",
      "back": "Answer with supporting detail from the handbook"
    }
  ],
  "questions": []
}
```

Key conventions:
- `front` is a question or fill-in-the-blank testing recall
- `back` is the answer with supporting detail from the handbook
- `slug` is unique and stable (the upsert key)
- `topicSlug` must resolve to a topic in the manifest

---

## Shared Patterns

### DB Integration Test Pattern
**Source:** `tests/db/connection.test.ts` (lines 1-26), `tests/db/migrations.test.ts` (lines 1-43), `tests/db/seed.test.ts` (lines 1-79)
**Apply to:** `tests/db/seed.test.ts` (already follows this pattern)

```typescript
import { sql } from "drizzle-orm";

const hasDB = !!process.env.DATABASE_URL;

describe.skipIf(!hasDB)("Test suite name", () => {
  let db: Awaited<typeof import("@/lib/db/client")>["db"];

  beforeAll(async () => {
    const client = await import("@/lib/db/client");
    db = client.db;
  });

  it("does something with the database", async () => {
    const result = await db.execute(sql`SELECT COUNT(*)::int AS count FROM table`);
    expect(Number(result[0].count)).toBeGreaterThan(0);
  });
});
```

### Pure TypeScript Unit Test Pattern (no DB)
**Source:** `tests/db/schema.test.ts` (lines 1-51)
**Apply to:** `tests/seed/validate.test.ts`, `tests/seed/topics.test.ts`

```typescript
import { /* static imports only */ } from "...";

describe("Test group name", () => {
  it("asserts something", () => {
    // synchronous assertions
    expect(value).toBe(expected);
  });
});
```

Key distinction from integration tests:
- No `DATABASE_URL` guard
- No `describe.skipIf`
- No dynamic imports of `@/lib/db/client`
- Operate on static JSON data parsed from filesystem

### Seed JSON Shape (locked Phase 1 format)
**Source:** `content/seed/seed.json` (entire file, 237 lines)
**Apply to:** All new `content/seed/*.json` files — each file is a complete `SeedData`-shaped object (with empty arrays for types it doesn't contain)

```typescript
interface SeedData {
  topics: SeedTopic[];
  flashcards: SeedFlashcard[];
  questions: SeedQuestion[];
}

interface SeedTopic {
  slug: string;
  name: string;
  description?: string;
}

interface SeedFlashcard {
  slug: string;
  topicSlug: string;
  front: string;
  back: string;
}

interface SeedQuestion {
  slug: string;
  topicSlug: string;
  stem: string;
  imageRef?: string;
  options: SeedOption[];
}

interface SeedOption {
  letter: string;
  text: string;
  isCorrect: boolean;  // exactly one true per question
}
```

### Upsert-by-Slug Idempotency
**Source:** `scripts/seed.ts` (lines 110-213)
**Apply to:** The modified `scripts/seed.ts` retains this pattern — each insert uses `.onConflictDoUpdate({ target: schema.table.slug, ... })` to make re-runs safe.

### Test Setup: Environment Loading
**Source:** `tests/setup.ts` (entire file)
**Apply to:** All test files (already wired via `vitest.config.ts`)

```typescript
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
```

### Drizzle Table Name Verification (reference for validate test)
**Source:** `tests/db/schema.test.ts` (lines 1-51)
**Apply to:** Not directly needed, but demonstrates the pure-unit-test pattern and the `getTableName` utility.

### Vitest Config: Path Aliases and Mocks
**Source:** `vitest.config.ts` (entire file)
**Apply to:** All test files — `@/` path alias resolves to project root; `server-only` mock prevents build errors in test environment.

```typescript
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
      "server-only": resolve(__dirname, "tests/__mocks__/server-only.ts"),
    },
  },
});
```

---

## No Analog Found

All files have exact or role-match analogs in the existing codebase. The new content seed files (`topics.json`, `questions-test*.json`, `flashcards.json`) are pure data with no existing code analog beyond the structural format already established in `content/seed/seed.json`.

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| (none) | — | — | All files have analogs |

---

## Metadata

**Analog search scope:** `scripts/`, `tests/`, `lib/db/`, `content/seed/`, root `compose.yml`, `vitest.config.ts`
**Files scanned:** 10 (seed.ts, seed.test.ts, schema.ts, schema.test.ts, connection.test.ts, migrations.test.ts, client.ts, setup.ts, server-only mock, compose.yml)
**Pattern extraction date:** 2026-07-02
