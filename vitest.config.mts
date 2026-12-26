import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // Lets tests import the DAL and Server Actions
    alias: { "server-only": "next/dist/compiled/server-only/empty.js" },
  },
  // Testing Library's cleanup needs globals
  test: { dir: "src", globals: true, setupFiles: ["./vitest.setup.ts"] },
});
