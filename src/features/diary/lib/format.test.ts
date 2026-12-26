import { expect, test } from "vitest";

import {
  formatCount,
  formatDayMonth,
  formatDayNumber,
  formatDayTitle,
  formatMonth,
  formatWeekRange,
  formatWeekday,
} from "./format";

test("a week's range names its months", () => {
  expect(formatWeekRange("2027-01-11")).toBe("11–17 січня");
  expect(formatWeekRange("2026-12-28")).toBe("28 грудня – 3 січня");
});

test("days and months are in Ukrainian", () => {
  expect(formatDayTitle("2027-01-12")).toBe("Вівторок, 12 січня");
  expect(formatDayNumber("2027-01-02")).toBe("2");
  expect(formatDayMonth("2027-01-12")).toBe("12 січня");
  expect(formatWeekday("2027-01-12")).toBe("вт");
  expect(formatMonth("2027-01")).toBe("Січень 2027");
});

test("the number of appointments has the right word form", () => {
  expect([0, 1, 3, 5, 11, 22].map(formatCount)).toEqual([
    "вільний день",
    "1 запис",
    "3 записи",
    "5 записів",
    "11 записів",
    "22 записи",
  ]);
});
