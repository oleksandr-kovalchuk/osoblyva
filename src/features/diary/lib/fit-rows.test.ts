import { expect, test } from "vitest";

import { fitRows } from "./fit-rows";

test.each([
  [
    { total: 5, height: 105, rowHeight: 21 },
    { visible: 5, hidden: 0 },
  ],
  [
    { total: 6, height: 105, rowHeight: 21 },
    { visible: 4, hidden: 2 },
  ],
  [
    { total: 3, height: 21, rowHeight: 21 },
    { visible: 0, hidden: 3 },
  ],
  [
    { total: 2, height: 0, rowHeight: 21 },
    { visible: 0, hidden: 2 },
  ],
])("%j fits as %j", (input, expected) => {
  expect(fitRows(input)).toEqual(expected);
});
