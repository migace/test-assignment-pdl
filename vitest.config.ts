import { defineConfig } from "vitest/config";

// Standalone config — intentionally does NOT load the reactRouter() plugin so
// unit tests run against plain modules without the framework build pipeline.
export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    include: ["app/**/*.test.{ts,tsx}"],
    // Clear mock call history before each test (implementations are re-set in
    // each suite's beforeEach), so call-count assertions don't accumulate.
    clearMocks: true,
  },
});
