import { expect, test } from "vitest";

import { readDay } from "./diary-data";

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
  const data = { range, appointments, counts: {}, clients: [] };

  expect(readDay(data, "2027-01-12")?.map(({ id }) => id)).toEqual(["0", "1"]);
  expect(readDay(data, "2027-01-13")).toEqual([]);
  expect(readDay(data, "2027-02-01")).toBeNull();
  expect(readDay(null, "2027-01-12")).toBeNull();
});
