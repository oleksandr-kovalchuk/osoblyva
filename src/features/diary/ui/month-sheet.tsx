"use client";

import { useState } from "react";

import { Dialog, DialogContent } from "@/shared/ui/dialog";

import { addMonths, type IsoDate, type YearMonth } from "../lib/calendar";
import type { DiaryData } from "../lib/diary-data";
import { formatMonth } from "../lib/format";
import { MonthCalendar } from "./month-calendar";
import { SheetHeader } from "./sheet-header";
import { useIsDesktop } from "./use-is-desktop";

const MONTH_LABELS = {
  close: "Закрити календар",
  previous: "Попередній місяць",
  next: "Наступний місяць",
};

type MonthSheetProps = {
  month: YearMonth | null;
  monday: IsoDate;
  today: IsoDate;
  data: DiaryData;
  onChangeMonth: (month: YearMonth) => void;
  onSelectDay: (date: IsoDate) => void;
  onClose: () => void;
};

export function MonthSheet({
  month,
  monday,
  today,
  data,
  onChangeMonth,
  onSelectDay,
  onClose,
}: MonthSheetProps) {
  const isDesktop = useIsDesktop();
  // Kept while the sheet slides away
  const [shownMonth, setShownMonth] = useState(month);
  if (month && month !== shownMonth) setShownMonth(month);

  return (
    <Dialog open={!!month && !isDesktop} onOpenChange={(open) => !open && onClose()}>
      {!!shownMonth && (
        <DialogContent>
          <SheetHeader
            title={formatMonth(shownMonth)}
            labels={MONTH_LABELS}
            onPrevious={() => onChangeMonth(addMonths(shownMonth, -1))}
            onNext={() => onChangeMonth(addMonths(shownMonth, 1))}
            onClose={onClose}
          />
          {/* Six weeks tall, so the arrows don't move */}
          <div className="min-h-78 pt-2">
            <MonthCalendar
              month={shownMonth}
              monday={monday}
              today={today}
              data={data}
              onSelect={onSelectDay}
            />
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
