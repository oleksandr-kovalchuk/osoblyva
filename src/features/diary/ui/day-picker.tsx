"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useId } from "react";

import { Button } from "@/shared/ui/button";
import { FieldError } from "@/shared/ui/field";

import { addWeeks, startOfWeek, weekDays, type IsoDate } from "../lib/calendar";
import { formatDayNumber, formatDayTitle, formatWeekRange, formatWeekday } from "../lib/format";
import { Nail } from "./nail";

type DayPickerProps = {
  date: IsoDate;
  counts: Record<IsoDate, number>;
  error: string | undefined;
  onChange: (date: IsoDate) => void;
};

export function DayPicker({ date, counts, error, onChange }: DayPickerProps) {
  const errorId = useId();
  const monday = startOfWeek(date);

  return (
    <fieldset aria-label="День" aria-describedby={errorId} className="flex min-w-0 flex-col gap-1">
      <div className="-mx-3 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          aria-label="На тиждень раніше"
          onClick={() => onChange(addWeeks(date, -1))}
        >
          <ChevronLeftIcon aria-hidden />
        </Button>
        <span className="text-sm text-muted-foreground">{formatWeekRange(monday)}</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="На тиждень пізніше"
          onClick={() => onChange(addWeeks(date, 1))}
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
      <FieldError id={errorId}>{error}</FieldError>
    </fieldset>
  );
}
