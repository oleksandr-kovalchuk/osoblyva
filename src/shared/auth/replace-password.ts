import { and, eq } from "drizzle-orm";

import { recordAuditEvent } from "@/shared/audit/audit-log";
import { db } from "@/shared/db/db";
import { account, session } from "@/shared/db/schema/auth";

import { auth } from "./auth";

/** Better Auth's name for signing in with an email and a password. */
const PASSWORD_PROVIDER = "credential";

// Not "server-only": the scripts load it outside Next
export async function replacePassword(
  email: string,
  password: string,
): Promise<"replaced" | "user_not_found"> {
  const { internalAdapter, password: hasher } = await auth.$context;
  const found = await internalAdapter.findUserByEmail(email.trim().toLowerCase());
  if (!found) return "user_not_found";

  const userId = found.user.id;
  const hash = await hasher.hash(password);
  // Not Better Auth's own methods: they can't join a transaction
  await db.transaction(async (tx) => {
    await tx
      .update(account)
      .set({ password: hash })
      .where(and(eq(account.userId, userId), eq(account.providerId, PASSWORD_PROVIDER)));
    await tx.delete(session).where(eq(session.userId, userId));
    await recordAuditEvent({ userId, action: "password_replaced", ip: null }, tx);
  });
  return "replaced";
}
