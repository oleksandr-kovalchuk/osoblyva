"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { authClient } from "@/shared/auth/auth-client";
import { MIN_PASSWORD_LENGTH } from "@/shared/auth/password-rules";
import { FieldError } from "@/shared/ui/field";

import { EmailField } from "./email-field";
import { getAuthError } from "./get-auth-error";
import { PasswordField } from "./password-field";
import { signUpSchema } from "./schema";
import { SubmitButton } from "./submit-button";

export function SignUpForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleValidSubmit = handleSubmit(async ({ email, password }) => {
    // Better Auth requires a name
    const error = await getAuthError((options) =>
      authClient.signUp.email({ email, password, name: email }, options),
    );
    if (error) setError(error.field, { message: error.message });
    else router.push("/sign-in?registered=true");
  });

  return (
    // "post" keeps the password out of the address if it's sent before the code loads
    <form method="post" noValidate onSubmit={handleValidSubmit} className="flex flex-col gap-5">
      <EmailField {...register("email")} error={errors.email?.message} />
      <PasswordField
        {...register("password")}
        autoComplete="new-password"
        hint={`Щонайменше ${MIN_PASSWORD_LENGTH} символів`}
        error={errors.password?.message}
      />
      <FieldError>{errors.root?.message}</FieldError>
      <SubmitButton isSubmitting={isSubmitting}>Зареєструватися</SubmitButton>
    </form>
  );
}
