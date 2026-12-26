import { expect, test } from "vitest";

import { toTelHref } from "./phone";

test.each([
  ["067 000 12 34", "tel:0670001234"],
  ["+38 (067) 000-12-34", "tel:+380670001234"],
  ["067.000.12.34", "tel:0670001234"],
  ["067 000 12 34 мама", null],
  ["телеграм", null],
  ["12+34", null],
])("%s gives %s", (phone, href) => {
  expect(toTelHref(phone)).toBe(href);
});
