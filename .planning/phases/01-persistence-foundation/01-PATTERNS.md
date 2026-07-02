# Phase 1: Persistence Foundation - Pattern Map

**Mapped:** 2026-07-02
**Files analyzed:** 14 new/modified files
**Analogs found:** 5 / 14 (9 are net-new with no codebase analog — patterns sourced from RESEARCH.md)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `lib/db/schema.ts` | model | CRUD | none — net-new | — |
| `lib/db/client.ts` | service | request-response | none — net-new | — |
| `drizzle.config.ts` | config | — | none — net-new | — |
| `scripts/seed.ts` | utility | batch | none — net-new | — |
| `content/seed/seed.json` | config | — | none — net-new | — |
| `compose.yml` | config | — | none — net-new | — |
| `.env.example` | config | — | none — net-new | — |
| `vitest.config.ts` | config | — | none — net-new | — |
| `tests/setup.ts` | config | — | none — net-new | — |
| `tests/db/schema.test.ts` | test | CRUD | none — net-new | — |
| `tests/db/connection.test.ts` | test | request-response | none — net-new | — |
| `tests/db/migrations.test.ts` | test | batch | none — net-new | — |
| `tests/db/seed.test.ts` | test | batch | none — net-new | — |
| `Makefile` | config | — | `Makefile` (existing) | exact |
| `scripts/verify.sh` | utility | — | `scripts/verify.sh` (existing) | exact |
| `package.json` | config | — | `package.json` (existing) | exact |
| `biome.json` | config | — | `biome.json` (existing) | exact |
| `.gitignore` | config | — | `.gitignore` (existing) | exact |

---

## Pattern Assignments

### `Makefile` (config — modifications)

**Analog:** `Makefile` (existing, all lines)

**Existing target pattern** (lines 1–12):
```makefile
dev:
	pnpm dev

build:
	pnpm build

lint:
	pnpm biome check .

verify:
	./scripts/verify.sh
```

**Copy rule:** New `db`, `db:stop`, `db:reset`, `migrate`, and `seed` targets MUST follow the same convention: one tab-indented shell command per target, colon-escaped target names with colons (e.g. `db\:stop:`), no variable usage unless truly necessary.

**New targets to add** (append after existing targets):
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
```

---

### `scripts/verify.sh` (utility — modifications)

**Analog:** `scripts/verify.sh` (existing, all 11 lines)

**Existing pattern** (lines 1–11):
```bash
#!/usr/bin/env bash
set -euo pipefail

echo "==> format/lint"
pnpm biome check .

echo "==> build"
pnpm build

echo "Verification passed"
```

**Copy rule:** Keep `set -euo pipefail`. Keep the `echo "==> <step>"` staged-echo pattern. Insert the new test step between lint and build, with a DATABASE_URL guard so `make verify` does not require a running DB:

```bash
echo "==> test"
if [ -n "${DATABASE_URL:-}" ]; then
  pnpm vitest run
else
  pnpm vitest run --passWithNoTests
fi
```

---

### `package.json` (config — modifications)

**Analog:** `package.json` (existing, all lines)

**Existing scripts block** (lines 5–12):
```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "biome check",
  "format": "biome format --write"
}
```

**Existing devDependencies style** (lines 17–26): flat key-value, sorted alphabetically within each block, pnpm manages exact versions via lockfile.

**Copy rule for new entries:**

Add to `"scripts"`:
```json
"test": "vitest run"
```

Add to `"dependencies"` (runtime):
```json
"drizzle-orm": "0.45.2",
"postgres": "3.4.9",
"server-only": "0.0.1"
```

Add to `"devDependencies"`:
```json
"@next/env": "16.2.10",
"drizzle-kit": "0.31.10",
"tsx": "4.22.4",
"vitest": "4.1.9"
```

Sort alphabetically within each block to match existing style.

---

### `biome.json` (config — modifications)

**Analog:** `biome.json` (existing, all lines)

**Existing `files.includes` pattern** (line 10):
```json
"includes": ["**", "!node_modules", "!.next", "!dist", "!build"]
```

**Copy rule:** Append `"!drizzle/**"` to the `includes` array to prevent Biome from processing auto-generated SQL migration files:
```json
"includes": ["**", "!node_modules", "!.next", "!dist", "!build", "!drizzle/**"]
```

Formatter convention from existing config (lines 13–16): `"indentStyle": "space"`, `"indentWidth": 2`. All new TypeScript files must use 2-space indent.

---

### `.gitignore` (config — modification)

**Analog:** `.gitignore` (existing line 34)

**Existing pattern** (line 34):
```
.env*
```

**Copy rule:** The glob `.env*` matches `.env.example`. Add a negation line immediately after to un-ignore the example file:
```
.env*
!.env.example
```

Also add `drizzle/` if generated migration SQL should not be committed, OR leave it tracked (recommended: track migrations for auditability). No change needed for migration tracking.

---

### `lib/db/schema.ts` (model, CRUD — net-new)

**Analog:** none — no existing ORM schema in this codebase.

**Pattern source:** RESEARCH.md Pattern 2 (lines 219–286).

**Imports pattern** (copy exactly):
```typescript
import {
  pgTable, text, integer, boolean, timestamp, serial, varchar,
} from 'drizzle-orm/pg-core';
```

**Core table definition pattern:**
```typescript
export const topics = pgTable('topics', {
  id:          serial('id').primaryKey(),
  slug:        varchar('slug', { length: 100 }).notNull().unique(),
  name:        text('name').notNull(),
  description: text('description'),
  createdAt:   timestamp('created_at').defaultNow().notNull(),
});
```

Every table follows this shape: `serial` PK, `varchar slug` as stable upsert key (where applicable), `timestamp created_at` with `defaultNow()`. FK references use `.references(() => table.id)` with `{ onDelete: 'cascade' }` for child tables.

Full 6-table schema with QuestionOption child table is specified verbatim in RESEARCH.md lines 219–286. Planner should treat that as the implementation spec.

---

### `lib/db/client.ts` (service, request-response — net-new)

**Analog:** none — no existing DB client in this codebase.

**Pattern source:** RESEARCH.md Pattern 1 (lines 188–210) and Code Examples (lines 575–589).

**Full file pattern:**
```typescript
// lib/db/client.ts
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

