import { and, eq } from "drizzle-orm";
import { expect, test, vi } from "vitest";

import { recordAuditEvent } from "@/shared/audit/audit-log";
import { db } from "@/shared/db/db";
import { auditLog } from "@/shared/db/schema/audit-log";
import { session } from "@/shared/db/schema/auth";
import { PASSWORD, createSignedInUser, signIn } from "@/shared/testing/auth-requests";

import { replacePassword } from "./replace-password";

vi.mock("@/shared/audit/audit-log", { spy: true });

test("lets the new password in, the old one not, and ends all sessions", async () => {
  const { userId, email } = await createSignedInUser();

  expect(await replacePassword(email.toUpperCase(), "a-new-password")).toBe("replaced");

  expect(await db.$count(session, eq(session.userId, userId))).toBe(0);
  expect((await signIn(email, PASSWORD)).status).toBe(401);
  expect((await signIn(email, "a-new-password")).status).toBe(200);
  const isRecorded = and(eq(auditLog.userId, userId), eq(auditLog.action, "password_replaced"));
  expect(await db.$count(auditLog, isRecorded)).toBe(1);
});

test("a failure on the way changes nothing", async () => {
  const { userId, email } = await createSignedInUser();
  vi.mocked(recordAuditEvent).mockRejectedValueOnce(new Error("The connection was lost"));

  await expect(replacePassword(email, "a-new-password")).rejects.toThrow("The connection was lost");

  expect(await db.$count(session, eq(session.userId, userId))).toBe(1);
  expect((await signIn(email, PASSWORD)).status).toBe(200);
});

test("returns user_not_found for an unknown email", async () => {
  expect(await replacePassword("nobody@example.com", "a-new-password")).toBe("user_not_found");
});
