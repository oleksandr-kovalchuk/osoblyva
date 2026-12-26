import type { Appointment } from "../server/appointments";
import type { DateRange, IsoDate } from "./calendar";
import type { KnownClient } from "./match-clients";

export type DiaryData = {
  /** The days whose appointments are loaded. */
  range: DateRange;
  appointments: Appointment[];
  /** Appointments per day, for more days than the range; a free day isn't in it. */
  counts: Record<IsoDate, number>;
  countsRange: DateRange;
  clients: KnownClient[];
};

/** What a page's data was asked for, known before the data arrives. */
export type LoadedPeriod = Pick<DiaryData, "countsRange"> & { monday: IsoDate };

function isIn({ from, to }: DateRange, date: IsoDate): boolean {
  return date >= from && date <= to;
}

/** Null while the day isn't loaded, which is not the same as a free day. */
export function readDay(data: DiaryData | null, date: IsoDate): Appointment[] | null {
  if (!data || !isIn(data.range, date)) return null;
  return data.appointments.filter((appointment) => appointment.date === date);
}

/** Null while the day's month isn't loaded. */
export function readCount(data: DiaryData | null, date: IsoDate): number | null {
  if (!data || !isIn(data.countsRange, date)) return null;
  return data.counts[date] ?? 0;
}
