import { addDays, monthOf, type IsoDate, type YearMonth } from "./calendar";

const LOCALE = "uk-UA";
const SUNDAY_OFFSET = 6;

function createFormatter(options: Intl.DateTimeFormatOptions) {
  const formatter = new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: "UTC" });
  return (date: IsoDate) => formatter.format(new Date(`${date}T00:00:00Z`));
}

const formatLongWeekday = createFormatter({ weekday: "long" });
const formatMonthName = createFormatter({ month: "long" });
const formatYear = createFormatter({ year: "numeric" });

const pluralRules = new Intl.PluralRules(LOCALE);
const COUNT_WORDS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "запис", few: "записи" };

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);
}

/** "12" */
export const formatDayNumber = createFormatter({ day: "numeric" });

/** "12 січня" */
export const formatDayMonth = createFormatter({ day: "numeric", month: "long" });

/** "вт" */
export const formatWeekday = createFormatter({ weekday: "short" });

/** "11–17 січня". Not `formatRange`, which adds a year to a week between two years. */
export function formatWeekRange(monday: IsoDate): string {
  const sunday = addDays(monday, SUNDAY_OFFSET);
  return monthOf(monday) === monthOf(sunday)
    ? `${formatDayNumber(monday)}–${formatDayMonth(sunday)}`
    : `${formatDayMonth(monday)} – ${formatDayMonth(sunday)}`;
}

/** "Вівторок, 12 січня" */
export function formatDayTitle(date: IsoDate): string {
  return `${capitalize(formatLongWeekday(date))}, ${formatDayMonth(date)}`;
}

/** "Січень 2027". Not one format, which adds "р." to the year. */
export function formatMonth(month: YearMonth): string {
  const firstDay = `${month}-01`;
  return `${capitalize(formatMonthName(firstDay))} ${formatYear(firstDay)}`;
}

/** "3 записи", or "вільний день" when there are none. */
export function formatCount(count: number): string {
  if (count === 0) return "вільний день";
  return `${count} ${COUNT_WORDS[pluralRules.select(count)] ?? "записів"}`;
}
