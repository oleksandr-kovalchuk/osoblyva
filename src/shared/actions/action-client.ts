import "server-only";
import { createSafeActionClient } from "next-safe-action";
import * as z from "zod/mini";

import { UnauthorizedError, requireUserId } from "@/shared/auth/session";
import { describeError } from "@/shared/describe-error";
import { logger } from "@/shared/logger";

export type ActionErrorCode = "UNAUTHORIZED" | "NOT_FOUND" | "UNKNOWN";

export class NotFoundError extends Error {
  override name = "NotFoundError";
}

/** Every action made with it has a session; it returns an error's code, never its text. */
export const authActionClient = createSafeActionClient({
  defaultValidationErrorsShape: "flattened",
  defineMetadataSchema: () => z.object({ actionName: z.string() }),
  handleServerError(error, { metadata }): ActionErrorCode {
    if (error instanceof UnauthorizedError) return "UNAUTHORIZED";
    if (error instanceof NotFoundError) return "NOT_FOUND";
    logger.error({ action: metadata.actionName, ...describeError(error) }, "Server action failed");
    return "UNKNOWN";
  },
}).use(async ({ next }) => next({ ctx: { userId: await requireUserId() } }));
