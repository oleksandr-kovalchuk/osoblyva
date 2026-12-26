"use client";

import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/shared/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/shared/ui/dialog";

import { addDays, type IsoDate } from "../lib/calendar";
import { readDay, type DiaryData } from "../lib/diary-data";
import { formatDayMonth, formatDayTitle } from "../lib/format";
import type { Appointment } from "../server/appointments";
import { AppointmentRow } from "./appointment-row";
import { useSwipe } from "./use-swipe";

type DaySheetProps = {
  /** Null while the sheet is closed. */
  date: IsoDate | null;
  data: DiaryData;
  onChangeDay: (date: IsoDate) => void;
  onEdit: (id: string) => void;
  onAdd: (date: IsoDate) => void;
  onClose: () => void;
};

type DayListProps = { appointments: Appointment[] | null; onEdit: (id: string) => void };

function DayList({ appointments, onEdit }: DayListProps) {
  if (!appointments) {
    return (
      <div className="flex animate-pulse flex-col gap-3 py-4" aria-hidden>
        <div className="h-4 w-3/5 rounded-sm bg-muted" />
        <div className="h-4 w-2/5 rounded-sm bg-muted" />
      </div>
    );
  }
  if (appointments.length === 0) return <p className="py-4 text-muted-foreground">Вільний день</p>;
  return (
    <ul className="-mx-2 min-h-0 divide-y overflow-y-auto overscroll-contain px-2">
      {appointments.map((appointment) => (
        <AppointmentRow key={appointment.id} appointment={appointment} onEdit={onEdit} showCall />
      ))}
    </ul>
  );
}

export function DaySheet({ date, data, onChangeDay, onEdit, onAdd, onClose }: DaySheetProps) {
  // The day stays on the sheet while it slides away
  const [shownDate, setShownDate] = useState(date);
  if (date && date !== shownDate) setShownDate(date);
  const swipeHandlers = useSwipe({ onSwipeDown: onClose });

  return (
    <Dialog open={!!date} onOpenChange={(open) => !open && onClose()}>
      {shownDate && (
        <DialogContent className="overflow-hidden">
          {/* No scrolling from here, so that a swipe down reaches the sheet */}
          <div className="touch-none" {...swipeHandlers}>
            <DialogClose
              aria-label="Закрити день"
              className="group/handle relative z-1 mx-auto -mt-3 -mb-4 flex w-22 items-start pt-2.75 hover:bg-transparent focus-visible:border-transparent focus-visible:ring-0"
            >
              <span className="h-1.25 w-10 rounded-full bg-muted-foreground/35 ring-ring/50 group-focus-visible/handle:bg-primary group-focus-visible/handle:ring-3" />
            </DialogClose>
            <div className="-me-3 flex items-center">
              <DialogTitle aria-live="polite" className="me-auto">
                {formatDayTitle(shownDate)}
              </DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Попередній день"
                onClick={() => onChangeDay(addDays(shownDate, -1))}
              >
                <ChevronLeftIcon aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Наступний день"
                onClick={() => onChangeDay(addDays(shownDate, 1))}
              >
                <ChevronRightIcon aria-hidden />
              </Button>
            </div>
          </div>
          <DayList appointments={readDay(data, shownDate)} onEdit={onEdit} />
          <Button size="lg" className="mt-3.5 w-full" onClick={() => onAdd(shownDate)}>
            <PlusIcon aria-hidden data-icon="inline-start" />
            Записати на {formatDayMonth(shownDate)}
          </Button>
        </DialogContent>
      )}
    </Dialog>
  );
}
