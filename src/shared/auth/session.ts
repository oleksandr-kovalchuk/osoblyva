import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "./auth";

export class UnauthorizedError extends Error {
  override name = "UnauthorizedError";
}

type SessionUser = { id: string; email: string };

const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session && { id: session.user.id, email: session.user.email };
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
