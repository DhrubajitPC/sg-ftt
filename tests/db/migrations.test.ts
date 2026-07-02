// tests/db/migrations.test.ts
// Integration test: verifies that after running drizzle-kit migrate, all
// expected tables exist in the public schema of the PostgreSQL database.
//
// Skipped when DATABASE_URL is not set — safe to run in CI without a database.

import { sql } from "drizzle-orm";

const hasDB = !!process.env.DATABASE_URL;

// The 7 physical table names that Wave 1 migrations must create
const EXPECTED_TABLES = [
  "topics",
  "flashcards",
  "questions",
  "question_options",
  "exam_attempts",
  "exam_attempt_answers",
  "flashcard_reviews",
];

describe.skipIf(!hasDB)("DB migrations", () => {
  let db: Awaited<typeof import("@/lib/db/client")>["db"];

  beforeAll(async () => {
    const client = await import("@/lib/db/client");
    db = client.db;
  });

  it.each(EXPECTED_TABLES)(
    "table '%s' exists in public schema",
    async (tableName) => {
      const result = await db.execute(sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name = ${tableName}
    `);
      expect(result.length).toBe(1);
      expect(result[0].table_name).toBe(tableName);
    },
  );
});
