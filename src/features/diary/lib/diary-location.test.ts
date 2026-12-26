import { expect, test } from "vitest";

import { resolveLocation } from "./diary-location";

const TODAY = "2027-01-12";
const ID = "019b0b5e-7c3a-7d10-8f6e-0123456789ab";
const empty = { week: null, day: null, month: null, new: null, edit: null };

test("without parameters it is the current week", () => {
  expect(resolveLocation(empty, TODAY)).toEqual({
    monday: "2027-01-11",
    day: null,
    month: null,
    form: null,
  });
});

test("any day of a week opens that week", () => {
  expect(resolveLocation({ ...empty, week: "2027-01-20" }, TODAY).monday).toBe("2027-01-18");
});

test("a day matters more than a week", () => {
  const location = resolveLocation({ ...empty, day: "2027-01-19", week: "2027-01-11" }, TODAY);

  expect(location).toMatchObject({ day: "2027-01-19", monday: "2027-01-18" });
});

test("reads the month and the form", () => {
  expect(resolveLocation({ ...empty, month: "2027-02" }, TODAY).month).toBe("2027-02");
  expect(resolveLocation({ ...empty, edit: ID }, TODAY).form).toEqual({ kind: "edit", id: ID });
  expect(resolveLocation({ ...empty, new: "2027-01-19" }, TODAY)).toMatchObject({
    monday: "2027-01-18",
    form: { kind: "new", date: "2027-01-19" },
  });
});

test("garbage leads to the current week with nothing open", () => {
  const garbage = {
    week: "2027-13-99",
    day: "tomorrow",
    month: "2027-13",
    new: "1",
    edit: "not-a-uuid",
  };

  expect(resolveLocation(garbage, TODAY)).toEqual(resolveLocation(empty, TODAY));
});
