import type { ActionErrorCode } from "@/shared/actions/action-client";

type ActionResult<Data> = { data?: Data; serverError?: ActionErrorCode };
type Outcome<Data> = { data: Data; error?: never } | { data?: never; error: ActionErrorCode };

/** Waits for a diary action; a broken request counts as a failed one. */
export async function runAction<Data>(action: Promise<ActionResult<Data>>): Promise<Outcome<Data>> {
  try {
    const { data, serverError } = await action;
    return data ? { data } : { error: serverError ?? "UNKNOWN" };
  } catch {
    // Not logged: the form or a toast tells the master, who can try again
    return { error: "UNKNOWN" };
  }
}
