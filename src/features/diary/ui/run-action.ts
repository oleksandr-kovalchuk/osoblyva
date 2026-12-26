import type { ActionErrorCode } from "@/shared/actions/action-client";

export type FieldErrors = Partial<Record<string, string[]>>;
type ActionResult<Data> = {
  data?: Data;
  serverError?: ActionErrorCode;
  validationErrors?: { fieldErrors: FieldErrors };
};
type Outcome<Data> =
  | { data: Data; error?: never; fieldErrors?: never }
  | { data?: never; error: ActionErrorCode; fieldErrors?: FieldErrors | undefined };

export async function runAction<Data>(action: Promise<ActionResult<Data>>): Promise<Outcome<Data>> {
  try {
    const { data, serverError, validationErrors } = await action;
    if (data) return { data };
    return { error: serverError ?? "UNKNOWN", fieldErrors: validationErrors?.fieldErrors };
  } catch {
    // Not logged: the master sees the error
    return { error: "UNKNOWN" };
  }
}
