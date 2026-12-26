import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // Lets tests import the DAL and Server Actions
    alias: { "server-only": "next/dist/compiled/server-only/empty.js" },
  },
  test: {
    dir: "src",
    // Testing Library's cleanup needs globals
    globals: true,
    globalSetup: ["./vitest.global-setup.ts"],
    setupFiles: ["./vitest.setup.ts"],
    env: {
      BETTER_AUTH_SECRET: "a-secret-that-only-the-tests-ever-use",
      BETTER_AUTH_URL: "http://localhost:3000",
      CRON_SECRET: "a-cron-secret-that-only-the-tests-use",
    },
  },
});
