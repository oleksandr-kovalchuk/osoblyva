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
    // Better Auth requires a name, and the design doesn't ask for one
    const message = await getAuthError((options) =>
      authClient.signUp.email({ email, password, name: email }, options),
    );
    if (message) setError("root", { message });
    else router.push("/sign-in?registered=1");
  });

  return (
    // "post": a password manager can send the form before the page's code loads, and the password must
    // not get into the address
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