**Critical constraints:**
- `import 'server-only'` MUST be the first import — enforces build-time error if a client component imports this file.
- The `throw` guard at module load time is acceptable in Phase 1 because no server component imports `lib/db/client.ts` directly yet (Phase 3 introduces queries). If the build fails due to missing `DATABASE_URL`, the guard should be moved behind a lazy-init wrapper (see RESEARCH.md Open Question 1).
- No `globalThis` singleton needed — `postgres` (porsager) driver manages its own pool.

---

### `drizzle.config.ts` (config — net-new)

**Analog:** none — no existing drizzle config in this codebase.

**Pattern source:** RESEARCH.md Pattern 4 (lines 328–343).

**Full file pattern:**
```typescript
// drizzle.config.ts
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

**`@/*` alias is NOT available here** — `drizzle.config.ts` is consumed by `drizzle-kit` CLI directly, not the Next.js bundler. Use relative paths (`./lib/db/schema.ts`).

---

### `scripts/seed.ts` (utility, batch — net-new)

**Analog:** none — no existing script in `scripts/` directory other than `verify.sh`.

**Pattern source:** RESEARCH.md Pattern 3 (lines 289–325) and Code Examples (lines 619–654).

**Imports pattern:**
```typescript
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd()); // Must run before any DB import

import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../lib/db/schema';
import seedData from '../content/seed/seed.json';
```

**Note:** `@/*` alias may not resolve in tsx context (RESEARCH.md Open Question 2). Use relative paths (`../lib/db/schema`) as the safe default. If JSON import fails in tsx, fall back to `JSON.parse(fs.readFileSync(..., 'utf-8'))`.

**Core upsert pattern:**
```typescript
await db
  .insert(schema.topics)
  .values({ slug: topic.slug, name: topic.name, description: topic.description })
  .onConflictDoUpdate({
    target: schema.topics.slug,
    set: { name: topic.name, description: topic.description },
  });
```

**Seed order (FK dependency):** topics → flashcards → questions → questionOptions. Resolve `topicSlug` → numeric `topicId` after upserting topics by querying back the inserted rows.

**Exit pattern (mandatory):**
```typescript
main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
}).finally(async () => {
  await client.end(); // Prevents tsx from hanging
});
```

---

### `content/seed/seed.json` (config — net-new)

**Analog:** none.

**Pattern source:** RESEARCH.md Seed File Format section (lines 387–414).

**Structure:**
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

**Stable key convention:** Question slugs follow `ftt_p<set>_q<nn>` (e.g. `ftt_p1_q01`) matching the `FTT_E_P1_Q01.jpg` filename pattern — ensures Phase 2 bulk import can upsert without collisions. Phase 1 authors ~5–10 questions from `content/raw/FTT/FTT Test 1/` and a few flashcards. Exactly one `"isCorrect": true` per question (enforced by seed script validation, not DB constraint in Phase 1).

---

### `compose.yml` (config — net-new)

**Analog:** none.

**Pattern source:** RESEARCH.md Local Postgres Dev Environment section (lines 423–443).

**Full file pattern:**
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

**Indent style:** 2-space (matches `biome.json` formatter convention; YAML is not processed by Biome but keep consistent).

---

### `.env.example` (config — net-new)

**Analog:** none — no existing `.env.example`.

**Pattern source:** RESEARCH.md (line 447).

**Full file content:**
```
DATABASE_URL=postgres://sgftt:sgftt@localhost:5432/sgftt_dev
```

**Critical:** After adding this file, also add `!.env.example` to `.gitignore` (line 34+1) as described in the `.gitignore` section above. Without the negation, `git add .env.example` will be silently ignored.

---

### `vitest.config.ts` (config — net-new)

**Analog:** none — no existing test config in this codebase.

**Pattern source:** RESEARCH.md Code Examples (lines 592–610).

**`@/*` alias source:** `tsconfig.json` line 22: `"@/*": ["./*"]` — maps to repo root. Vitest must replicate this with `resolve.alias`.

**Full file pattern:**
```typescript
// vitest.config.ts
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

**Indent:** 2-space (matches `biome.json` formatter convention). Biome will lint this file — use `indentStyle: space`, `indentWidth: 2`.

---

### `tests/setup.ts` (config — net-new)

**Analog:** none.

**Pattern source:** RESEARCH.md Code Examples (lines 612–615).

**Full file pattern:**
```typescript
// tests/setup.ts
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());
```

**Note:** `.env.local` is NOT loaded when `NODE_ENV=test` by Next.js. Use `.env.test` for a test-specific `DATABASE_URL`, or rely on the shell environment variable being set before running tests. `@next/env`'s `loadEnvConfig` will load `.env.test` in test mode.

---

### `tests/db/schema.test.ts`, `tests/db/connection.test.ts`, `tests/db/migrations.test.ts`, `tests/db/seed.test.ts` (test, CRUD/batch — net-new)

**Analog:** none — no existing tests in this codebase.

**Pattern source:** RESEARCH.md Validation Architecture section (lines 741–775).

**Test file structure convention** (Vitest with `globals: true` — no explicit `import { describe, it, expect }` needed):

```typescript
// tests/db/connection.test.ts
import { db } from '@/lib/db/client';

describe('DB connection', () => {
  it('connects and responds to SELECT 1', async () => {
    // Use drizzle raw sql helper or a simple query
    // Skip gracefully if DATABASE_URL is not set
  });
});
```

**DATABASE_URL guard pattern** (apply to all integration tests):
```typescript
const hasDB = !!process.env.DATABASE_URL;
describe.skipIf(!hasDB)('DB integration', () => {
  // ...
});
```

**Test coverage targets per RESEARCH.md:**
- `schema.test.ts` — verify all 6 table names match spec (unit; no DB required)
- `connection.test.ts` — `SELECT 1` succeeds (integration; requires DB)
- `migrations.test.ts` — tables exist after `drizzle-kit migrate` (integration; requires DB)
- `seed.test.ts` — run seed twice, assert row counts are identical (integration; requires DB)

---

## Shared Patterns

### Env Var Loading (outside Next.js runtime)
**Source:** RESEARCH.md Pattern 4 and Code Examples
**Apply to:** `drizzle.config.ts`, `scripts/seed.ts`, `tests/setup.ts`
```typescript
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd()); // Must be called before any process.env access
```

### Path Alias
**Source:** `tsconfig.json` line 22
**Apply to:** `vitest.config.ts` (replicate alias), all `lib/` and `tests/` TypeScript imports
```
@/* maps to ./* (repo root)
```
In TypeScript files: `import { db } from '@/lib/db/client'`
In `vitest.config.ts`: `resolve.alias: { '@': resolve(__dirname, '.') }`
In `scripts/` (tsx, not bundler): use relative paths `../lib/db/schema` as safe fallback.

### Indent Style
**Source:** `biome.json` lines 13–16
**Apply to:** ALL new TypeScript and JSON files
```
indentStyle: space
indentWidth: 2
```

### Makefile Target Style
**Source:** `Makefile` lines 1–12
**Apply to:** all new Makefile targets
```makefile
target\:name:
	single-tab-indented command
```

### verify.sh Step Style
**Source:** `scripts/verify.sh` lines 4–9
**Apply to:** new test step insertion
```bash
echo "==> <step-name>"
<command>
```

---

## No Analog Found

All 9 net-new files have no codebase analog. Planner should use RESEARCH.md patterns directly:

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `lib/db/schema.ts` | model | CRUD | No existing ORM schema |
| `lib/db/client.ts` | service | request-response | No existing DB client |
| `drizzle.config.ts` | config | — | No existing Drizzle config |
| `scripts/seed.ts` | utility | batch | No existing seed scripts |
| `content/seed/seed.json` | config | — | No existing seed data |
| `compose.yml` | config | — | No existing Docker Compose file |
| `.env.example` | config | — | No existing env template |
| `vitest.config.ts` | config | — | No existing test config |
| `tests/setup.ts` | config | — | No existing test infrastructure |
| `tests/db/*.test.ts` (4 files) | test | CRUD/batch | No existing tests |

---

## Metadata

**Analog search scope:** `/Users/dhch/projects/sg-ftt` — all directories except `node_modules`, `.next`
**Files scanned:** `Makefile`, `scripts/verify.sh`, `package.json`, `tsconfig.json`, `biome.json`, `.gitignore`
**Pattern extraction date:** 2026-07-02
