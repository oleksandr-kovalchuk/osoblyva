import "server-only";
import { and, asc, between, count, desc, eq, max } from "drizzle-orm";

import { requireUserId } from "@/shared/auth/session";
import { db } from "@/shared/db/db";
import { appointment } from "@/shared/db/schema/appointment";

import type { DateRange, IsoDate } from "../lib/calendar";
import type { KnownClient } from "../lib/match-clients";
import type { AppointmentValues } from "../schema";

const MAX_KNOWN_CLIENTS = 500;

export type Appointment = AppointmentValues & { id: string };

const COLUMNS = {
  id: appointment.id,
  date: appointment.date,
  time: appointment.time,
  clientName: appointment.clientName,
  phone: appointment.phone,
  note: appointment.note,
};

/** Postgres returns a time with seconds: "10:00:00". */
function toAppointment(row: Appointment): Appointment {
  return { ...row, time: row.time.slice(0, "HH:MM".length) };
}

function isOwnInRange(userId: string, { from, to }: DateRange) {
  return and(eq(appointment.userId, userId), between(appointment.date, from, to));
}

function isOwn(userId: string, id: string) {
  return and(eq(appointment.userId, userId), eq(appointment.id, id));
}

export async function listAppointments(range: DateRange): Promise<Appointment[]> {
  const userId = await requireUserId();
  const rows = await db
    .select(COLUMNS)
    .from(appointment)
    .where(isOwnInRange(userId, range))
    .orderBy(asc(appointment.date), asc(appointment.time), asc(appointment.id));
  return rows.map(toAppointment);
}

export async function countByDay(range: DateRange): Promise<Record<IsoDate, number>> {
  const userId = await requireUserId();
  const rows = await db
    .select({ date: appointment.date, count: count() })
    .from(appointment)
    .where(isOwnInRange(userId, range))
    .groupBy(appointment.date);
  return Object.fromEntries(rows.map((row) => [row.date, row.count]));
}

/** Each name and phone the master has written down, the newest first. */
export async function listKnownClients(): Promise<KnownClient[]> {
  const userId = await requireUserId();
  return db
    .select({ name: appointment.clientName, phone: appointment.phone })
    .from(appointment)
    .where(eq(appointment.userId, userId))
    .groupBy(appointment.clientName, appointment.phone)
    .orderBy(desc(max(appointment.createdAt)))
    .limit(MAX_KNOWN_CLIENTS);
}

/** The same request sent again changes the appointment it has already added. */
export async function insertAppointment(
  userId: string,
  { requestId, ...values }: AppointmentValues & { requestId: string },
) {
  const [row] = await db
    .insert(appointment)
    .values({ ...values, userId, requestId })
    .onConflictDoUpdate({ target: [appointment.userId, appointment.requestId], set: values })
    .returning(COLUMNS);
  if (!row) throw new Error("The insert returned no row");
  return toAppointment(row);
}

/** Null when the master has no such appointment. */
export async function changeAppointment(userId: string, id: string, values: AppointmentValues) {
  const [row] = await db
    .update(appointment)
    .set(values)
    .where(isOwn(userId, id))
    .returning(COLUMNS);
  return row ? toAppointment(row) : null;
}

/** The deleted appointment, or null when the master has no such one. */
export async function removeAppointment(userId: string, id: string) {
  const [row] = await db.delete(appointment).where(isOwn(userId, id)).returning(COLUMNS);
  return row ? toAppointment(row) : null;
}
