import { expect, test } from "vitest";

import { parseTime, typeTime } from "./time-input";

test.each([
  ["1", "1"],
  ["14", "14"],
  ["143", "14:3"],
  ["1430", "14:30"],
  ["9", "9"],
  ["93", "9:3"],
  ["930", "9:30"],
  ["9:", "9:"],
  ["9.30", "9:30"],
  ["14:305", "14:30"],
  ["143:0", "14:30"],
  ["abc", ""],
])("typing %s shows %s", (raw, shown) => {
  expect(typeTime(raw)).toBe(shown);
});

test("a time is read from the usual ways to write it", () => {
  expect(["9", "12", "930", "1430", "9:05", "14:30", "9:"].map(parseTime)).toEqual([
    "09:00",
    "12:00",
    "09:30",
    "14:30",
    "09:05",
    "14:30",
    "09:00",
  ]);
});

test("what isn't a time is refused", () => {
  expect(["", "25", "1260", "14:3", "abc"].map(parseTime)).toEqual([null, null, null, null, null]);
});
