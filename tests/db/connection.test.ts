// tests/db/connection.test.ts
// Integration test: verifies the Drizzle db client can connect and execute a
// basic query against the configured PostgreSQL instance.
//
// Skipped when DATABASE_URL is not set — safe to run in CI without a database.

import { sql } from "drizzle-orm";

const hasDB = !!process.env.DATABASE_URL;

describe.skipIf(!hasDB)("DB connection", () => {
  let db: Awaited<typeof import("@/lib/db/client")>["db"];

  beforeAll(async () => {
    const client = await import("@/lib/db/client");
    db = client.db;
  });

  it("connects and responds to SELECT 1", async () => {
    const result = await db.execute(sql`SELECT 1 AS one`);
    expect(result).toBeDefined();
    expect(result.length).toBeGreaterThan(0);
    expect(Number(result[0].one)).toBe(1);
  });
});
