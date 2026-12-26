import type { ActionErrorCode } from "@/shared/actions/action-client";

type ActionResult<Data> = { data?: Data; serverError?: ActionErrorCode };
type Outcome<Data> = { data: Data; error?: never } | { data?: never; error: ActionErrorCode };

export async function runAction<Data>(action: Promise<ActionResult<Data>>): Promise<Outcome<Data>> {
  try {
    const { data, serverError } = await action;
    return data ? { data } : { error: serverError ?? "UNKNOWN" };
  } catch {
    // Not logged: the master sees the error
    return { error: "UNKNOWN" };
  }
}
