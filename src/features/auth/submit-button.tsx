"use client";

import { useSyncExternalStore, type ReactNode } from "react";

import { Button } from "@/shared/ui/button";

const subscribe = () => () => {};

type SubmitButtonProps = { isSubmitting: boolean; children: ReactNode };

/** Disabled until the code loads: the browser would send the form itself and empty it. */
export function SubmitButton({ isSubmitting, children }: SubmitButtonProps) {
  const isCodeLoaded = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <Button
      type="submit"
      size="lg"
      disabled={!isCodeLoaded || isSubmitting}
      // A focusable button isn't disabled for the browser
      focusableWhenDisabled={isCodeLoaded}
    >
      {children}
    </Button>
  );
}
