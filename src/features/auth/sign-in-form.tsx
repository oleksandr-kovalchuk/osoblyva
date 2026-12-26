"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { authClient } from "@/shared/auth/auth-client";
import { FieldError } from "@/shared/ui/field";

import { EmailField } from "./email-field";
import { getAuthError } from "./get-auth-error";
import { PasswordField } from "./password-field";
import { signInSchema } from "./schema";
import { SubmitButton } from "./submit-button";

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
    const error = await getAuthError((options) => authClient.signIn.email(values, options));
    if (error) setError(error.field, { message: error.message });
    else window.location.assign("/");
  });

  return (
    // "post" keeps the password out of the address if it's sent before the code loads
    <form method="post" noValidate onSubmit={handleValidSubmit} className="flex flex-col gap-5">
      <EmailField {...register("email")} error={errors.email?.message} />
      <PasswordField
        {...register("password")}
        autoComplete="current-password"
        error={errors.password?.message}
      />
      <FieldError>{errors.root?.message}</FieldError>
      <SubmitButton isSubmitting={isSubmitting}>Увійти</SubmitButton>
    </form>
  );
}
