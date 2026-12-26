"use client";

import { useId, type ReactNode } from "react";

import { Field, FieldError, FieldLabel } from "@/shared/ui/field";

type ControlProps = { id: string; "aria-invalid": boolean; "aria-describedby": string };

type FormFieldProps = {
  label: string;
  error: string | undefined;
  children: (controlProps: ControlProps) => ReactNode;
};

/** A field's label and error, linked to the control that `children` renders. */
export function FormField({ label, error, children }: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={!!error} className="gap-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children({ id, "aria-invalid": !!error, "aria-describedby": errorId })}
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
}
