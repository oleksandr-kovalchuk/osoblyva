import { expect, test } from "vitest";

import { countAppointments, readDay } from "./diary-data";

const appointments = ["2027-01-12", "2027-01-12", "2027-01-15"].map((date, index) => ({
  id: String(index),
  date,
  time: "10:00",
  clientName: "Оля",
  phone: null,
  note: null,
}));
const data = { from: "2027-01-01", to: "2027-01-31", appointments };

test("a day outside the loaded range is unknown, not free", () => {
  expect(readDay(data, "2027-01-12")?.map(({ id }) => id)).toEqual(["0", "1"]);
  expect(readDay(data, "2027-01-13")).toEqual([]);
  expect(readDay(data, "2027-02-01")).toBeNull();
  expect(readDay(null, "2027-01-12")).toBeNull();
});

test("counts appointments by day", () => {
  expect(countAppointments(appointments)).toEqual({ "2027-01-12": 2, "2027-01-15": 1 });
});
