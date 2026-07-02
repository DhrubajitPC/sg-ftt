// Load environment variables from .env.local / .env.test before any test runs.
// NOTE: Next.js does NOT auto-load .env.local when NODE_ENV=test.
// Use a .env.test file or set DATABASE_URL in the shell for integration runs.
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
