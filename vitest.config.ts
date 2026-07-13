import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: [
      "./tests/setup.ts",
      "@testing-library/jest-dom/vitest",
      // Registers a global IndexedDB shim so Dexie works under vitest/jsdom
      // (jsdom has no IndexedDB implementation of its own).
      "fake-indexeddb/auto",
    ],
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "."),
    },
  },
});
