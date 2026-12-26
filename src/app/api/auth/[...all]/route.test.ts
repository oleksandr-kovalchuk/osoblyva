import { inspect } from "node:util";

import { expect, test, vi } from "vitest";

import { env } from "@/env";
import { logger } from "@/shared/logger";
import { PASSWORD } from "@/shared/testing/auth-requests";
import { breakDatabase } from "@/shared/testing/break-database";

import { POST } from "./route";

test("a database failure while signing in is logged without the email", async () => {
  const log = vi.spyOn(logger, "error").mockReturnValue();
  // The library under test writes there itself
  const consoleLog = vi.spyOn(console, "error").mockReturnValue();
  using _broken = breakDatabase();

  const response = await POST(
    new Request(`${env.BETTER_AUTH_URL}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: env.BETTER_AUTH_URL },
      body: JSON.stringify({ email: "olia@example.com", password: PASSWORD }),
    }),
  );

  expect(response.status).toBe(500);
  const logged = inspect([log.mock.calls, consoleLog.mock.calls], { depth: null });
  expect(logged).toContain("57014");
  expect(logged).not.toContain("olia@example.com");
  log.mockRestore();
  consoleLog.mockRestore();
});
