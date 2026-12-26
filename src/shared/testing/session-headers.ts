import { headers } from "next/headers";
import { vi } from "vitest";

import { createSignedInUser } from "./auth-requests";

/** A new master whose session the next calls use; the test mocks "next/headers". */
export async function signInMaster() {
  const { userId, cookie } = await createSignedInUser();
  const actAs = () => vi.mocked(headers).mockResolvedValue(new Headers({ cookie }));
  actAs();
  return { userId, actAs };
}

export function signOutMaster() {
  vi.mocked(headers).mockResolvedValue(new Headers());
}
