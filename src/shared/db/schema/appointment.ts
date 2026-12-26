import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  pgTable,
  text,
  time,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const appointment = pgTable(
  "appointment",
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // The client's ID of the save, so one sent again after a lost answer adds no second row
    requestId: uuid().notNull().defaultRandom(),
    // The diary's wall-clock values, not a point in time: docs/decisions/0001
    date: date({ mode: "string" }).notNull(),
    time: time({ precision: 0 }).notNull(),
    clientName: text().notNull(),
    phone: text(),
    note: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    unique("appointment_user_id_request_id_key").on(table.userId, table.requestId),
    index("appointment_user_id_date_time_idx").on(table.userId, table.date, table.time),
    check("appointment_client_name_length", sql`char_length(${table.clientName}) between 1 and 80`),
    check("appointment_phone_length", sql`char_length(${table.phone}) <= 30`),
    check("appointment_note_length", sql`char_length(${table.note}) <= 1000`),
  ],
);
