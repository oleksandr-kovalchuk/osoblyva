import { cn } from "cn";

import type { IsoDate } from "../lib/calendar";
import { formatDayNumber, formatWeekday } from "../lib/format";

/** Screen readers get the full date beside it. */
export function DayLabel({ date, isToday }: { date: IsoDate; isToday: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex items-baseline gap-1.5 text-sm font-normal text-muted-foreground",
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
  );
}
