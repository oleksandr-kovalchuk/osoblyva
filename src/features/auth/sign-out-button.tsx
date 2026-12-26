"use client";

import { useState, useTransition } from "react";

import { authClient } from "@/shared/auth/auth-client";
import { Button } from "@/shared/ui/button";
import { FieldError } from "@/shared/ui/field";

import { getAuthError } from "./get-auth-error";

export function SignOutButton() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const failure = await getAuthError((options) => authClient.signOut({}, options));
      if (failure) setError(failure.message);
      else window.location.assign("/sign-in");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="lg"
        disabled={isPending}
        focusableWhenDisabled
        onClick={handleClick}
      >
        Вийти
      </Button>
      <FieldError>{error}</FieldError>
    </div>
  );
}
