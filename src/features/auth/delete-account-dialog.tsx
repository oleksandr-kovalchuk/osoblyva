"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { authClient } from "@/shared/auth/auth-client";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import { FieldError } from "@/shared/ui/field";

import { getAuthError } from "./get-auth-error";
import { PasswordField } from "./password-field";
import { deleteAccountSchema } from "./schema";

function DeleteAccountForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(deleteAccountSchema), defaultValues: { password: "" } });

  const handleValidSubmit = handleSubmit(async ({ password }) => {
    const error = await getAuthError((options) => authClient.deleteUser({ password }, options));
    if (error) setError(error.field, { message: error.message });
    else window.location.assign("/sign-in");
  });

  return (
    <form noValidate onSubmit={handleValidSubmit} className="flex flex-col gap-4">
      <PasswordField
        {...register("password")}
        autoComplete="current-password"
        error={errors.password?.message}
      />
      <FieldError>{errors.root?.message}</FieldError>
      <Button
        type="submit"
        variant="destructive"
        size="lg"
        disabled={isSubmitting}
        focusableWhenDisabled
      >
        Видалити назавжди
      </Button>
      <AlertDialogCancel variant="ghost">Скасувати</AlertDialogCancel>
    </form>
  );
}

export function DeleteAccountDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" className="text-destructive" />}>
        Видалити акаунт
      </AlertDialogTrigger>
      <AlertDialogContent className="gap-5 p-6">
        <div className="flex flex-col gap-1.5">
          <AlertDialogTitle className="text-xl font-bold tracking-tight">
            Видалити акаунт?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Усі записи зникнуть назавжди. Щоб підтвердити, введи свій пароль.
          </AlertDialogDescription>
        </div>
        <DeleteAccountForm />
      </AlertDialogContent>
    </AlertDialog>
  );
}
