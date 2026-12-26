import type { ActionErrorCode } from "@/shared/actions/action-client";

import type { Appointment } from "../server/appointments";

type ActionResult = { data?: { appointment: Appointment }; serverError?: ActionErrorCode };
type Outcome =
  | { appointment: Appointment; error?: never }
  | { appointment?: never; error: ActionErrorCode };

/** Waits for a diary action; a broken request counts as a failed one. */
export async function runAction(action: Promise<ActionResult>): Promise<Outcome> {
  try {
    const { data, serverError } = await action;
    return data ? { appointment: data.appointment } : { error: serverError ?? "UNKNOWN" };
  } catch {
    // Not logged: the form or a toast tells the master, who can try again
    return { error: "UNKNOWN" };
  }
}
