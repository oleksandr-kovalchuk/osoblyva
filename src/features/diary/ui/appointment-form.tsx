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
import { notifyDeleted, notifyFailed, notifySaved } from "./notify";
import { runAction, type FieldErrors } from "./run-action";
import { SaveError, type Failure } from "./save-error";
import { useFormField } from "./use-form-field";

export type FormStatus = "clean" | "dirty" | "saving";

const FIELD_NAMES = [
  "date",
  "time",
  "clientName",
  "phone",
  "note",
] as const satisfies (keyof AppointmentInput)[];

type AppointmentFormProps = {
  appointment: Appointment | null;
  date: IsoDate;
  clients: KnownClient[];
  counts: Record<IsoDate, number>;
  timeRef?: RefCallback<HTMLInputElement>;
  isShown: boolean;
  onStatusChange: (status: FormStatus) => void;
  /** Null after a deletion. */
  onDone: (date: IsoDate | null) => void;
};

function getIdleStatus(isDirty: boolean): FormStatus {
  return isDirty ? "dirty" : "clean";
}

export function AppointmentForm({
  appointment,
  date: initialDate,
  clients,
  counts,
  timeRef,
  isShown,
  onStatusChange,
  onDone,
}: AppointmentFormProps) {
  const isOffline = useOffline();
  const [failure, setFailure] = useState<Failure | null>(null);
  const [isDeleting, startDeleting] = useTransition();
  const { control, register, handleSubmit, setError, setValue, formState } = useForm({
    // Raw: the action converts the values itself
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
  const timeField = useFormField(errors.time?.message);
  const nameField = useFormField(errors.clientName?.message);
  const phoneField = useFormField(errors.phone?.message);
  const noteField = useFormField(errors.note?.message);

  const status = isSubmitting ? "saving" : getIdleStatus(isDirty && !isDeleting);
  const reportStatus = useEffectEvent(onStatusChange);
  useEffect(() => {
    reportStatus(status);
  }, [status]);

  // A save can end after the form is closed
  const isOpen = useRef(isShown);
  useEffect(() => {
    isOpen.current = isShown;
    return () => {
      isOpen.current = false;
    };
  }, [isShown]);

  // One for all tries: a retry must not add a second appointment
  const requestId = useRef<string>(null);

  function finish(savedDate: IsoDate | null) {
    if (isOpen.current) onDone(savedDate);
  }

  function fail(reason: Failure, values: Pick<Appointment, "clientName" | "date" | "time">) {
    if (isOpen.current) setFailure(reason);
    else notifyFailed(reason.verb, { ...values, time: parseTime(values.time) ?? values.time });
  }

  function showFieldErrors(fieldErrors: FieldErrors = {}): boolean {
    const wrongFields = FIELD_NAMES.filter((name) => fieldErrors[name]);
    for (const name of wrongFields) setError(name, { message: fieldErrors[name]?.[0] });
    return wrongFields.length > 0;
  }

  async function handleSave(values: AppointmentInput) {
    setFailure(null);
    // Offline, Next holds the request instead of failing
    requestId.current ??= crypto.randomUUID();
    const { data, error, fieldErrors } = isOffline
      ? { error: "UNKNOWN" as const }
      : await runAction(
          appointment
            ? updateAppointment({ ...values, id: appointment.id })
            : createAppointment({ ...values, requestId: requestId.current }),
        );
    if (error) {
      const isShownInFields = isOpen.current && showFieldErrors(fieldErrors);
      if (!isShownInFields) fail({ code: error, verb: "зберегти" }, values);
      return;
    }
    notifySaved(appointment ? "Збережено" : "Записано", data.appointment);
    finish(data.appointment.date);
  }

  function handleDelete(opened: Appointment) {
    setFailure(null);
    startDeleting(async () => {
      const { data, error } = isOffline
        ? { error: "UNKNOWN" as const }
        : await runAction(deleteAppointment({ id: opened.id }));
      if (error) {
        fail({ code: error, verb: "видалити" }, opened);
        return;
      }
      // Null when an earlier try deleted it but its answer was lost
      notifyDeleted(data.appointment ?? opened);
      finish(null);
    });
  }

  function handleSelectClient({ name, phone }: KnownClient) {
    setValue("clientName", name, { shouldDirty: true, shouldValidate: formState.isSubmitted });
    setValue("phone", phone ?? "", { shouldDirty: true });
  }

  return (
    <form
      noValidate
      autoComplete="off"
      onSubmit={(event) => void handleSubmit(handleSave)(event)}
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
          error={errors.date?.message}
          onChange={(day) =>
            setValue("date", day, { shouldDirty: true, shouldValidate: formState.isSubmitted })
          }
        />
      </div>
      <div className="grid grid-cols-[6.5rem_1fr] items-start gap-2.5">
        <FormField {...timeField.fieldProps} label="Час">
          <Controller
            control={control}
            name="time"
            render={({ field }) => (
              <Input
                {...timeField.controlProps}
                {...field}
                ref={(element) => {
                  field.ref(element);
                  timeRef?.(element);
                }}
                inputMode="numeric"
                autoComplete="off"
                placeholder="10:00"
                className="tabular-nums"
                onClick={(event) => event.currentTarget.select()}
                onChange={(event) => field.onChange(typeTime(event.target.value))}
                onBlur={() => {
                  field.onChange(parseTime(field.value) ?? field.value);
                  field.onBlur();
                }}
              />
            )}
          />
        </FormField>
        <FormField {...nameField.fieldProps} label="Ім'я">
          <Controller
            control={control}
            name="clientName"
            render={({ field }) => (
              <ClientNameInput
                {...nameField.controlProps}
                {...field}
                clients={clients}
                autoComplete="off"
                autoCapitalize="words"
                onSelectClient={handleSelectClient}
              />
            )}
          />
        </FormField>
      </div>
      <FormField {...phoneField.fieldProps} label="Телефон, якщо потрібно">
        <Input
          {...phoneField.controlProps}
          {...register("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="off"
        />
      </FormField>
      <FormField {...noteField.fieldProps} label="Нотатка, якщо потрібно">
        <Textarea
          {...noteField.controlProps}
          {...register("note")}
          rows={2}
          placeholder="манікюр, гель"
          className="max-h-40"
        />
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
            onClick={() => handleDelete(appointment)}
          >
            Видалити запис
          </Button>
        )}
      </div>
    </form>
  );
}
