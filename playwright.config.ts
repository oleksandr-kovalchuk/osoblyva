import { defineConfig } from "@playwright/test";

// Not 3000, which `pnpm dev` uses
const PORT = "3100";
const BASE_URL = `http://localhost:${PORT}`;

// Over .env: the tests must never write to the development database
Object.assign(process.env, {
  DATABASE_URL: "postgres://postgres:postgres@localhost:5432/osoblyva_e2e",
  BETTER_AUTH_SECRET: "a-secret-that-only-the-tests-ever-use",
  BETTER_AUTH_URL: BASE_URL,
  PORT,
});
delete process.env.DATABASE_URL_UNPOOLED;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: BASE_URL,
    locale: "uk-UA",
    timezoneId: "Europe/Kyiv",
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "phone",
      use: { viewport: { width: 375, height: 790 }, hasTouch: true, isMobile: true },
    },
    { name: "desktop", use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    command: "pnpm db:migrate && pnpm start",
    url: BASE_URL,
    reuseExistingServer: false,
  },
});
