import { randomInt } from "node:crypto";

import { test as base } from "@playwright/test";

import { db } from "@/shared/db/db";
import { appointment } from "@/shared/db/schema/appointment";
import { PASSWORD, createSignedInUser } from "@/shared/testing/auth-requests";

type Master = { userId: string; email: string; password: string };
type AppointmentFields = Omit<typeof appointment.$inferInsert, "userId">;

const BYTE = 256;

export const test = base.extend<{ master: Master }>({
  // An address of its own, since attempts to sign in are counted per address
  // oxlint-disable-next-line no-empty-pattern -- Playwright accepts only a destructured argument
  extraHTTPHeaders: async ({}, provide) => {
    await provide({
      "x-vercel-forwarded-for": `10.${randomInt(BYTE)}.${randomInt(BYTE)}.${randomInt(BYTE)}`,
    });
  },
  /** A new master, already signed in. */
  master: async ({ context, baseURL }, provide) => {
    const { userId, email, cookie } = await createSignedInUser();
    await context.addCookies(
      cookie.split("; ").map((pair) => {
        const [name = "", value = ""] = pair.split(/=(.*)/);
        return { name, value, url: baseURL };
      }),
    );
    await provide({ userId, email, password: PASSWORD });
  },
});

/** Returns the new appointment's id. */
export async function seedAppointment(userId: string, fields: AppointmentFields) {
  const [row] = await db
    .insert(appointment)
    .values({ userId, ...fields })
    .returning({ id: appointment.id });
  if (!row) throw new Error("The insert returned no row");
  return row.id;
}
