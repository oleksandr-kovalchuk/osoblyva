import Link from "next/link";

import { SignUpForm } from "@/features/auth/sign-up-form";
import { buttonVariants } from "@/shared/ui/button";

import { AuthLayout } from "./auth-layout";

export function SignUpPage() {
  return (
    <AuthLayout title="Реєстрація">
      <SignUpForm />
      <Link href="/sign-in" className={buttonVariants({ variant: "ghost" })}>
        Уже є акаунт? Увійти
      </Link>
    </AuthLayout>
  );
}
