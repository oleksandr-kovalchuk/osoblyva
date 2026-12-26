const MAX_HOUR = 23;
const MAX_MINUTE = 59;

/** "1430" has 2, "930" has 1. */
function countHourDigits(digits: string): number {
  return Number(digits.slice(0, 2)) <= MAX_HOUR ? 2 : 1;
}

export function typeTime(raw: string): string {
  const separated = /^\D*(\d{1,2})\D+(\d{0,2})/.exec(raw);
  if (separated) return `${separated[1]}:${separated[2]}`;

  const digits = raw.replaceAll(/\D/g, "");
  const hourDigits = countHourDigits(digits);
  const minutes = digits.slice(hourDigits, hourDigits + 2);
  return digits.slice(0, hourDigits) + (minutes && `:${minutes}`);
}

export function parseTime(raw: string): string | null {
  const match = /^(\d{1,2})(?::(\d{2})?)?$/.exec(typeTime(raw));
  if (!match) return null;
  const [, hour = "", minute = "00"] = match;
  if (Number(hour) > MAX_HOUR || Number(minute) > MAX_MINUTE) return null;
  return `${hour.padStart(2, "0")}:${minute}`;
}
