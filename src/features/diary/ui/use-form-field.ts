"use client";

import { useId } from "react";

/** Links a field's label, input and error for screen readers. */
export function useFormField(error: string | undefined) {
  const controlId = useId();
  const errorId = `${controlId}-error`;

  return {
    fieldProps: { controlId, errorId, error },
    controlProps: { id: controlId, "aria-invalid": !!error, "aria-describedby": errorId },
  };
}
