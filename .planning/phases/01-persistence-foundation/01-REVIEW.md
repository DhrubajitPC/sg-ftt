---
phase: 01-persistence-foundation
reviewed: 2026-07-02T00:00:00Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - lib/db/schema.ts
  - lib/db/client.ts
  - drizzle.config.ts
  - scripts/seed.ts
  - content/seed/seed.json
  - vitest.config.ts
  - tests/setup.ts
  - tests/db/connection.test.ts
  - tests/db/migrations.test.ts
  - tests/db/schema.test.ts
  - tests/db/seed.test.ts
  - tests/__mocks__/server-only.ts
  - compose.yml
  - Makefile
  - scripts/verify.sh
  - biome.json
  - .gitignore
  - package.json
  - tsconfig.json
findings:
  critical: 0
  blocker: 0
  warning: 5
  info: 6
  total: 11
status: issues_found
---

# Phase 1: Code Review Report

**Reviewed:** 2026-07-02T00:00:00Z
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Summary

Phase 1 delivers the Drizzle schema (7 physical tables), a server-only lazy DB
client, an idempotent slug-keyed seed runner, drizzle-kit config, Docker Postgres,
and a Vitest suite. The core substrate is sound: the schema matches the committed
migrations exactly (verified against `drizzle/migrations/0000_*.sql` and `0001_*.sql`),
the `server-only` guard is correctly placed as the first import, DATABASE_URL is
never hard-coded or echoed on error, and the seed upsert keys (slug for
topics/flashcards/questions, `(question_id, letter)` for options) are backed by real
unique constraints so `onConflictDoUpdate` will not throw.

No BLOCKER/Critical issues were found — appropriate for a foundation phase with no
auth or network surface. However there are several correctness and robustness gaps
worth fixing before higher phases build on this: the seed's "read-then-upsert"
id-resolution pattern issues avoidable extra round-trips and can silently under-seed
on partial failure; the idempotency test only compares parent-table row counts and
will not detect option-level duplication or content drift; and the "exactly one
correct option" invariant is enforced only at the application layer, not the DB, so
any future non-seed write path can violate it.

## Warnings

### WR-01: Seed idempotency test cannot detect option duplication or content drift

**File:** `tests/db/seed.test.ts:45-78`
**Issue:** The idempotency test re-runs the seed via `execSync` and then asserts only
that `COUNT(*)` on `topics`, `flashcards`, and `questions` is unchanged. It never
checks `question_options` — the one table whose upsert uses a composite
`(questionId, letter)` key rather than a slug, and therefore the most likely place a
regression (e.g. a dropped/renamed unique constraint) would surface as duplicate rows.
It also never asserts that column *values* (e.g. `is_correct`, `stem`, `back`) match
the seed after a re-run, so a broken `set:` clause in an `onConflictDoUpdate` would
pass green. This is a false-green risk: the test can pass while the upsert path is
subtly broken. It also depends on the seed already having been run out-of-band (the
`beforeAll` does not seed), so the "at least one row" tests are order-coupled to
external `make seed`/`make db:reset` state.
**Fix:** Add `question_options` to the count assertions and assert a representative
value survives a re-run. Minimal addition:
```ts
const beforeOpts = await db.execute(
  sql`SELECT COUNT(*)::int AS count FROM question_options`,
);
// ...execSync re-run...
const afterOpts = await db.execute(
  sql`SELECT COUNT(*)::int AS count FROM question_options`,
);
expect(Number(afterOpts[0].count)).toBe(Number(beforeOpts[0].count));

// Value-level idempotency: correct-answer key must be stable.
const correct = await db.execute(sql`
  SELECT letter FROM question_options qo
  JOIN questions q ON q.id = qo.question_id
  WHERE q.slug = 'ftt_p1_q01' AND qo.is_correct = true
`);
expect(correct[0].letter).toBe("A");
```

### WR-02: "Exactly one correct option per question" is enforced only in application code

