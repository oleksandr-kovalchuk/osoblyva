import { inArray } from "drizzle-orm";
import { expect, test } from "vitest";

import { db } from "@/shared/db/db";
import { auditLog } from "@/shared/db/schema/audit-log";

import { purgeAuditLog } from "./audit-log";

const NOW = new Date("2027-04-15T12:00:00Z");

test("removes only rows older than 90 days", async () => {
  const [old, recent] = await db
    .insert(auditLog)
    .values([
      { action: "sign_in", createdAt: new Date("2027-01-15T11:59:59Z") },
      { action: "sign_in", createdAt: new Date("2027-01-15T12:00:01Z") },
    ])
    .returning({ id: auditLog.id });
  const ids = [old?.id ?? "", recent?.id ?? ""];

  await purgeAuditLog(NOW);

  const left = await db.select({ id: auditLog.id }).from(auditLog).where(inArray(auditLog.id, ids));
  expect(left).toEqual([{ id: recent?.id }]);
});
