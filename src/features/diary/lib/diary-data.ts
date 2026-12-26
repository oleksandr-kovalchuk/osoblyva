import type { Appointment } from "../server/appointments";
import type { DateRange, IsoDate } from "./calendar";
import type { KnownClient } from "./match-clients";

export type DiaryData = {
  /** The days whose appointments are loaded. */
  range: DateRange;
  appointments: Appointment[];
  /** For more days than the range: the calendars show only how busy a day is. */
  counts: Record<IsoDate, number>;
  clients: KnownClient[];
};

/** Null while the day isn't loaded, which is not the same as a free day. */
export function readDay(data: DiaryData | null, date: IsoDate): Appointment[] | null {
  if (!data || date < data.range.from || date > data.range.to) return null;
  return data.appointments.filter((appointment) => appointment.date === date);
}
