import "server-only";
import { headers } from "next/headers";
import { cache } from "react";

import { auth } from "./auth";

export class UnauthorizedError extends Error {
  override name = "UnauthorizedError";
}

export const getUserId = cache(async (): Promise<string | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
});

export async function requireUserId(): Promise<string> {
  const userId = await getUserId();
  if (!userId) throw new UnauthorizedError("No session");
  return userId;
}
