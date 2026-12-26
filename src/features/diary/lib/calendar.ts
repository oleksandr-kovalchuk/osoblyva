/** A calendar date, such as "2027-01-12". */
export type IsoDate = string;
/** Such as "2027-01". */
export type YearMonth = string;
/** Both days included. */
export type DateRange = { from: IsoDate; to: IsoDate };

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS_IN_WEEK = 7;
const THURSDAY_OFFSET = 3;
const SUNDAY_OFFSET = 6;

function toUtc(date: IsoDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

function toIsoDate(date: Date): IsoDate {
  return date.toISOString().slice(0, "YYYY-MM-DD".length);
}

/** Days since Monday. */
function weekdayIndex(date: IsoDate): number {
  return (toUtc(date).getUTCDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK;
}

/** Only this century: a year such as 9999 can come only from a mistyped address. */
export function isIsoDate(value: string): boolean {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = toUtc(value);
  return !Number.isNaN(date.getTime()) && toIsoDate(date) === value;
}

export function isYearMonth(value: string): boolean {
  return isIsoDate(`${value}-01`);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return toIsoDate(new Date(toUtc(date).getTime() + days * DAY_MS));
}

export function startOfWeek(date: IsoDate): IsoDate {
  return addDays(date, -weekdayIndex(date));
}

export function weekDays(monday: IsoDate): IsoDate[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(monday, index));
}

export function monthOf(date: IsoDate): YearMonth {
  return date.slice(0, "YYYY-MM".length);
}

/** The month that holds most of the week. */
export function monthOfWeek(monday: IsoDate): YearMonth {
  return monthOf(addDays(monday, THURSDAY_OFFSET));
}

export function addMonths(month: YearMonth, months: number): YearMonth {
  const date = toUtc(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return monthOf(toIsoDate(date));
}

/** From the first day of one month to the last day of another, by default the same one. */
export function monthRange(month: YearMonth, lastMonth = month): DateRange {
  return { from: `${month}-01`, to: addDays(`${addMonths(lastMonth, 1)}-01`, -1) };
}

/** What the week's screen shows: the week itself and the month in its corner. */
export function weekAndMonthRange(monday: IsoDate): DateRange {
  const sunday = addDays(monday, SUNDAY_OFFSET);
  const month = monthRange(monthOfWeek(monday));
  return {
    from: monday < month.from ? monday : month.from,
    to: sunday > month.to ? sunday : month.to,
  };
}

/** The days of a month for a grid of weeks, with nulls before the first one. */
export function monthGrid(month: YearMonth): (IsoDate | null)[] {
  const firstDay = `${month}-01`;
  const nextMonth = toUtc(`${addMonths(month, 1)}-01`);
  const length = (nextMonth.getTime() - toUtc(firstDay).getTime()) / DAY_MS;
  return [
    ...Array.from({ length: weekdayIndex(firstDay) }, () => null),
    ...Array.from({ length }, (_, index) => addDays(firstDay, index)),
  ];
}

export function todayIn(timeZone: string, now: Date): IsoDate {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const read = (type: "year" | "month" | "day") => parts.find((part) => part.type === type)?.value;
  return `${read("year")}-${read("month")}-${read("day")}`;
}
