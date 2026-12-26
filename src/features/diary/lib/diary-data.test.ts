import { expect, test } from "vitest";

import { readCount, readDay } from "./diary-data";

test("a day outside the loaded range is unknown, not free", () => {
  const appointments = ["2027-01-12", "2027-01-12", "2027-01-15"].map((date, index) => ({
    id: String(index),
    date,
    time: "10:00",
    clientName: "Оля",
    phone: null,
    note: null,
  }));
  const range = { from: "2027-01-01", to: "2027-01-31" };
  const data = {
    range,
    appointments,
    counts: { "2027-02-10": 2 },
    countsRange: { from: "2026-12-01", to: "2027-02-28" },
    clients: [],
  };

  expect(readDay(data, "2027-01-12")?.map(({ id }) => id)).toEqual(["0", "1"]);
  expect(readDay(data, "2027-01-13")).toEqual([]);
  expect(readDay(data, "2027-02-01")).toBeNull();
  expect(readDay(null, "2027-01-12")).toBeNull();

  expect(readCount(data, "2027-02-10")).toBe(2);
  expect(readCount(data, "2027-02-11")).toBe(0);
  expect(readCount(data, "2027-03-01")).toBeNull();
  expect(readCount(null, "2027-02-10")).toBeNull();
});
