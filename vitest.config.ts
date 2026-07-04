import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./tests/setup.ts", "@testing-library/jest-dom/vitest"],
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
      // Mock `server-only` in the Vitest Node environment — the package throws
      // unconditionally to prevent client-side imports, but Vitest has no
      // client/server boundary. The no-op mock lets integration tests import
      // lib/db/client.ts directly without triggering the guard.
      "server-only": resolve(__dirname, "tests/__mocks__/server-only.ts"),
    },
  },
});
