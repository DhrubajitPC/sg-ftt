/**
 * drizzle.config.ts
 *
 * drizzle-kit configuration for SG-FTT.
 *
 * Note: relative paths are used throughout. The `@/*` alias is NOT available
 * here because drizzle-kit is invoked as a CLI tool outside the Next.js
 * bundler context and does not resolve path aliases.
 *
 * loadEnvConfig (Pitfall 4 / RESEARCH.md): drizzle-kit does not load .env.local
 * automatically. @next/env replicates the same load order as Next.js so
 * DATABASE_URL is available to drizzle-kit when running migrations.
 */
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
