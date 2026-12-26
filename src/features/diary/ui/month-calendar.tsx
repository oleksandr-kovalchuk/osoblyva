import { cn } from "cn";

import {
  monthDays,
  startOfWeek,
  weekDays,
  weekdayColumn,
  type IsoDate,
  type YearMonth,
} from "../lib/calendar";
import { readCount, type DiaryData } from "../lib/diary-data";
import { formatCount, formatDayNumber, formatDayTitle, formatWeekday } from "../lib/format";
import { Nail } from "./nail";

type MonthCalendarProps = {
  size?: "compact" | "full";
  month: YearMonth;
  /** The open week. */
  monday: IsoDate;
  today: IsoDate;
  data: DiaryData | null;
  onSelect: (date: IsoDate) => void;
};

export function MonthCalendar({
  size = "full",
  month,
  monday,
  today,
  data,
  onSelect,
}: MonthCalendarProps) {
  return (
    <div className="grid grid-cols-7 gap-y-1">
      {weekDays(monday).map((date) => (
        <span key={date} aria-hidden className="pb-1 text-center text-xs text-muted-foreground">
          {formatWeekday(date)}
        </span>
      ))}
      {monthDays(month).map((date) => {
        const count = readCount(data, date);
        const title = formatDayTitle(date);
        return (
          <button
            key={date}
            type="button"
            aria-current={date === today ? "date" : undefined}
            className="grid min-w-0 justify-items-center rounded-lg hover:bg-accent focus-visible:-outline-offset-2"
            style={{ gridColumnStart: weekdayColumn(date) }}
            onClick={() => onSelect(date)}
          >
            <span className="sr-only">
              {count === null ? title : `${title}, ${formatCount(count)}`}
            </span>
            <span aria-hidden className={cn(count === null && "animate-pulse")}>
              <Nail
                size={size}
                count={count ?? 0}
                state={startOfWeek(date) === monday ? "selected" : "plain"}
              >
                {formatDayNumber(date)}
              </Nail>
            </span>
          </button>
        );
      })}
    </div>
  );
}
