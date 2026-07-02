/**
 * lib/db/client.ts
 *
 * Server-only Drizzle ORM singleton for SG-FTT.
 *
 * Security (T-01-01): `import 'server-only'` MUST be the first import.
 * This causes a Next.js build error if any client component imports this file,
 * preventing the DATABASE_URL (and the postgres driver) from leaking into the
 * client bundle. Verified against node_modules/next/dist/docs/01-app/02-guides/data-security.md.
 *
 * Build safety (Open Question 1 / RESEARCH.md): The postgres client and Drizzle
 * instance are created lazily — not at module load time. This means `pnpm build`
 * succeeds even when DATABASE_URL is unset (as in CI without a running DB).
 * The error is thrown only when the first query is actually attempted.
 *
 * TSDoc: No globalThis singleton is needed. The `postgres` (porsager) driver
 * manages its own connection pool internally; Node.js module caching ensures the
 * module is only evaluated once per process lifetime.
 */
import "server-only";

import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// ---------------------------------------------------------------------------
// Lazy-init singleton
// The client and db instance are created on first access, not at module load.
// This makes the module import safe in environments where DATABASE_URL is not
// set (e.g. `pnpm build` in CI — T-01-03: only a generic error is thrown,
// never raw driver internals or the connection string itself).
// ---------------------------------------------------------------------------

let _client: ReturnType<typeof postgres> | undefined;
let _db: PostgresJsDatabase<typeof schema> | undefined;

function getDb(): PostgresJsDatabase<typeof schema> {
  if (_db) {
    return _db;
  }

  if (!process.env.DATABASE_URL) {
    // T-01-03: generic message only — do not echo the URL or driver internals.
    throw new Error("DATABASE_URL environment variable is not set");
  }

  _client = postgres(process.env.DATABASE_URL);
  _db = drizzle(_client, { schema });
  return _db;
}

/**
 * Drizzle db instance (server-only, lazy-initialized).
 *
 * Import this in server components, server actions, and route handlers.
 * Never import from client components — the `server-only` guard above
 * will cause a build error if you try.
 *
 * Usage:
 *   import { db } from '@/lib/db/client';
 *   const rows = await db.select().from(schema.topics);
 */
export const db = new Proxy({} as PostgresJsDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});
