import {
  monthDays,
  monthOfWeek,
  startOfWeek,
  weekdayColumn,
  type IsoDate,
  type YearMonth,
} from "../lib/calendar";
import { readCount, type DiaryData } from "../lib/diary-data";
import { formatMonth } from "../lib/format";
import { Nail } from "./nail";

type MonthTileProps = {
  monday: IsoDate;
  data: DiaryData | null;
  onOpenMonth: (month: YearMonth) => void;
};

export function MonthTile({ monday, data, onOpenMonth }: MonthTileProps) {
  const month = monthOfWeek(monday);

  return (
    <button
      type="button"
      aria-label={`Календар місяця: ${formatMonth(month)}`}
      className="absolute inset-0 flex flex-col gap-2 pt-2.5 pr-3 pb-2 pl-3 text-start hover:bg-primary/5 focus-visible:-outline-offset-3 lg:hidden"
      onClick={() => onOpenMonth(month)}
    >
      <span className="text-sm font-semibold">{formatMonth(month)}</span>
      <span className="grid min-h-0 w-full flex-1 auto-rows-[minmax(0,1.0625rem)] grid-cols-7 gap-1">
        {monthDays(month).map((date) => (
          <span key={date} className="grid" style={{ gridColumnStart: weekdayColumn(date) }}>
            <Nail
              size="mini"
              count={readCount(data, date) ?? 0}
              state={startOfWeek(date) === monday ? "selected" : "plain"}
            />
          </span>
        ))}
      </span>
    </button>
  );
}
