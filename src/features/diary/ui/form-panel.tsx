"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button } from "@/shared/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/shared/ui/dialog";

import type { IsoDate } from "../lib/calendar";
import type { DiaryData } from "../lib/diary-data";
import type { DiaryLocation } from "../lib/diary-location";
import type { Appointment } from "../server/appointments";
import { AppointmentForm, type FormStatus } from "./appointment-form";
import { DiscardDialog } from "./discard-dialog";

type FormLocation = NonNullable<DiaryLocation["form"]>;
/** The appointment is kept from the moment of opening: a refresh may no longer have it. */
type Target = { key: string; form: FormLocation; appointment: Appointment | null };

type FormPanelProps = {
  form: DiaryLocation["form"];
  data: DiaryData;
  onReopen: (form: FormLocation) => void;
  onClose: () => void;
  onSaved: (date: IsoDate) => void;
};

function toKey(form: FormLocation): string {
  return form.kind === "new" ? form.date : form.id;
}

function MissingAppointment({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="-me-3 flex items-center justify-between">
        <DialogTitle>Цього запису вже немає</DialogTitle>
        <DialogClose />
      </div>
      <Button size="lg" onClick={onClose}>
        До записів
      </Button>
    </div>
  );
}

export function FormPanel({ form, data, onReopen, onClose, onSaved }: FormPanelProps) {
  const timeInput = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<Target | null>(null);
  // "closed" from the master's decision to the change of the address
  const [status, setStatus] = useState<FormStatus | "closed">("clean");
  const [isDiscardAsked, setIsDiscardAsked] = useState(false);

  if (form && toKey(form) !== target?.key) {
    const appointment =
      form.kind === "edit" ? data.appointments.find(({ id }) => id === form.id) : undefined;
    setTarget({ key: toKey(form), form, appointment: appointment ?? null });
    setStatus("clean");
  }
  if (!form && status === "closed") setStatus("clean");

  // "Back" has already changed the address: put it back and ask, instead of losing the text
  const hasUnsaved = status === "dirty" || status === "saving";
  const isLeftUnsaved = !form && hasUnsaved;
  const isShown = isLeftUnsaved || (!!form && status !== "closed");
  if (isLeftUnsaved && !isDiscardAsked) setIsDiscardAsked(true);
  const reopen = useEffectEvent(() => {
    if (target) onReopen(target.form);
  });
  useEffect(() => {
    if (isLeftUnsaved) reopen();
  }, [isLeftUnsaved]);

  function close() {
    setStatus("closed");
    setIsDiscardAsked(false);
    onClose();
  }

  function handleDone(date: IsoDate | null) {
    setStatus("closed");
    // The question of whether to close may be open over the form
    setIsDiscardAsked(false);
    if (date) onSaved(date);
    else onClose();
  }

  const isMissing = target?.form.kind === "edit" && !target.appointment;

  return (
    <Dialog
      open={!!form || isLeftUnsaved}
      onOpenChange={(_open, details) => {
        if (hasUnsaved) {
          details.cancel();
          setIsDiscardAsked(true);
        } else close();
      }}
      onOpenChangeComplete={(open) => !open && setTarget(null)}
    >
      {/* An existing appointment opens to be read first, without the keyboard */}
      <DialogContent initialFocus={target?.form.kind === "new" ? timeInput : undefined}>
        {isMissing && <MissingAppointment onClose={close} />}
        {target && !isMissing && (
          <AppointmentForm
            key={target.key}
            appointment={target.appointment}
            date={target.form.kind === "new" ? target.form.date : (target.appointment?.date ?? "")}
            clients={data.clients}
            counts={data.counts}
            timeRef={(element) => {
              timeInput.current = element;
            }}
            isShown={isShown}
            // A save that goes on after closing must not open the form again
            onStatusChange={(next) => {
              if (isShown) setStatus(next);
            }}
            onDone={handleDone}
          />
        )}
      </DialogContent>
      <DiscardDialog
        isOpen={isDiscardAsked}
        isSaving={status === "saving"}
        onDiscard={close}
        onContinue={() => setIsDiscardAsked(false)}
      />
    </Dialog>
  );
}
