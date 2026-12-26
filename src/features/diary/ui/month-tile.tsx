import { monthGrid, monthOfWeek, startOfWeek, type IsoDate, type YearMonth } from "../lib/calendar";
import { formatMonth } from "../lib/format";
import { Nail } from "./nail";

type MonthTileProps = {
  monday: IsoDate;
  counts: Record<IsoDate, number>;
  onOpenMonth: (month: YearMonth) => void;
};

export function MonthTile({ monday, counts, onOpenMonth }: MonthTileProps) {
  const month = monthOfWeek(monday);
  const grid = monthGrid(month);
  const firstDayColumn = grid.lastIndexOf(null) + 2;

  return (
    <button
      type="button"
      aria-label={`Календар місяця: ${formatMonth(month)}`}
      className="absolute inset-0 flex flex-col gap-2 pt-2.5 pr-3 pb-2 pl-3 text-start hover:bg-primary/5 focus-visible:-outline-offset-3"
      onClick={() => onOpenMonth(month)}
    >
      <span className="text-sm font-semibold">{formatMonth(month)}</span>
      <span className="grid min-h-0 w-full flex-1 auto-rows-[minmax(0,1.0625rem)] grid-cols-7 gap-1">
        {grid
          .filter((date) => date !== null)
          .map((date, index) => (
            <span
              key={date}
              className="grid"
              style={index === 0 ? { gridColumnStart: firstDayColumn } : undefined}
            >
              <Nail
                size="mini"
                count={counts[date] ?? 0}
                state={startOfWeek(date) === monday ? "selected" : "plain"}
              />
            </span>
          ))}
      </span>
    </button>
  );
}
