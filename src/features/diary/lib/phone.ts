const SEPARATORS = /[\s().\-–]/g;
const DIALABLE = /^\+?\d+$/;

/** A link that dials the number, or null when the field holds more than a number. */
export function toTelHref(phone: string): string | null {
  const number = phone.replace(SEPARATORS, "");
  return DIALABLE.test(number) ? `tel:${number}` : null;
}
