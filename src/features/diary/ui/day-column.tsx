import { PlusIcon } from "lucide-react";

import { Button } from "@/shared/ui/button";

import type { IsoDate } from "../lib/calendar";
import { formatDayMonth, formatDayTitle } from "../lib/format";
import type { Appointment } from "../server/appointments";
import { AppointmentRow } from "./appointment-row";
import { DayLabel } from "./day-label";
import { LoadingRows } from "./loading-rows";

type DayColumnProps = {
  date: IsoDate;
  isToday: boolean;
  /** Null while they load. */
  appointments: Appointment[] | null;
  onEdit: (id: string) => void;
  onAdd: (date: IsoDate) => void;
};

/** A day on a computer's screen, with every detail of its appointments. */
export function DayColumn({ date, isToday, appointments, onEdit, onAdd }: DayColumnProps) {
  return (
    <div className="absolute inset-0 hidden flex-col pt-1.5 lg:flex">
      <div className="flex items-center justify-between ps-4 pe-1.5">
        <h2>
          <span className="sr-only">{formatDayTitle(date)}</span>
          <DayLabel date={date} isToday={isToday} />
        </h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Записати на ${formatDayMonth(date)}`}
          onClick={() => onAdd(date)}
        >
          <PlusIcon aria-hidden />
        </Button>
      </div>
      {appointments ? (
        <ul className="min-h-0 flex-1 overflow-y-auto ps-4 pe-2 pb-2">
          {appointments.map((appointment) => (
            <AppointmentRow
              key={appointment.id}
              appointment={appointment}
              onEdit={onEdit}
              showCall={false}
            />
          ))}
        </ul>
      ) : (
        <div className="px-4">
          <LoadingRows />
        </div>
      )}
    </div>
  );
}
