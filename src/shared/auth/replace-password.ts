import { recordAuditEvent } from "@/shared/audit/audit-log";

import { auth } from "./auth";

/** For the owner's script: a master who forgot the password gets a new one. */
export async function replacePassword(
  email: string,
  password: string,
): Promise<"replaced" | "user_not_found"> {
  const { internalAdapter, password: hasher } = await auth.$context;
  const found = await internalAdapter.findUserByEmail(email.trim().toLowerCase());
  if (!found) return "user_not_found";

  const userId = found.user.id;
  await internalAdapter.updatePassword(userId, await hasher.hash(password));
  await internalAdapter.deleteUserSessions(userId);
  await recordAuditEvent({ userId, action: "password_replaced", ip: null });
  return "replaced";
}
