import { expect, test } from "vitest";

import {
  addDays,
  addMonths,
  addWeeks,
  isIsoDate,
  isYearMonth,
  monthDays,
  monthOfWeek,
  monthRange,
  startOfWeek,
  todayIn,
  weekAndMonthRange,
  weekDays,
  weekdayColumn,
} from "./calendar";

test("a week starts on Monday, across months and years too", () => {
  expect(startOfWeek("2027-01-11")).toBe("2027-01-11");
  expect(startOfWeek("2027-01-17")).toBe("2027-01-11");
  expect(startOfWeek("2027-01-01")).toBe("2026-12-28");
  expect(weekDays("2026-12-28")).toEqual([
    "2026-12-28",
    "2026-12-29",
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
  ]);
});

test("days are counted across a change of clocks", () => {
  expect(addDays("2027-03-27", 2)).toBe("2027-03-29");
  expect(addDays("2027-11-01", -2)).toBe("2027-10-30");
  expect(addWeeks("2027-03-22", 1)).toBe("2027-03-29");
  expect(addWeeks("2027-01-04", -1)).toBe("2026-12-28");
});

test("a week belongs to the month of its Thursday", () => {
  expect(monthOfWeek("2026-12-28")).toBe("2026-12");
  expect(monthOfWeek("2027-01-25")).toBe("2027-01");
  expect(monthOfWeek("2027-06-28")).toBe("2027-07");
});

test("months are counted across years", () => {
  expect(addMonths("2026-12", 1)).toBe("2027-01");
  expect(addMonths("2027-01", -1)).toBe("2026-12");
});

test("a month has all its days, each in the column of its weekday", () => {
  const january = monthDays("2027-01");

  expect(january).toHaveLength(31);
  expect(january.slice(0, 4).map(weekdayColumn)).toEqual([5, 6, 7, 1]);
  expect(january.at(-1)).toBe("2027-01-31");
  expect(monthDays("2028-02")).toHaveLength(29);
});

test("only a real date of this century is a date", () => {
  expect(isIsoDate("2028-02-29")).toBe(true);
  expect(
    ["2027-02-30", "2027-13-01", "2027-1-1", "9999-12-31", "", "abc"].filter(isIsoDate),
  ).toEqual([]);
  expect(["2027-01", "2027-13", "2027-00", "2027"].filter(isYearMonth)).toEqual(["2027-01"]);
});

test("today is the date in the given time zone", () => {
  const now = new Date("2027-01-12T22:30:00Z");

  expect(todayIn("Europe/Kyiv", now)).toBe("2027-01-13");
  expect(todayIn("UTC", now)).toBe("2027-01-12");
});

test("a range covers whole months", () => {
  expect(monthRange("2028-02")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  expect(monthRange("2026-12", "2027-02")).toEqual({ from: "2026-12-01", to: "2027-02-28" });
});

test("the range of a week also covers its month", () => {
  expect(weekAndMonthRange("2027-01-11")).toEqual({ from: "2027-01-01", to: "2027-01-31" });
  expect(weekAndMonthRange("2026-12-28")).toEqual({ from: "2026-12-01", to: "2027-01-03" });
  expect(weekAndMonthRange("2027-06-28")).toEqual({ from: "2027-06-28", to: "2027-07-31" });
});
