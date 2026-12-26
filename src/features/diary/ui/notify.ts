import { toast } from "@/shared/ui/toast";

import { createAppointment } from "../actions";
import { formatDayMonth, formatWeekday } from "../lib/format";
import type { Appointment } from "../server/appointments";
import { runAction } from "./run-action";

const TOAST_MS = 5000;

export function notifySaved(verb: "Записано" | "Збережено", appointment: Appointment) {
  const { clientName, date, time } = appointment;
  const day = `${formatWeekday(date)} ${formatDayMonth(date)}`;
  toast.add({ title: `${verb}: ${clientName}, ${day}, ${time}`, timeout: TOAST_MS });
}

/** Offers to bring the appointment back, also after an attempt that failed. */
function offerRestore(title: string, appointment: Appointment) {
  const { id: _id, phone, note, ...rest } = appointment;

  async function restore() {
    toast.close(toastId);
    const { error } = await runAction(
      createAppointment({ ...rest, phone: phone ?? "", note: note ?? "" }),
    );
    if (error) offerRestore("Не вдалося повернути запис. Спробуй ще раз", appointment);
  }

  const toastId = toast.add({
    title,
    timeout: TOAST_MS,
    actionProps: { children: "Повернути", onClick: () => void restore() },
  });
}

export function notifyDeleted(appointment: Appointment) {
  offerRestore(`Видалено: ${appointment.clientName}, ${appointment.time}`, appointment);
}
