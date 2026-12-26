const MAX_HOUR = 23;
const MAX_MINUTE = 59;

/** The hour's digits: "14" of "1430", but "9" of "930", since there is no hour 93. */
function countHourDigits(digits: string): number {
  return Number(digits.slice(0, 2)) <= MAX_HOUR ? 2 : 1;
}

/** What the time field shows while someone types: puts the colon in by itself. */
export function typeTime(raw: string): string {
  const separated = /^\D*(\d{1,2})\D+(\d{0,2})/.exec(raw);
  if (separated) return `${separated[1]}:${separated[2]}`;

  const digits = raw.replaceAll(/\D/g, "");
  const hourDigits = countHourDigits(digits);
  const minutes = digits.slice(hourDigits, hourDigits + 2);
  return digits.slice(0, hourDigits) + (minutes && `:${minutes}`);
}

/** "9", "930" and "9:30" as "09:00" and "09:30"; null when it isn't a time. */
export function parseTime(raw: string): string | null {
  const match = /^(\d{1,2})(?::(\d{2})?)?$/.exec(typeTime(raw));
  if (!match) return null;
  const [, hour = "", minute = "00"] = match;
  if (Number(hour) > MAX_HOUR || Number(minute) > MAX_MINUTE) return null;
  return `${hour.padStart(2, "0")}:${minute}`;
}
