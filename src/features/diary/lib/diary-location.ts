import { isIsoDate, isYearMonth, startOfWeek, type IsoDate, type YearMonth } from "./calendar";

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export type DiaryLocation = {
  monday: IsoDate;
  day: IsoDate | null;
  month: YearMonth | null;
  form: { kind: "new"; date: IsoDate } | { kind: "edit"; id: string } | null;
};

export type DiaryParams = Record<"week" | "day" | "month" | "new" | "edit", string | null>;

function keepIf(isValid: (value: string) => boolean, value: string | null): string | null {
  return value !== null && isValid(value) ? value : null;
}

function resolveForm(newDate: IsoDate | null, id: string | null): DiaryLocation["form"] {
  if (id) return { kind: "edit", id };
  return newDate ? { kind: "new", date: newDate } : null;
}

/** What the address opens; an invalid parameter counts as absent. */
export function resolveLocation(params: DiaryParams, today: IsoDate): DiaryLocation {
  const day = keepIf(isIsoDate, params.day);
  const week = keepIf(isIsoDate, params.week);
  const newDate = keepIf(isIsoDate, params.new);
  const id = keepIf((value) => UUID.test(value), params.edit);

  return {
    monday: startOfWeek(day ?? week ?? newDate ?? today),
    day,
    month: keepIf(isYearMonth, params.month),
    form: resolveForm(newDate, id),
  };
}
