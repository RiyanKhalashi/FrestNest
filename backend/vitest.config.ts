import { defineConfig } from "vitest/config";
import { BaseSequencer, type TestSpecification } from "vitest/node";

// Run phase2 → phase5 in order, one file at a time: they share the demo accounts.
class ByName extends BaseSequencer {
  async sort(files: TestSpecification[]) {
    return [...files].sort((a, b) => a.moduleId.localeCompare(b.moduleId));
  }
}

export default defineConfig({
  test: {
    fileParallelism: false,
    sequence: { sequencer: ByName },
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/generated/**"],
      reporter: ["text-summary", "text", "html"],
    },
    projects: [
      // pure functions, no API or database
      { extends: true, test: { name: "unit", include: ["test/unit/**/*.test.ts"] } },
      // real API (started by start-api.ts) + real PostgreSQL with the demo data
      { extends: true, test: { name: "api", include: ["test/phase*.test.ts"], setupFiles: ["test/start-api.ts"], testTimeout: 60_000, hookTimeout: 60_000 } },
      // Selenium in Chrome against the running website (npm run dev); run with npm run test:e2e
      { extends: true, test: { name: "e2e", include: ["test/e2e/**/*.test.ts"], testTimeout: 120_000, hookTimeout: 60_000 } },
    ],
  },
});
