import type { Appointment } from "../server/appointments";
import type { DateRange, IsoDate } from "./calendar";

/** The appointments of the loaded days. */
export type DiaryData = DateRange & { appointments: Appointment[] };

/** Null while the day isn't loaded, which is not the same as a free day. */
export function readDay(data: DiaryData | null, date: IsoDate): Appointment[] | null {
  if (!data || date < data.from || date > data.to) return null;
  return data.appointments.filter((appointment) => appointment.date === date);
}

export function countAppointments(appointments: Appointment[]): Record<IsoDate, number> {
  const counts: Record<IsoDate, number> = {};
  for (const { date } of appointments) counts[date] = (counts[date] ?? 0) + 1;
  return counts;
}
