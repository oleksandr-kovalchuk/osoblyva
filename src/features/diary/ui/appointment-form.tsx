"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useOffline } from "next/offline";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
  type RefCallback,
} from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/shared/ui/button";
import { DialogClose, DialogTitle } from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";

import { createAppointment, deleteAppointment, updateAppointment } from "../actions";
import type { IsoDate } from "../lib/calendar";
import { formatDayTitle } from "../lib/format";
import type { KnownClient } from "../lib/match-clients";
import { parseTime, typeTime } from "../lib/time-input";
import { appointmentSchema, type AppointmentInput } from "../schema";
import type { Appointment } from "../server/appointments";
import { ClientNameInput } from "./client-name-input";
import { DayPicker } from "./day-picker";
import { FormField } from "./form-field";
import { notifyDeleted, notifySaved } from "./notify";
import { runAction } from "./run-action";
import { SaveError, type Failure } from "./save-error";

type AppointmentFormProps = {
  /** Null for a new one. */
  appointment: Appointment | null;
  date: IsoDate;
  clients: KnownClient[];
  counts: Record<IsoDate, number>;
  timeRef?: RefCallback<HTMLInputElement>;
  onDirtyChange: (isDirty: boolean) => void;
  /** With the date of the saved appointment, or null once it is deleted. */
  onDone: (date: IsoDate | null) => void;
};

export function AppointmentForm({
  appointment,
  date: initialDate,
  clients,
  counts,
  timeRef,
  onDirtyChange,
  onDone,
}: AppointmentFormProps) {
  const isOffline = useOffline();
  const [failure, setFailure] = useState<Failure | null>(null);
  const [isDeleting, startDeleting] = useTransition();
  const { control, register, handleSubmit, setValue, formState } = useForm({
    // Raw, since the action checks and converts the values itself
    resolver: zodResolver(appointmentSchema, undefined, { raw: true }),
    defaultValues: {
      date: initialDate,
      time: appointment?.time ?? "",
      clientName: appointment?.clientName ?? "",
      phone: appointment?.phone ?? "",
      note: appointment?.note ?? "",
    },
  });
  const { errors, isDirty, isSubmitting } = formState;
  const date = useWatch({ control, name: "date" });
  const isPending = isSubmitting || isDeleting;

  const reportDirty = useEffectEvent(onDirtyChange);
  useEffect(() => reportDirty(isDirty), [isDirty]);

  // A save that ends after the master closed the form must not move them anywhere
  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  function finish(savedDate: IsoDate | null) {
    if (isOpen.current) onDone(savedDate);
  }

  async function save(values: AppointmentInput) {
    setFailure(null);
    // While offline, Next would hold the request, and the master would wait for nothing
    const { appointment: saved, error } = isOffline
      ? { error: "UNKNOWN" as const }
      : await runAction(
          appointment
            ? updateAppointment({ ...values, id: appointment.id })
            : createAppointment(values),
        );
    if (error) {
      setFailure({ code: error, verb: "зберегти" });
      return;
    }
    notifySaved(appointment ? "Збережено" : "Записано", saved);
    finish(saved.date);
  }

  function handleDelete(id: string) {
    setFailure(null);
    startDeleting(async () => {
      const { appointment: deleted, error } = isOffline
        ? { error: "UNKNOWN" as const }
        : await runAction(deleteAppointment({ id }));
      if (error) {
        setFailure({ code: error, verb: "видалити" });
        return;
      }
      notifyDeleted(deleted);
      finish(null);
    });
  }

  function handleSelectClient({ name, phone }: KnownClient) {
    setValue("clientName", name, { shouldDirty: true, shouldValidate: formState.isSubmitted });
    // Also clears the phone of a client chosen before
    setValue("phone", phone ?? "", { shouldDirty: true });
  }

  return (
    <form
      noValidate
      autoComplete="off"
      onSubmit={(event) => void handleSubmit(save)(event)}
      className="flex flex-col gap-4"
    >
      <div>
        <div className="-me-3 flex items-center justify-between">
          <DialogTitle aria-live="polite">{formatDayTitle(date)}</DialogTitle>
          <DialogClose />
        </div>
        <DayPicker
          date={date}
          counts={counts}
          onChange={(day) => setValue("date", day, { shouldDirty: true })}
        />
      </div>
      <div className="grid grid-cols-[6.5rem_1fr] items-start gap-2.5">
        <FormField label="Час" error={errors.time?.message}>
          {(controlProps) => (
            <Controller
              control={control}
              name="time"
              render={({ field }) => (
                <Input
                  {...controlProps}
                  {...field}
                  ref={(element) => {
                    field.ref(element);
                    timeRef?.(element);
                  }}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="10:00"
                  className="tabular-nums"
                  onChange={(event) => field.onChange(typeTime(event.target.value))}
                  onBlur={() => {
                    field.onChange(parseTime(field.value) ?? field.value);
                    field.onBlur();
                  }}
                />
              )}
            />
          )}
        </FormField>
        <FormField label="Ім'я" error={errors.clientName?.message}>
          {(controlProps) => (
            <Controller
              control={control}
              name="clientName"
              render={({ field }) => (
                <ClientNameInput
                  {...controlProps}
                  {...field}
                  clients={clients}
                  autoComplete="off"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  onSelectClient={handleSelectClient}
                />
              )}
            />
          )}
        </FormField>
      </div>
      <FormField label="Телефон, якщо потрібно" error={errors.phone?.message}>
        {(controlProps) => (
          <Input
            {...controlProps}
            {...register("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="off"
          />
        )}
      </FormField>
      <FormField label="Нотатка, якщо потрібно" error={errors.note?.message}>
        {(controlProps) => (
          <Textarea
            {...controlProps}
            {...register("note")}
            rows={2}
            placeholder="манікюр, гель"
            className="max-h-40"
          />
        )}
      </FormField>
      <div className="flex flex-col gap-2">
        {failure && <SaveError {...failure} />}
        {isPending && isOffline && (
          <output className="text-sm text-muted-foreground">
            Немає інтернету. Чекаємо на зв&apos;язок
          </output>
        )}
        <Button type="submit" size="lg" disabled={isPending} focusableWhenDisabled>
          {appointment ? "Зберегти" : "Записати"}
        </Button>
        {appointment && (
          <Button
            variant="ghost"
            className="text-destructive"
            disabled={isPending}
            focusableWhenDisabled
            onClick={() => handleDelete(appointment.id)}
          >
            Видалити запис
          </Button>
        )}
      </div>
    </form>
  );
}
