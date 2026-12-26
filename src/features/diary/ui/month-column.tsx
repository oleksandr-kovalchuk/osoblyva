import { monthOfWeek, type IsoDate } from "../lib/calendar";
import type { DiaryData } from "../lib/diary-data";
import { formatMonth } from "../lib/format";
import { MonthCalendar } from "./month-calendar";

type MonthColumnProps = {
  monday: IsoDate;
  today: IsoDate;
  data: DiaryData | null;
  onSelectDay: (date: IsoDate) => void;
};

/** The month on a computer's screen, where its days are big enough to click. */
export function MonthColumn({ monday, today, data, onSelectDay }: MonthColumnProps) {
  const month = monthOfWeek(monday);

  return (
    <div className="absolute inset-0 hidden flex-col gap-1.5 overflow-y-auto px-3 pt-4 pb-2 lg:flex">
      <h2 className="px-1 text-md font-semibold">{formatMonth(month)}</h2>
      <MonthCalendar
        size="compact"
        month={month}
        monday={monday}
        today={today}
        data={data}
        onSelect={onSelectDay}
      />
    </div>
  );
}
