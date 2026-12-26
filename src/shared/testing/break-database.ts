import { vi } from "vitest";

import { db } from "@/shared/db/db";

/** Every query fails, as after a statement timeout, until the end of the `using` block. */
export function breakDatabase() {
  const failure = Object.assign(new Error("canceling statement due to statement timeout"), {
    code: "57014",
  });
  const fail = () => {
    throw failure;
  };
  const query = vi.spyOn(db.$client, "query").mockImplementation(fail);
  const connect = vi.spyOn(db.$client, "connect").mockImplementation(fail);
  return {
    [Symbol.dispose]() {
      query.mockRestore();
      connect.mockRestore();
    },
  };
}
