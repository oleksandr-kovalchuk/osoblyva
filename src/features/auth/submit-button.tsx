"use client";

import { useSyncExternalStore, type ReactNode } from "react";

import { Button } from "@/shared/ui/button";

const subscribe = () => () => {};

type SubmitButtonProps = { isSubmitting: boolean; children: ReactNode };

/**
 * Waits for the page's code: pressed before it loads, on a slow phone, the browser would send the
 * form itself and bring it back empty.
 */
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
      // A focusable button isn't disabled for the browser, only for the code that isn't there yet
      focusableWhenDisabled={isCodeLoaded}
    >
      {children}
    </Button>
  );
}
