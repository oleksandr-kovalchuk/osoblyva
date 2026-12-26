import { inspect } from "node:util";

import { headers } from "next/headers";
import { expect, test, vi } from "vitest";

import { logger } from "@/shared/logger";
import { createSignedInUser } from "@/shared/testing/auth-requests";
import { breakDatabase } from "@/shared/testing/break-database";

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

test("a failed session query leaves its token out of the error and the log", async () => {
  const { cookie } = await createSignedInUser();
  const token = decodeURIComponent(cookie).split("=")[1]?.split(".")[0] ?? "";
  vi.mocked(headers).mockResolvedValue(new Headers({ cookie }));
  const log = vi.spyOn(logger, "error").mockReturnValue();
  using _broken = breakDatabase();

  const error: unknown = await getUserId().catch((reason: unknown) => reason);

  expect(error).toBeInstanceOf(Error);
  expect(token.length).toBeGreaterThan(20);
  // Next logs the whole error, its causes included
  expect(inspect([error, log.mock.calls], { depth: null })).not.toContain(token);
  expect(log).toHaveBeenCalled();
  log.mockRestore();
});
