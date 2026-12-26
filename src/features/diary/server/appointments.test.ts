import type { headers } from "next/headers";
import { expect, test, vi } from "vitest";

import { UnauthorizedError } from "@/shared/auth/session";
import { db } from "@/shared/db/db";
import { appointment } from "@/shared/db/schema/appointment";
import { signInMaster, signOutMaster } from "@/shared/testing/session-headers";

import { countByDay, listAppointments, listKnownClients } from "./appointments";

vi.mock("next/headers", () => ({ headers: vi.fn<typeof headers>() }));

const WEEK = { from: "2027-01-11", to: "2027-01-17" };

type Fields = Partial<Omit<typeof appointment.$inferInsert, "userId">>;

async function seed(userId: string, rows: Fields[]) {
  const defaults = { userId, date: "2027-01-12", time: "10:00", clientName: "Оля" };
  await db.insert(appointment).values(rows.map((row) => ({ ...defaults, ...row })));
}

test("lists only the signed-in master's appointments, ordered by time", async () => {
  const other = await signInMaster();
  await seed(other.userId, [{ clientName: "Чужа" }]);
  const { userId } = await signInMaster();
  await seed(userId, [
    { date: "2027-01-17", time: "09:00", clientName: "Неділя" },
    { time: "14:30", clientName: "Ірина", phone: "067 111 22 33", note: "френч" },
    { time: "09:05", clientName: "Оля" },
    { date: "2027-01-18", clientName: "Наступний тиждень" },
    { date: "2027-01-10", clientName: "Минулий тиждень" },
  ]);

  const appointments = await listAppointments(WEEK);

  expect(appointments.map(({ time, clientName }) => `${time} ${clientName}`)).toEqual([
    "09:05 Оля",
    "14:30 Ірина",
    "09:00 Неділя",
  ]);
  expect(appointments[1]).toEqual({
    id: expect.any(String),
    date: "2027-01-12",
    time: "14:30",
    clientName: "Ірина",
    phone: "067 111 22 33",
    note: "френч",
  });
});

test("counts the signed-in master's appointments by day", async () => {
  const other = await signInMaster();
  await seed(other.userId, [{}]);
  const { userId } = await signInMaster();
  await seed(userId, [{}, { time: "12:00" }, { date: "2027-01-15" }, { date: "2027-02-01" }]);

  expect(await countByDay({ from: "2027-01-01", to: "2027-01-31" })).toEqual({
    "2027-01-12": 2,
    "2027-01-15": 1,
  });
});

test("knows each client once, the newest first", async () => {
  const other = await signInMaster();
  await seed(other.userId, [{ clientName: "Чужа" }]);
  const { userId } = await signInMaster();
  await seed(userId, [
    { clientName: "Оля", createdAt: new Date("2026-12-01T10:00:00Z") },
    { clientName: "Ірина", createdAt: new Date("2026-12-02T10:00:00Z") },
    { clientName: "Оля", createdAt: new Date("2026-12-03T10:00:00Z") },
  ]);

  expect(await listKnownClients()).toEqual([
    { name: "Оля", phone: null },
    { name: "Ірина", phone: null },
  ]);
});

test("keeps the same client with two phones as two suggestions", async () => {
  const { userId } = await signInMaster();
  await seed(userId, [
    { phone: "067 111 22 33", createdAt: new Date("2026-12-01T10:00:00Z") },
    { phone: "050 444 55 66", createdAt: new Date("2026-12-02T10:00:00Z") },
  ]);

  expect(await listKnownClients()).toEqual([
    { name: "Оля", phone: "050 444 55 66" },
    { name: "Оля", phone: "067 111 22 33" },
  ]);
});

test("reading without a session is refused", async () => {
  signOutMaster();

  for (const read of [listAppointments(WEEK), countByDay(WEEK), listKnownClients()]) {
    await expect(read).rejects.toBeInstanceOf(UnauthorizedError);
  }
});
