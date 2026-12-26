import type { ReactNode } from "react";

import { Field, FieldError, FieldLabel } from "@/shared/ui/field";

import type { useFormField } from "./use-form-field";

type FormFieldProps = ReturnType<typeof useFormField>["fieldProps"] & {
  label: string;
  /** Takes the hook's `controlProps`. */
  children: ReactNode;
};

export function FormField({ label, controlId, errorId, error, children }: FormFieldProps) {
  return (
    <Field data-invalid={!!error} className="gap-1.5">
      <FieldLabel htmlFor={controlId}>{label}</FieldLabel>
      {children}
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
}