**File:** `lib/db/schema.ts:86-104`, `scripts/seed.ts:76-85`
**Issue:** `validateSeedData()` enforces exactly one `isCorrect` option per question,
but only for the seed path. The `question_options` table has no DB-level guarantee
(no partial unique index / constraint) that a question has exactly one correct answer.
Any future write path (Phase 2+ admin edits, imports, or a bug in a later seed) can
create zero or multiple correct options, and scoring logic downstream will silently
mis-grade. Since `EXAM-01`/`QUIZ-01` scoring depends on this invariant, defense-in-depth
at the DB layer is warranted.
**Fix:** Add a partial unique index so at most one correct option per question is
possible at the DB level, and keep the app validation for the "at least one" half:
```ts
// in the questionOptions table extras array:
uniqueIndex("question_options_one_correct_per_question")
  .on(t.questionId)
  .where(sql`${t.isCorrect} = true`),
```
Generate a migration for this. (At-least-one still needs app/seed validation, which
`validateSeedData` already provides.)

### WR-03: Seed uses read-after-write to resolve IDs instead of RETURNING; partial failure under-seeds silently

**File:** `scripts/seed.ts:125-135`, `185-194`
**Issue:** After each upsert the script issues a separate `SELECT ... WHERE slug = ?`
to recover the generated id (one extra query per topic and per question). Beyond the
avoidable round-trips, the whole seed runs without a wrapping transaction: `topics`,
`flashcards`, `questions`, and `question_options` are committed in separate autocommit
statements. If the process dies partway (e.g. between questions and their options), the
DB is left in a half-seeded state that the idempotency test (WR-01) will not detect,
and a re-run will "fix" only whatever the loop reaches. The upsert is idempotent, so
this is recoverable, but the failure is silent.
**Fix:** Use `.returning({ id: ... })` to eliminate the follow-up SELECTs, and wrap the
whole seed body in `db.transaction(async (tx) => { ... })` so a partial run rolls back:
```ts
const [row] = await db
  .insert(schema.topics)
  .values({ slug: topic.slug, name: topic.name, description: topic.description ?? null })
  .onConflictDoUpdate({ target: schema.topics.slug, set: { name: topic.name, description: topic.description ?? null } })
  .returning({ id: schema.topics.id });
topicIdMap.set(topic.slug, row.id);
```
Then move steps 1-5 inside a single `await db.transaction(...)`.

### WR-04: `examAttempts.type` and `questionOptions.letter` accept arbitrary strings

**File:** `lib/db/schema.ts:115`, `93`
**Issue:** `type` is `varchar(10)` documented as `'quiz' | 'mock'` but is unconstrained,
and `letter` is `varchar(1)` documented as an MCQ letter but accepts any single
character. Nothing prevents a caller from inserting `type = 'zzz'` or a `letter` of
`'x'`. Downstream query logic that branches on `type` (mock vs quiz) can silently
mis-route. This is a latent correctness gap that gets more dangerous as Phase 2+ adds
write paths beyond the seed.
**Fix:** Use a Postgres enum or a CHECK constraint for `type`:
```ts
export const attemptType = pgEnum("attempt_type", ["quiz", "mock"]);
// ...
type: attemptType("type").notNull(),
```
For `letter`, at minimum add a CHECK (`letter IN ('A','B','C','D')`) via the table
extras. Regenerate migrations after the change.

### WR-05: Seed `client.end()` in `finally` can mask the original error / hang on a broken connection

**File:** `scripts/seed.ts:217-220`
**Issue:** `await client.end()` runs in `finally`. If the connection is already in a bad
state (network drop, server gone), `client.end()` can itself reject or hang, which
would either replace the original, more useful error with the shutdown error or leave
the process hanging — the exact "tsx does not hang" problem the comment says it is
avoiding. There is also no timeout on the driver connection, so a wrong-host
`DATABASE_URL` can hang the seed indefinitely.
**Fix:** Guard the close and give it a timeout, and prefer `end({ timeout })`:
```ts
} finally {
  try {
    await client.end({ timeout: 5 });
  } catch {
    // best-effort close; original error already propagates
  }
}
```
Consider passing `postgres(url, { connect_timeout: 10 })` at line 106 so a bad host
fails fast instead of hanging.

