"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/shared/ui/button";

import { addDays, startOfWeek, weekDays, type IsoDate } from "../lib/calendar";
import { formatDayNumber, formatDayTitle, formatWeekRange, formatWeekday } from "../lib/format";
import { Nail } from "./nail";

const WEEK_DAYS = 7;

type DayPickerProps = {
  date: IsoDate;
  counts: Record<IsoDate, number>;
  onChange: (date: IsoDate) => void;
};

/** The seven days of a week; the arrows move to the same day of another week. */
export function DayPicker({ date, counts, onChange }: DayPickerProps) {
  const monday = startOfWeek(date);

  return (
    <fieldset aria-label="День" className="flex min-w-0 flex-col gap-1">
      <div className="-mx-3 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          aria-label="На тиждень раніше"
          onClick={() => onChange(addDays(date, -WEEK_DAYS))}
        >
          <ChevronLeftIcon aria-hidden />
        </Button>
        <span className="text-sm text-muted-foreground">{formatWeekRange(monday)}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="На тиждень пізніше"
          onClick={() => onChange(addDays(date, WEEK_DAYS))}
        >
          <ChevronRightIcon aria-hidden />
        </Button>
      </div>
      <div className="-mx-1.5 grid grid-cols-7">
        {weekDays(monday).map((day) => (
          <button
            key={day}
            type="button"
            aria-pressed={day === date}
            className="min-w-11 rounded-lg py-1 text-xs text-muted-foreground hover:bg-accent focus-visible:-outline-offset-2"
            onClick={() => onChange(day)}
          >
            <span className="sr-only">{formatDayTitle(day)}</span>
            <span aria-hidden className="flex flex-col items-center gap-1">
              <Nail count={counts[day] ?? 0} state={day === date ? "selected" : "plain"}>
                {formatDayNumber(day)}
              </Nail>
              {formatWeekday(day)}
            </span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
