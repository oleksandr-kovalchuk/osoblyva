import { symbols, type DestinationStream } from "pino";
import { expect, test, vi } from "vitest";

import { logger } from "./logger";

test("personal data and secrets are hidden, one level deep too", () => {
  const stream = Reflect.get(logger, symbols.streamSym) as DestinationStream;
  const write = vi.spyOn(stream, "write").mockReturnValue();

  logger.info({ phone: "067 111 22 33", input: { clientName: "Оля", note: "гель" }, code: "1" });

  const line = write.mock.calls.join();
  expect(line).toContain('"code":"1"');
  expect(line).not.toMatch(/067 111 22 33|Оля|гель/);
  write.mockRestore();
});