## Info

### IN-01: `db` Proxy has no `end()`/dispose path — acceptable for server runtime, worth documenting

**File:** `lib/db/client.ts:35-68`
**Issue:** The lazily-created `_client` is never closed. For a long-lived Next.js
server process this is correct (the porsager pool self-manages), but there is no
teardown hook for test harnesses or scripts that import `db` directly, which can leave
open handles. The connection.test.ts and migrations.test.ts import `db` and never close
it; Vitest may warn about open handles or hang without `--pool` isolation.
**Fix:** Document that consumers importing `db` in short-lived contexts must not rely on
process exit to close connections, or export an optional `closeDb()` for tests.

### IN-02: Proxy forwards only `get`; any future property write or `in`/`has` check bypasses lazy init

**File:** `lib/db/client.ts:64-68`
**Issue:** The `Proxy` traps only `get`. Drizzle's query builder is accessed purely via
method reads today, so this works, but `has`, `set`, `getOwnPropertyDescriptor`, and
`ownKeys` are not trapped — any code doing `'select' in db` or `Object.keys(db)` sees the
empty target `{}`, not the real db. This is a latent trap if a future helper introspects
the client.
**Fix:** Either document the constraint or forward the common traps (`has`,
`getOwnPropertyDescriptor`) to `getDb()` as well.

### IN-03: `console.log`/`console.error` in seed script

**File:** `scripts/seed.ts:216`, `232`
**Issue:** Direct `console.log("Seed completed successfully.")` and `console.error`.
Acceptable for a CLI script (not a debug artifact), but note the project uses Biome —
confirm `noConsole` is intentionally not enabled, or scope an ignore comment so a future
Biome config change does not fail `make lint` on this file.
**Fix:** None required for a script; leave as-is or add a Biome ignore if `noConsole` is
later turned on.

### IN-04: Biome `includes` does not exclude `coverage/` or `content/`

**File:** `biome.json:10`
**Issue:** `includes` excludes `node_modules`, `.next`, `dist`, `build`, `drizzle` but
not `/coverage` (produced by Vitest) or the large `content/` tree. Lint/format runs will
walk generated coverage output and content JSON. Minor; `useIgnoreFile: true` picks up
`.gitignore` which covers `/coverage`, so this is largely mitigated.
**Fix:** Optionally add `"!coverage"` to `includes` for clarity; not functionally required
given `useIgnoreFile`.

### IN-05: `make db:reset` relies on fixed `sleep 3` for DB readiness

**File:** `Makefile:20`
**Issue:** `db:reset` does `... && sleep 3 && make migrate && make seed`. The compose file
defines a proper healthcheck, but the Makefile ignores it and uses a fixed 3-second sleep,
which can race on slower machines and cause `make migrate` to fail against a not-yet-ready
Postgres.
**Fix:** Wait on the healthcheck instead of sleeping:
```make
db\:reset:
	docker compose down -v && docker compose up -d --wait db && make migrate && make seed
```
`--wait` blocks until the healthcheck reports healthy.

### IN-06: `verify.sh` runs `--passWithNoTests` when DATABASE_URL is unset, so all DB tests silently no-op in CI

**File:** `scripts/verify.sh:8-12`, `tests/db/*.test.ts`
**Issue:** All integration tests use `describe.skipIf(!hasDB)`, and `verify.sh` passes
`--passWithNoTests` when `DATABASE_URL` is absent. In a CI run without a database, the
entire DB suite is skipped and `verify` still reports "Verification passed". Only
`tests/db/schema.test.ts` (pure unit) actually executes. This is expected for the phase's
design intent but means "verify passed" gives weak signal without a DB — the seed and
migration correctness are never exercised in the default CI path.
**Fix:** No code bug; recommend a CI job that provisions the compose Postgres and sets
`DATABASE_URL` so the skip guards actually run at least once per pipeline.

---

_Reviewed: 2026-07-02T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
