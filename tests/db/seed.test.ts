// tests/db/seed.test.ts
// Integration test: verifies that after running `make seed` / `pnpm tsx scripts/seed.ts`,
// at least one row exists in topics, flashcards, and questions. Also asserts
// idempotency — running the seed a second time must not change row counts.
//
// Skipped when DATABASE_URL is not set — safe to run in CI without a database.
//
// TODO (Wave 3): Wire the real exported seed function from @/scripts/seed once
// it is available. Currently shells out to `pnpm tsx scripts/seed.ts` for idempotency check.

import { execSync } from "node:child_process";
import { sql } from "drizzle-orm";

const hasDB = !!process.env.DATABASE_URL;

describe.skipIf(!hasDB)("DB seed", () => {
  let db: Awaited<typeof import("@/lib/db/client")>["db"];

  beforeAll(async () => {
    const client = await import("@/lib/db/client");
    db = client.db;
  });

  it("topics table has at least one row after seeding", async () => {
    const result = await db.execute(
      sql`SELECT COUNT(*)::int AS count FROM topics`,
    );
    expect(Number(result[0].count)).toBeGreaterThan(0);
  });

  it("flashcards table has at least one row after seeding", async () => {
    const result = await db.execute(
      sql`SELECT COUNT(*)::int AS count FROM flashcards`,
    );
    expect(Number(result[0].count)).toBeGreaterThan(0);
  });

  it("questions table has at least one row after seeding", async () => {
    const result = await db.execute(
      sql`SELECT COUNT(*)::int AS count FROM questions`,
    );
    expect(Number(result[0].count)).toBeGreaterThan(0);
  });

  it("seed is idempotent — row counts unchanged on second run", async () => {
    // Capture row counts before re-running seed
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
      sql`SELECT COUNT(*)::int AS count FROM question_options`,
    );

    // Re-run the seed script
    execSync("pnpm tsx scripts/seed.ts", { stdio: "pipe" });

    // Verify row counts are unchanged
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
      sql`SELECT COUNT(*)::int AS count FROM question_options`,
    );

    expect(Number(afterTopics[0].count)).toBe(Number(beforeTopics[0].count));
    expect(Number(afterFlashcards[0].count)).toBe(
      Number(beforeFlashcards[0].count),
    );
    expect(Number(afterQuestions[0].count)).toBe(
      Number(beforeQuestions[0].count),
    );
    expect(Number(afterOptions[0].count)).toBe(Number(beforeOptions[0].count));
  });
});
