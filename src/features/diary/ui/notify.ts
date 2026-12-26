import { toast } from "@/shared/ui/toast";

import { createAppointment } from "../actions";
import { formatDayMonth, formatWeekday } from "../lib/format";
import type { Appointment } from "../server/appointments";
import { runAction } from "./run-action";

const TOAST_MS = 5000;
/** The master is already busy with something else and has to notice it. */
const FAILURE_TOAST_MS = 15_000;

type AppointmentSummary = Pick<Appointment, "clientName" | "date" | "time">;

function describe({ clientName, date, time }: AppointmentSummary): string {
  return `${clientName}, ${formatWeekday(date)} ${formatDayMonth(date)}, ${time}`;
}

export function notifySaved(verb: "Записано" | "Збережено", appointment: AppointmentSummary) {
  toast.add({ title: `${verb}: ${describe(appointment)}`, timeout: TOAST_MS });
}

/** For a form that is already closed and can't show the error itself. */
export function notifyFailed(verb: "зберегти" | "видалити", appointment: AppointmentSummary) {
  toast.add({ title: `Не вдалося ${verb}: ${describe(appointment)}`, timeout: FAILURE_TOAST_MS });
}

/** Offers to bring the appointment back, also after an attempt that failed. */
function offerRestore(title: string, appointment: Appointment, requestId: string) {
  const { id: _id, phone, note, ...rest } = appointment;

  async function restore() {
    toast.close(toastId);
    const { error } = await runAction(
      createAppointment({ ...rest, phone: phone ?? "", note: note ?? "", requestId }),
    );
    if (error) {
      offerRestore("Не вдалося повернути запис. Спробуй ще раз", appointment, requestId);
    }
  }

  const toastId = toast.add({
    title,
    timeout: TOAST_MS,
    actionProps: { children: "Повернути", onClick: () => void restore() },
  });
}

export function notifyDeleted(appointment: Appointment) {
  const { clientName, time } = appointment;
  offerRestore(`Видалено: ${clientName}, ${time}`, appointment, crypto.randomUUID());
}
