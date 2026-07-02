// Vitest mock for the `server-only` package.
// In Next.js, this package throws to prevent client-side imports of server
// modules. In the Vitest Node environment there is no client/server boundary,
// so we replace the module with a no-op to allow integration tests to import
// server-only modules (lib/db/client.ts) directly.
// This file is referenced via `resolve.alias` in vitest.config.ts.
export {};
