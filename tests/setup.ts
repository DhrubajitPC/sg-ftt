// Load environment variables from .env.local / .env.test before any test runs.
// NOTE: Next.js does NOT auto-load .env.local when NODE_ENV=test.
// No test in this suite depends on a database — this remains harmless for
// any future .env-driven test configuration.
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
