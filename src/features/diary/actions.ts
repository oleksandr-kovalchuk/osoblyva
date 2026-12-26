"use server";

import { refresh } from "next/cache";

import { NotFoundError, authActionClient } from "@/shared/actions/action-client";

import { appointmentIdSchema, appointmentUpdateSchema, newAppointmentSchema } from "./schema";
import { changeAppointment, insertAppointment, removeAppointment } from "./server/appointments";

export const createAppointment = authActionClient
  .metadata({ actionName: "createAppointment" })
  .inputSchema(newAppointmentSchema)
  .action(async ({ parsedInput, ctx }) => {
    const appointment = await insertAppointment(ctx.userId, parsedInput);
    refresh();
    return { appointment };
  });

export const updateAppointment = authActionClient
  .metadata({ actionName: "updateAppointment" })
  .inputSchema(appointmentUpdateSchema)
  .action(async ({ parsedInput: { id, ...values }, ctx }) => {
    const appointment = await changeAppointment(ctx.userId, id, values);
    if (!appointment) throw new NotFoundError("No such appointment");
    refresh();
    return { appointment };
  });

/**
 * Returns what it deleted, so the master can bring it back. Null when there is no such appointment:
 * the request may be a repeated one, whose first answer was lost.
 */
export const deleteAppointment = authActionClient
  .metadata({ actionName: "deleteAppointment" })
  .inputSchema(appointmentIdSchema)
  .action(async ({ parsedInput: { id }, ctx }) => {
    const appointment = await removeAppointment(ctx.userId, id);
    refresh();
    return { appointment };
  });
