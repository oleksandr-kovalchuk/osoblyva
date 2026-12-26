"use client";

import { useId, type ComponentProps } from "react";

import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

type EmailFieldProps = Omit<ComponentProps<typeof Input>, "id" | "type" | "autoComplete"> & {
  error: string | undefined;
};

export function EmailField({ error, ...inputProps }: EmailFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>Пошта</FieldLabel>
      <Input
        {...inputProps}
        id={id}
        type="email"
        inputMode="email"
        autoComplete="username"
        aria-invalid={!!error}
        aria-describedby={errorId}
      />
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
}
