import { eq } from "drizzle-orm";
import { afterEach, expect, test, vi } from "vitest";

import { env } from "@/env";
import { db } from "@/shared/db/db";
import { auditLog } from "@/shared/db/schema/audit-log";
import { session } from "@/shared/db/schema/auth";
import { createSignedInUser } from "@/shared/testing/auth-requests";

import { GET } from "./route";

const DAY_MS = 24 * 60 * 60 * 1000;

function createRequest(authorization?: string) {
  return new Request("http://localhost:3000/api/cron/purge", {
    headers: authorization ? { authorization } : {},
  });
}

/** An old row of the security log and a session that has ended. */
async function createOutdatedData() {
  const { userId } = await createSignedInUser();
  await db
    .insert(auditLog)
    .values({ userId, action: "account_deleted", createdAt: new Date(Date.now() - 91 * DAY_MS) });
  await db
    .update(session)
    .set({ expiresAt: new Date(Date.now() - DAY_MS) })
    .where(eq(session.userId, userId));
  return async () => ({
    actions: (
      await db.select({ action: auditLog.action }).from(auditLog).where(eq(auditLog.userId, userId))
    ).map(({ action }) => action),
    sessions: await db.$count(session, eq(session.userId, userId)),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

test("removes old security log rows and ended sessions for a request with the secret", async () => {
  const readLeft = await createOutdatedData();

  const response = await GET(createRequest(`Bearer ${env.CRON_SECRET}`));

  expect(response.status).toBe(200);
  expect(await readLeft()).toEqual({ actions: ["sign_in"], sessions: 0 });
});

test.each([
  ["no secret", undefined],
  ["another secret", "Bearer another-secret"],
  ["the secret without its scheme", "a-cron-secret-that-only-the-tests-use"],
])("a request with %s removes nothing", async (_case, authorization) => {
  const readLeft = await createOutdatedData();

  const response = await GET(createRequest(authorization));

  expect(response.status).toBe(401);
  expect((await readLeft()).sessions).toBe(1);
});

test("without a secret in the settings every request is rejected", async () => {
  vi.stubEnv("CRON_SECRET", "");
  vi.resetModules();
  const route = await import("./route");

  const responses = await Promise.all(
    [undefined, "Bearer ", "Bearer undefined"].map((authorization) =>
      route.GET(createRequest(authorization)),
    ),
  );

  expect(responses.map(({ status }) => status)).toEqual([401, 401, 401]);
});
