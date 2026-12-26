import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { describeError } from "@/shared/describe-error";
import { logger } from "@/shared/logger";

import { auth } from "./auth";

export class UnauthorizedError extends Error {
  override name = "UnauthorizedError";
}

type SessionUser = { id: string; email: string };

const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const requestHeaders = await headers();
  try {
    const session = await auth.api.getSession({
      headers: requestHeaders,
      // Extending it here would leave the cookie behind: see useKeepSignedIn
      query: { disableRefresh: true },
    });
    return session && { id: session.user.id, email: session.user.email };
  } catch (error) {
    logger.error({ source: "auth", ...describeError(error) }, "Session check failed");
    // oxlint-disable-next-line preserve-caught-error -- it holds the session token, and Next logs an error with its causes
    throw new Error("Session check failed");
  }
});

export async function getUserId(): Promise<string | null> {
  return (await getSessionUser())?.id ?? null;
}

export async function requireUserId(): Promise<string> {
  const userId = await getUserId();
  if (!userId) throw new UnauthorizedError("No session");
  return userId;
}

/** For pages: without a session, leads to the sign-in page. */
export async function requirePageUser(): Promise<SessionUser> {
  return (await getSessionUser()) ?? redirect("/sign-in");
}
