import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // One shared test.db, reset before each test: files must run
    // sequentially, or one file's reset wipes another's fixtures.
    fileParallelism: false,
    env: {
      DATABASE_URL: "file:./test.db",
      JWT_SECRET: "test-jwt-secret-for-vitest-only",
    },
  },
});
