import { sql } from "drizzle-orm";
import { check, index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    // No foreign key: the row outlives the account
    userId: text(),
    action: text({
      enum: ["sign_in", "sign_in_failed", "password_replaced", "account_deleted"],
    }).notNull(),
    ip: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("audit_log_created_at_idx").on(table.createdAt),
    check(
      "audit_log_action",
      sql`${table.action} in ('sign_in', 'sign_in_failed', 'password_replaced', 'account_deleted')`,
    ),
  ],
);
