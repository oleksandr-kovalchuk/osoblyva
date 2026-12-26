import type { Appointment } from "../server/appointments";
import type { DateRange, IsoDate } from "./calendar";
import type { KnownClient } from "./match-clients";

export type DiaryData = {
  range: DateRange;
  appointments: Appointment[];
  /** Without free days. */
  counts: Record<IsoDate, number>;
  countsRange: DateRange;
  clients: KnownClient[];
};

/** Known before the data arrives. */
export type LoadedPeriod = Pick<DiaryData, "countsRange"> & { monday: IsoDate };

function isIn({ from, to }: DateRange, date: IsoDate): boolean {
  return date >= from && date <= to;
}

/** Null: not loaded, unlike a free day. */
export function readDay(data: DiaryData | null, date: IsoDate): Appointment[] | null {
  if (!data || !isIn(data.range, date)) return null;
  return data.appointments.filter((appointment) => appointment.date === date);
}

export function readCount(data: DiaryData | null, date: IsoDate): number | null {
  if (!data || !isIn(data.countsRange, date)) return null;
  return data.counts[date] ?? 0;
}
