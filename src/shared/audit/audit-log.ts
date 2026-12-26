import { lt } from "drizzle-orm";

import { db } from "@/shared/db/db";
import { auditLog } from "@/shared/db/schema/audit-log";

const RETENTION_DAYS = 90;

type AuditEvent = Required<Pick<typeof auditLog.$inferInsert, "userId" | "action" | "ip">>;

export async function recordAuditEvent(event: AuditEvent): Promise<void> {
  await db.insert(auditLog).values(event);
}

export async function purgeAuditLog(now: Date): Promise<number> {
  const oldest = new Date(now);
  oldest.setUTCDate(oldest.getUTCDate() - RETENTION_DAYS);
  const { rowCount } = await db.delete(auditLog).where(lt(auditLog.createdAt, oldest));
  return rowCount ?? 0;
}
