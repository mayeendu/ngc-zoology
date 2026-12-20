import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["test/**/*.test.ts", "src/**/*.test.ts"],
    globalSetup: ["test/mongo.setup.ts"],
    // Password hashing is slow on purpose, and slower when builds run alongside.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
