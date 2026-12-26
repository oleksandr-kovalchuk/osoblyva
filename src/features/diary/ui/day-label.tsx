import { cva } from "class-variance-authority";

import type { IsoDate } from "../lib/calendar";
import { formatDayNumber, formatWeekday } from "../lib/format";

const labelVariants = cva("flex items-baseline gap-1.5 text-sm font-normal", {
  variants: { isToday: { true: "text-primary", false: "text-muted-foreground" } },
});

const numberVariants = cva("text-2xl leading-none font-bold tracking-tight", {
  variants: { isToday: { true: "", false: "text-foreground" } },
});

/** Screen readers get the full date beside it. */
export function DayLabel({ date, isToday }: { date: IsoDate; isToday: boolean }) {
  return (
    <span aria-hidden className={labelVariants({ isToday })}>
      <strong className={numberVariants({ isToday })}>{formatDayNumber(date)}</strong>
      <span>{isToday ? "сьогодні" : formatWeekday(date)}</span>
    </span>
  );
}
