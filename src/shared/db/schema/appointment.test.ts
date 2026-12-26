import { eq } from "drizzle-orm";
import { expect, test } from "vitest";

import { createUser } from "@/shared/testing/create-user";

import { db } from "../db";
import { appointment } from "./appointment";
import { user } from "./auth";

type NewAppointment = typeof appointment.$inferInsert;

function insertAppointment(fields: Partial<NewAppointment> & Pick<NewAppointment, "userId">) {
  return db
    .insert(appointment)
    .values({ date: "2027-01-12", time: "10:00", clientName: "Оля", ...fields })
    .returning();
}

test("stores a wall-clock date and time unchanged", async () => {
  const userId = await createUser();

  // An hour that doesn't exist in Kyiv: the clocks go forward over it
  const [row] = await insertAppointment({ userId, date: "2027-03-28", time: "03:30" });

  expect(row?.date).toBe("2027-03-28");
  expect(row?.time).toBe("03:30:00");
});

test.each([
  ["an empty client name", { clientName: "" }, "appointment_client_name_length"],
  ["a client name over 80", { clientName: "я".repeat(81) }, "appointment_client_name_length"],
  ["a phone over 30", { phone: "0".repeat(31) }, "appointment_phone_length"],
  ["a note over 1000", { note: "я".repeat(1001) }, "appointment_note_length"],
])("rejects %s", async (_, fields, constraint) => {
  const userId = await createUser();

  await expect(insertAppointment({ userId, ...fields })).rejects.toMatchObject({
    cause: { constraint },
  });
});

test("deletes appointments together with their user", async () => {
  const userId = await createUser();
  await insertAppointment({ userId });

  await db.delete(user).where(eq(user.id, userId));

  expect(await db.$count(appointment, eq(appointment.userId, userId))).toBe(0);
});
