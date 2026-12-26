"use client";

import { cn } from "cn";

import { addDays, weekDays, type IsoDate, type YearMonth } from "../lib/calendar";
import { readDay, type DiaryData } from "../lib/diary-data";
import { DayCell } from "./day-cell";
import { DayColumn } from "./day-column";
import { MonthColumn } from "./month-column";
import { MonthTile } from "./month-tile";
import { useSwipe } from "./use-swipe";
import { WEEK_CELL_CLASS, WEEK_GRID_CLASS } from "./week-layout";

const WEEK_DAYS = 7;
// The content is absolute, so a long day doesn't stretch the row
const CELL_CLASS = cn(WEEK_CELL_CLASS, "relative");

type WeekGridProps = {
  monday: IsoDate;
  today: IsoDate;
  /** Null while it loads. */
  data: DiaryData | null;
  onGoToWeek: (monday: IsoDate) => void;
  onOpenDay: (date: IsoDate) => void;
  onOpenNew: (date: IsoDate) => void;
  onOpenMonth: (month: YearMonth) => void;
  onEdit: (id: string) => void;
  onSelectDay: (date: IsoDate) => void;
};

export function WeekGrid({
  monday,
  today,
  data,
  onGoToWeek,
  onOpenDay,
  onOpenNew,
  onOpenMonth,
  onEdit,
  onSelectDay,
}: WeekGridProps) {
  const swipeHandlers = useSwipe({
    onSwipeLeft: () => onGoToWeek(addDays(monday, WEEK_DAYS)),
    onSwipeRight: () => onGoToWeek(addDays(monday, -WEEK_DAYS)),
  });

  return (
    <ul className={cn(WEEK_GRID_CLASS, "touch-pan-y touch-pinch-zoom")} {...swipeHandlers}>
      {weekDays(monday).map((date) => (
        <li key={date} className={cn(CELL_CLASS, date === today && "bg-today")}>
          <DayCell
            date={date}
            isToday={date === today}
            appointments={readDay(data, date)}
            onOpenDay={onOpenDay}
            onOpenNew={onOpenNew}
          />
          <DayColumn
            date={date}
            isToday={date === today}
            appointments={readDay(data, date)}
            onEdit={onEdit}
            onAdd={onOpenNew}
          />
        </li>
      ))}
      <li className={CELL_CLASS}>
        <MonthTile monday={monday} data={data} onOpenMonth={onOpenMonth} />
        <MonthColumn monday={monday} today={today} data={data} onSelectDay={onSelectDay} />
      </li>
    </ul>
  );
}
