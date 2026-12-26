"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useId, useState, type ComponentProps } from "react";

import { Button } from "@/shared/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

type PasswordFieldProps = Omit<ComponentProps<typeof Input>, "id" | "type"> & {
  autoComplete: "current-password" | "new-password";
  hint?: string;
  error: string | undefined;
};

export function PasswordField({ hint, error, ...inputProps }: PasswordFieldProps) {
  const id = useId();
  const [isShown, setIsShown] = useState(false);
  const descriptionId = `${id}-description`;

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>Пароль</FieldLabel>
      <div className="relative">
        <Input
          {...inputProps}
          id={id}
          type={isShown ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
          className="pe-13"
          aria-invalid={!!error}
          aria-describedby={descriptionId}
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute inset-e-0.5 top-0.5"
          aria-label="Показати пароль"
          aria-pressed={isShown}
          onClick={() => setIsShown(!isShown)}
        >
          {isShown ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
        </Button>
      </div>
      {error ? (
        <FieldError id={descriptionId}>{error}</FieldError>
      ) : (
        !!hint && <FieldDescription id={descriptionId}>{hint}</FieldDescription>
      )}
    </Field>
  );
}
