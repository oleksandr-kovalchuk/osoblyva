import { randomUUID } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";
import { expect, test } from "vitest";

import { env } from "@/env";
import { db } from "@/shared/db/db";
import { appointment } from "@/shared/db/schema/appointment";
import { auditLog } from "@/shared/db/schema/audit-log";
import { session, user } from "@/shared/db/schema/auth";
import {
  PASSWORD,
  createSignedInUser,
  postAuth,
  signIn,
  signUp,
} from "@/shared/testing/auth-requests";

import { auth } from "./auth";
import { purgeExpiredSessions } from "./purge-expired-sessions";

const DAY_MS = 24 * 60 * 60 * 1000;

test("sign-up answers the same for a new and an existing email", async () => {
  const email = `${randomUUID()}@example.com`;

  const responses = [await signUp(email), await signUp(email, "another-password")];

  expect(responses.map(({ status }) => status)).toEqual([200, 200]);
  const [first, second] = await Promise.all(
    responses.map((response) => response.json() as Promise<{ token: null; user: object }>),
  );
  expect(first?.token).toBeNull();
  expect(second?.token).toBeNull();
  expect(Object.keys(second?.user ?? {}).toSorted()).toEqual(
    Object.keys(first?.user ?? {}).toSorted(),
  );
  expect((await signIn(email)).status).toBe(200);
});

test("a password of 7 characters is rejected", async () => {
  const email = `${randomUUID()}@example.com`;

  expect((await signUp(email, "1234567")).status).toBe(400);
  expect((await signUp(email, "12345678")).status).toBe(200);
});

test("a session lasts 90 days", async () => {
  const { userId } = await createSignedInUser();

  const [row] = await db.select().from(session).where(eq(session.userId, userId));

  const lifetime = Number(row?.expiresAt) - Number(row?.createdAt);
  expect(Math.round(lifetime / DAY_MS)).toBe(90);
});

test("a sign-in and a failed sign-in are recorded without the email", async () => {
  const ip = "203.0.113.45";
  const { userId, email } = await createSignedInUser();

  await postAuth({ path: "/sign-in/email", body: { email, password: PASSWORD }, ip });
  await postAuth({ path: "/sign-in/email", body: { email, password: "wrong-password" }, ip });

  const rows = await db
    .select()
    .from(auditLog)
    .where(eq(auditLog.ip, ip))
    .orderBy(desc(auditLog.createdAt));
  expect(rows).toMatchObject([
    { action: "sign_in_failed", userId: null },
    { action: "sign_in", userId },
  ]);
  expect(JSON.stringify(rows)).not.toContain(email);
});

test("attempts to sign in are counted by the address that Vercel gives, not a visitor's own", async () => {
  const { userId, email } = await createSignedInUser();

  await auth.handler(
    new Request(`${env.BETTER_AUTH_URL}/api/auth/sign-in/email`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: env.BETTER_AUTH_URL,
        "x-forwarded-for": "198.51.100.1",
        "x-vercel-forwarded-for": "203.0.113.47",
      },
      body: JSON.stringify({ email, password: PASSWORD }),
    }),
  );

  const isFromVercelAddress = and(eq(auditLog.userId, userId), eq(auditLog.ip, "203.0.113.47"));
  expect(await db.$count(auditLog, isFromVercelAddress)).toBe(1);
});

test("deleting an account without its password is rejected", async () => {
  const { userId, cookie } = await createSignedInUser();

  const withoutPassword = await postAuth({ path: "/delete-user", body: {}, cookie });
  const wrongPassword = await postAuth({
    path: "/delete-user",
    body: { password: "wrong-password" },
    cookie,
  });

  expect([withoutPassword.status, wrongPassword.status]).toEqual([400, 400]);
  expect(await db.$count(user, eq(user.id, userId))).toBe(1);
});

test("deleting an account removes its appointments and keeps an audit row", async () => {
  const { userId, cookie } = await createSignedInUser();
  await db
    .insert(appointment)
    .values({ userId, date: "2027-01-12", time: "10:00", clientName: "Оля" });

  const response = await postAuth({
    path: "/delete-user",
    body: { password: PASSWORD },
    cookie,
    ip: "203.0.113.46",
  });

  expect(response.status).toBe(200);
  expect(await db.$count(user, eq(user.id, userId))).toBe(0);
  expect(await db.$count(appointment, eq(appointment.userId, userId))).toBe(0);
  expect(await db.select().from(auditLog).where(eq(auditLog.ip, "203.0.113.46"))).toMatchObject([
    { action: "account_deleted", userId },
  ]);
});

test("the daily purge removes only sessions that have ended", async () => {
  const ended = await createSignedInUser();
  const current = await createSignedInUser();
  await db
    .update(session)
    .set({ expiresAt: new Date(Date.now() - 1000) })
    .where(eq(session.userId, ended.userId));

  await purgeExpiredSessions(new Date());

  expect(await db.$count(session, eq(session.userId, ended.userId))).toBe(0);
  expect(await db.$count(session, eq(session.userId, current.userId))).toBe(1);
});
