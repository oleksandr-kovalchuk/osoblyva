import * as z from "zod/mini";

import { isIsoDate } from "./lib/calendar";
import { parseTime } from "./lib/time-input";

const MAX_NAME_LENGTH = 80;
const MAX_PHONE_LENGTH = 30;
const MAX_NOTE_LENGTH = 1000;

const time = z.pipe(
  z.string(),
  z.transform((raw, context) => {
    const parsed = parseTime(raw);
    if (parsed) return parsed;
    context.issues.push({ code: "custom", message: "Вкажи час, наприклад 10:00", input: raw });
    return z.NEVER;
  }),
);

function optionalText(maxLength: number) {
  return z.pipe(
    z.string().check(z.trim(), z.maxLength(maxLength, `До ${maxLength} символів`)),
    z.transform((text) => text || null),
  );
}

export const appointmentSchema = z.object({
  date: z.string().check(z.refine(isIsoDate, "Вибери день")),
  time,
  clientName: z
    .string()
    .check(
      z.trim(),
      z.minLength(1, "Впиши ім'я"),
      z.maxLength(MAX_NAME_LENGTH, `До ${MAX_NAME_LENGTH} символів`),
    ),
  phone: optionalText(MAX_PHONE_LENGTH),
  note: optionalText(MAX_NOTE_LENGTH),
});

export const newAppointmentSchema = z.extend(appointmentSchema, { requestId: z.uuid() });

export const appointmentIdSchema = z.object({ id: z.uuid() });

export const appointmentUpdateSchema = z.extend(appointmentSchema, appointmentIdSchema.shape);

export type AppointmentValues = z.output<typeof appointmentSchema>;
/** What the form holds and sends, before the conversion. */
export type AppointmentInput = z.input<typeof appointmentSchema>;
