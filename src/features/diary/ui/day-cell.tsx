"use client";

import { cn } from "cn";

import type { IsoDate } from "../lib/calendar";
import { formatCount, formatDayNumber, formatDayTitle, formatWeekday } from "../lib/format";
import type { Appointment } from "../server/appointments";
import { useFittingRows } from "./use-fitting-rows";

type DayCellProps = {
  date: IsoDate;
  isToday: boolean;
  /** Null while they load. */
  appointments: Appointment[] | null;
  onOpenDay: (date: IsoDate) => void;
  onOpenNew: (date: IsoDate) => void;
};

function LoadingRows() {
  return (
    <span className="flex animate-pulse flex-col gap-2 pt-1.5">
      <span className="h-2.5 w-4/5 rounded-sm bg-foreground/8" />
      <span className="h-2.5 w-3/5 rounded-sm bg-foreground/8" />
    </span>
  );
}

export function DayCell({ date, isToday, appointments, onOpenDay, onOpenNew }: DayCellProps) {
  const { ref, visible, hidden } = useFittingRows(appointments?.length ?? 0);
  const title = formatDayTitle(date);
  const isFree = appointments?.length === 0;

  return (
    <button
      type="button"
      aria-current={isToday ? "date" : undefined}
      className="absolute inset-0 flex flex-col gap-1.5 pt-2 pr-2 pb-1.5 pl-3 text-start hover:bg-primary/5 focus-visible:-outline-offset-3"
      onClick={() => (isFree ? onOpenNew(date) : onOpenDay(date))}
    >
      <span className="sr-only">
        {appointments ? `${title}, ${formatCount(appointments.length)}` : title}
      </span>
      <span
        aria-hidden
        className={cn(
          "flex items-baseline gap-1.5 text-sm text-muted-foreground",
          isToday && "text-primary",
        )}
      >
        <strong
          className={cn(
            "text-2xl leading-none font-bold tracking-tight",
            !isToday && "text-foreground",
          )}
        >
          {formatDayNumber(date)}
        </strong>
        <span>{isToday ? "сьогодні" : formatWeekday(date)}</span>
      </span>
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
