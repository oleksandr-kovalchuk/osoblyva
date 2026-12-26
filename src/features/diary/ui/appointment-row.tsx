import { PhoneIcon } from "lucide-react";

import { buttonVariants } from "@/shared/ui/button";

import { toTelHref } from "../lib/phone";
import type { Appointment } from "../server/appointments";

type AppointmentRowProps = {
  appointment: Appointment;
  onEdit: (id: string) => void;
  showCall: boolean;
};

/** The whole row opens the form, though only the time and name are the button's text. */
export function AppointmentRow({ appointment, onEdit, showCall }: AppointmentRowProps) {
  const { id, time, clientName, phone, note } = appointment;
  const telHref = showCall && phone ? toTelHref(phone) : null;

  return (
    <li className="group/row relative flex min-h-13 items-start gap-2.5 py-2.5">
      <div className="min-w-0 flex-1">
        <button
          type="button"
          className="flex w-full gap-2.5 text-start font-semibold outline-none group-hover/row:text-primary after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          onClick={() => onEdit(id)}
        >
          <span className="sr-only">Змінити запис:</span>
          <span className="w-12 shrink-0 tabular-nums">{time}</span>
          <span className="min-w-0 wrap-anywhere">{clientName}</span>
        </button>
        <div className="ps-14.5 text-sm">
          {note && (
            <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">{note}</p>
          )}
          {phone && <p className="wrap-anywhere tabular-nums">{phone}</p>}
        </div>
      </div>
      {telHref && (
        <a
          href={telHref}
          aria-label={`Подзвонити: ${clientName}`}
          className={buttonVariants({
            variant: "ghost",
            size: "icon",
            className: "relative bg-accent",
          })}
        >
          <PhoneIcon aria-hidden />
        </a>
      )}
    </li>
  );
}
