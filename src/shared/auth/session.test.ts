import { headers } from "next/headers";
import { expect, test, vi } from "vitest";

import { createSignedInUser } from "@/shared/testing/auth-requests";

import { UnauthorizedError, getUserId, requireUserId } from "./session";

vi.mock("next/headers", () => ({ headers: vi.fn<typeof headers>() }));

test("reads the user from the session cookie", async () => {
  const { userId, cookie } = await createSignedInUser();
  vi.mocked(headers).mockResolvedValue(new Headers({ cookie }));

  expect(await getUserId()).toBe(userId);
  expect(await requireUserId()).toBe(userId);
});

test("without a session there is no user", async () => {
  vi.mocked(headers).mockResolvedValue(new Headers());

  expect(await getUserId()).toBeNull();
  await expect(requireUserId()).rejects.toBeInstanceOf(UnauthorizedError);
});
