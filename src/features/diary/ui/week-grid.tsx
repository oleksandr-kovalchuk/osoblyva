"use client";

import { cn } from "cn";

import { addDays, weekDays, type IsoDate, type YearMonth } from "../lib/calendar";
import { countAppointments, readDay, type DiaryData } from "../lib/diary-data";
import { DayCell } from "./day-cell";
import { MonthTile } from "./month-tile";
import { useSwipe } from "./use-swipe";

const WEEK_DAYS = 7;
// Its content is absolute, so a long day doesn't stretch the row
const CELL = "relative border-b nth-[4n]:border-b-0 nth-[-n+4]:border-e";

type WeekGridProps = {
  monday: IsoDate;
  today: IsoDate;
  /** Null while it loads. */
  data: DiaryData | null;
  onGoToWeek: (monday: IsoDate) => void;
  onOpenDay: (date: IsoDate) => void;
  onOpenNew: (date: IsoDate) => void;
  onOpenMonth: (month: YearMonth) => void;
};

export function WeekGrid({
  monday,
  today,
  data,
  onGoToWeek,
  onOpenDay,
  onOpenNew,
  onOpenMonth,
}: WeekGridProps) {
  const swipeHandlers = useSwipe({
    onSwipeLeft: () => onGoToWeek(addDays(monday, WEEK_DAYS)),
    onSwipeRight: () => onGoToWeek(addDays(monday, -WEEK_DAYS)),
  });

  return (
    <ul
      className="grid flex-1 touch-pan-y grid-flow-col grid-cols-2 grid-rows-[repeat(4,minmax(7rem,1fr))] border-t"
      {...swipeHandlers}
    >
      {weekDays(monday).map((date) => (
        <li key={date} className={cn(CELL, date === today && "bg-today")}>
          <DayCell
            date={date}
            isToday={date === today}
            appointments={readDay(data, date)}
            onOpenDay={onOpenDay}
            onOpenNew={onOpenNew}
          />
        </li>
      ))}
      <li className={CELL}>
        <MonthTile
          monday={monday}
          counts={countAppointments(data?.appointments ?? [])}
          onOpenMonth={onOpenMonth}
        />
      </li>
    </ul>
  );
}
