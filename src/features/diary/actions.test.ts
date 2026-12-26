import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import type { headers } from "next/headers";
import { beforeEach, expect, test, vi } from "vitest";

import { db } from "@/shared/db/db";
import { appointment } from "@/shared/db/schema/appointment";
import { logger } from "@/shared/logger";
import { signInMaster, signOutMaster } from "@/shared/testing/session-headers";

import { createAppointment, deleteAppointment, updateAppointment } from "./actions";

vi.mock("next/headers", () => ({ headers: vi.fn<typeof headers>() }));

const ID = "019b0b5e-7c3a-7d10-8f6e-0123456789ab";
const input = {
  date: "2027-01-12",
  time: "10:00",
  clientName: "Оля",
  phone: "067 111 22 33",
  note: "алергія на гель",
};

beforeEach(() => {
  vi.mocked(refresh).mockClear();
});

async function create(fields: Partial<typeof input & { requestId: string }> = {}) {
  const { data } = await createAppointment({ ...input, requestId: randomUUID(), ...fields });
  if (!data) throw new Error("The appointment wasn't created");
  return data.appointment;
}

function readRows(userId: string) {
  return db.select().from(appointment).where(eq(appointment.userId, userId));
}

test("saves an appointment and refreshes the page", async () => {
  const { userId } = await signInMaster();

  const saved = await create({ time: "930", clientName: "  Оля  ", phone: " ", note: "" });

  expect(saved).toEqual({
    id: expect.any(String),
    date: "2027-01-12",
    time: "09:30",
    clientName: "Оля",
    phone: null,
    note: null,
  });
  expect(await readRows(userId)).toMatchObject([{ ...saved, time: "09:30:00" }]);
  expect(refresh).toHaveBeenCalledOnce();
});

test("changes and deletes an appointment", async () => {
  const { userId } = await signInMaster();
  const { id } = await create();

  const updated = await updateAppointment({ ...input, id, date: "2027-01-19", note: "френч" });
  expect(updated.data?.appointment).toEqual({ ...input, id, date: "2027-01-19", note: "френч" });

  const deleted = await deleteAppointment({ id });
  expect(deleted.data?.appointment).toEqual(updated.data?.appointment);
  expect(await readRows(userId)).toEqual([]);
});

test("a repeated request to create saves one appointment, with the latest values", async () => {
  const { userId } = await signInMaster();
  const requestId = randomUUID();

  const first = await create({ requestId });
  const repeated = await create({ requestId, note: "френч" });

  expect(repeated).toEqual({ ...first, note: "френч" });
  expect(await readRows(userId)).toMatchObject([{ id: first.id, note: "френч" }]);

  const other = await signInMaster();
  await create({ requestId, clientName: "Інша" });
  expect(await readRows(other.userId)).toHaveLength(1);
  expect(await readRows(userId)).toMatchObject([{ clientName: "Оля" }]);
});

test("a repeated request to delete succeeds", async () => {
  await signInMaster();
  const { id } = await create();
  await deleteAppointment({ id });

  expect(await deleteAppointment({ id })).toEqual({ data: { appointment: null } });
});

test("another master's appointment can be neither changed nor deleted", async () => {
  const owner = await signInMaster();
  const { id } = await create();
  const before = await readRows(owner.userId);
  await signInMaster();

  const updated = await updateAppointment({ ...input, id, clientName: "Інша" });
  const deleted = await deleteAppointment({ id });

  expect(updated.serverError).toBe("NOT_FOUND");
  // The same answer as for one that is already deleted
  expect(deleted.data).toEqual({ appointment: null });
  expect(await readRows(owner.userId)).toEqual(before);
});

test.each([
  ["createAppointment", () => createAppointment({ ...input, requestId: ID })],
  ["updateAppointment", () => updateAppointment({ ...input, id: ID })],
  ["deleteAppointment", () => deleteAppointment({ id: ID })],
])("%s without a session returns UNAUTHORIZED", async (_name, run) => {
  signOutMaster();

  expect(await run()).toEqual({ serverError: "UNAUTHORIZED" });
});

test("ignores a userId sent by the client", async () => {
  const other = await signInMaster();
  const { userId } = await signInMaster();
  const forged = { ...input, requestId: randomUUID(), userId: other.userId };

  await createAppointment(forged);

  expect(await readRows(other.userId)).toEqual([]);
  expect(await readRows(userId)).toHaveLength(1);
});

test("updating a deleted appointment returns NOT_FOUND", async () => {
  await signInMaster();
  const { id } = await create();
  await deleteAppointment({ id });

  expect(await updateAppointment({ ...input, id })).toEqual({ serverError: "NOT_FOUND" });
});

test("allows two appointments at the same time and one in the past", async () => {
  const { userId } = await signInMaster();

  await create();
  await create({ clientName: "Ірина" });
  await create({ date: "2020-01-12" });

  expect(await readRows(userId)).toHaveLength(3);
});

test("returns an error for each wrong field and saves nothing", async () => {
  const { userId } = await signInMaster();

  const { validationErrors } = await createAppointment({
    requestId: randomUUID(),
    date: "2027-02-30",
    time: "25",
    clientName: " ",
    phone: "0".repeat(31),
    note: "н".repeat(1001),
  });

  expect(validationErrors?.fieldErrors).toEqual({
    date: ["Вибери день"],
    time: ["Вкажи час, наприклад 10:00"],
    clientName: ["Впиши ім'я"],
    phone: ["До 30 символів"],
    note: ["До 1000 символів"],
  });
  expect(await readRows(userId)).toEqual([]);
});

test("a database error is logged without the client's name, phone or note", async () => {
  await signInMaster();
  const log = vi.spyOn(logger, "error").mockReturnValue();

  // Postgres refuses the character
  const result = await createAppointment({
    ...input,
    requestId: randomUUID(),
    note: "алергія\u0000",
  });

  expect(result).toEqual({ serverError: "UNKNOWN" });
  expect(log.mock.calls).toEqual([
    [{ action: "createAppointment", error: "Error", code: "22021" }, "Server action failed"],
  ]);
  log.mockRestore();
});
