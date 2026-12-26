"use client";

import { cn } from "cn";

import { addWeeks, weekDays, type IsoDate, type YearMonth } from "../lib/calendar";
import { readDay, type DiaryData } from "../lib/diary-data";
import { DayCell } from "./day-cell";
import { DayColumn } from "./day-column";
import { MonthColumn } from "./month-column";
import { MonthTile } from "./month-tile";
import { useSwipe } from "./use-swipe";
import { WEEK_GRID_CLASS, weekCellVariants } from "./week-layout";

type WeekGridProps = {
  monday: IsoDate;
  today: IsoDate;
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
    onSwipeLeft: () => onGoToWeek(addWeeks(monday, 1)),
    onSwipeRight: () => onGoToWeek(addWeeks(monday, -1)),
  });

  return (
    <ul className={cn(WEEK_GRID_CLASS, "touch-pan-y touch-pinch-zoom")} {...swipeHandlers}>
      {weekDays(monday).map((date) => (
        <li key={date} className={weekCellVariants({ isToday: date === today })}>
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
      <li className={weekCellVariants()}>
        <MonthTile monday={monday} data={data} onOpenMonth={onOpenMonth} />
        <MonthColumn monday={monday} today={today} data={data} onSelectDay={onSelectDay} />
      </li>
    </ul>
  );
}
