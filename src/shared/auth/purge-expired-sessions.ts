import "server-only";
import { lt } from "drizzle-orm";

import { db } from "@/shared/db/db";
import { session } from "@/shared/db/schema/auth";

/** Better Auth deletes one only when its browser comes back. */
export async function purgeExpiredSessions(now: Date): Promise<number> {
  const { rowCount } = await db.delete(session).where(lt(session.expiresAt, now));
  return rowCount ?? 0;
}
