"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button } from "@/shared/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/shared/ui/dialog";

import type { IsoDate } from "../lib/calendar";
import type { DiaryData } from "../lib/diary-data";
import type { DiaryLocation } from "../lib/diary-location";
import type { Appointment } from "../server/appointments";
import { AppointmentForm } from "./appointment-form";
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
  const [isDirty, setIsDirty] = useState(false);
  const [isDiscardAsked, setIsDiscardAsked] = useState(false);

  if (form && toKey(form) !== target?.key) {
    const appointment =
      form.kind === "edit" ? data.appointments.find(({ id }) => id === form.id) : undefined;
    setTarget({ key: toKey(form), form, appointment: appointment ?? null });
    setIsDirty(false);
  }

  // "Back" has already changed the address: put it back and ask, instead of losing the text
  const isLeftUnsaved = !form && isDirty;
  if (isLeftUnsaved && !isDiscardAsked) setIsDiscardAsked(true);
  const reopen = useEffectEvent(() => {
    if (target) onReopen(target.form);
  });
  useEffect(() => {
    if (isLeftUnsaved) reopen();
  }, [isLeftUnsaved]);

  function close() {
    setIsDirty(false);
    setIsDiscardAsked(false);
    onClose();
  }

  function handleDone(date: IsoDate | null) {
    setIsDirty(false);
    if (date) onSaved(date);
    else onClose();
  }

  const isMissing = target?.form.kind === "edit" && !target.appointment;

  return (
    <Dialog
      open={!!form || isLeftUnsaved}
      onOpenChange={(_open, details) => {
        if (isDirty) {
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
            onDirtyChange={setIsDirty}
            onDone={handleDone}
          />
        )}
      </DialogContent>
      <DiscardDialog
        isOpen={isDiscardAsked}
        onDiscard={close}
        onContinue={() => setIsDiscardAsked(false)}
      />
    </Dialog>
  );
}
