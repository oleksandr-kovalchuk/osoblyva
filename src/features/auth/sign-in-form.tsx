"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { authClient } from "@/shared/auth/auth-client";
import { Button } from "@/shared/ui/button";
import { FieldError } from "@/shared/ui/field";

import { EmailField } from "./email-field";
import { getAuthError } from "./get-auth-error";
import { PasswordField } from "./password-field";
import { signInSchema } from "./schema";

export function SignInForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleValidSubmit = handleSubmit(async (values) => {
    const message = await getAuthError((options) => authClient.signIn.email(values, options));
    if (message) setError("root", { message });
    else window.location.assign("/");
  });

  return (
    // "post": sent before the page's code loads, the form must not put the password in the address
    <form method="post" noValidate onSubmit={handleValidSubmit} className="flex flex-col gap-5">
      <EmailField {...register("email")} error={errors.email?.message} />
      <PasswordField
        {...register("password")}
        autoComplete="current-password"
        error={errors.password?.message}
      />
      <FieldError>{errors.root?.message}</FieldError>
      <Button type="submit" size="lg" disabled={isSubmitting} focusableWhenDisabled>
        Увійти
      </Button>
    </form>
  );
}
