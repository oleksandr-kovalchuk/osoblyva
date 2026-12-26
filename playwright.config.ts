import { defineConfig } from "@playwright/test";

const BASE_URL = "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  use: { baseURL: BASE_URL, reducedMotion: "reduce", trace: "retain-on-failure" },
  webServer: { command: "pnpm start", url: BASE_URL, reuseExistingServer: false },
});
