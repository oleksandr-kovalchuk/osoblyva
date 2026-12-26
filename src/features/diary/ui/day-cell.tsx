"use client";

import type { IsoDate } from "../lib/calendar";
import { formatCount, formatDayTitle } from "../lib/format";
import type { Appointment } from "../server/appointments";
import { DayLabel } from "./day-label";
import { LoadingRows } from "./loading-rows";
import { useFittingRows } from "./use-fitting-rows";

type DayCellProps = {
  date: IsoDate;
  isToday: boolean;
  /** Null while they load. */
  appointments: Appointment[] | null;
  onOpenDay: (date: IsoDate) => void;
  onOpenNew: (date: IsoDate) => void;
};

/** A day on a phone: as many times and names as fit; a tap shows the rest. */
export function DayCell({ date, isToday, appointments, onOpenDay, onOpenNew }: DayCellProps) {
  const { ref, visible, hidden } = useFittingRows(appointments?.length ?? 0);
  const title = formatDayTitle(date);
  const isFree = appointments?.length === 0;

  return (
    <button
      type="button"
      aria-current={isToday ? "date" : undefined}
      className="absolute inset-0 flex flex-col gap-1.5 pt-2 pr-2 pb-1.5 pl-3 text-start hover:bg-primary/5 focus-visible:-outline-offset-3 lg:hidden"
      onClick={() => (isFree ? onOpenNew(date) : onOpenDay(date))}
    >
      <span className="sr-only">
        {appointments ? `${title}, ${formatCount(appointments.length)}` : title}
      </span>
      <DayLabel date={date} isToday={isToday} />
      <span ref={ref} className="min-h-0 w-full flex-1 overflow-hidden text-sm leading-5.25">
        {appointments?.slice(0, visible).map(({ id, time, clientName }) => (
          <span key={id} className="flex gap-1.5">
            <span className="font-semibold tabular-nums">{time}</span>
            <span className="truncate">{clientName}</span>
          </span>
        ))}
        {hidden > 0 && <span className="block text-muted-foreground">ще {hidden}</span>}
        {!appointments && <LoadingRows />}
      </span>
    </button>
  );
}
