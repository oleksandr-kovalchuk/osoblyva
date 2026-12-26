import { eq } from "drizzle-orm";
import { afterEach, expect, test, vi } from "vitest";

import { env } from "@/env";
import { db } from "@/shared/db/db";
import { auditLog } from "@/shared/db/schema/audit-log";
import { session } from "@/shared/db/schema/auth";
import { createSignedInUser } from "@/shared/testing/auth-requests";

import { GET } from "./route";

// Long ago: the other test files share the database, and their rows must outlive the job
const NOW = new Date("2020-04-15T12:00:00Z");

function createRequest(authorization?: string) {
  return new Request("http://localhost:3000/api/cron/purge", {
    headers: authorization ? { authorization } : {},
  });
}

async function runJob(authorization?: string) {
  vi.setSystemTime(NOW);
  try {
    return await GET(createRequest(authorization));
  } finally {
    vi.useRealTimers();
  }
}

/** Two rows of the security log and two sessions, around the moment when each is due to go. */
async function createData() {
  const ended = await createSignedInUser();
  const current = await createSignedInUser();
  await db.insert(auditLog).values([
    {
      userId: ended.userId,
      action: "account_deleted",
      createdAt: new Date("2020-01-16T11:59:59Z"),
    },
    {
      userId: ended.userId,
      action: "password_replaced",
      createdAt: new Date("2020-01-16T12:00:01Z"),
    },
  ]);
  for (const [userId, expiresAt] of [
    [ended.userId, "2020-04-15T11:59:59Z"],
    [current.userId, "2020-04-15T12:00:01Z"],
  ] as const) {
    await db
      .update(session)
      .set({ expiresAt: new Date(expiresAt) })
      .where(eq(session.userId, userId));
  }
  return async () => {
    const rows = await db
      .select({ action: auditLog.action })
      .from(auditLog)
      .where(eq(auditLog.userId, ended.userId))
      .orderBy(auditLog.createdAt);
    return {
      actions: rows.map(({ action }) => action),
      endedSessions: await db.$count(session, eq(session.userId, ended.userId)),
      currentSessions: await db.$count(session, eq(session.userId, current.userId)),
    };
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

test("removes only log rows older than 90 days and sessions that have ended", async () => {
  const readLeft = await createData();

  const response = await runJob(`Bearer ${env.CRON_SECRET}`);

  expect(response.status).toBe(200);
  expect(await readLeft()).toEqual({
    actions: ["password_replaced", "sign_in"],
    endedSessions: 0,
    currentSessions: 1,
  });
});

test.each([
  ["no secret", undefined],
  ["another secret", "Bearer another-secret"],
  ["the secret without its scheme", "a-cron-secret-that-only-the-tests-use"],
])("a request with %s removes nothing", async (_case, authorization) => {
  const readLeft = await createData();

  const response = await runJob(authorization);

  expect(response.status).toBe(401);
  expect(await readLeft()).toEqual({
    actions: ["account_deleted", "password_replaced", "sign_in"],
    endedSessions: 1,
    currentSessions: 1,
  });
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
