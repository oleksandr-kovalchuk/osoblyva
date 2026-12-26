import Link from "next/link";
import { createLoader, parseAsBoolean } from "nuqs/server";
import { Suspense } from "react";

import { SignInForm } from "@/features/auth/sign-in-form";
import { buttonVariants } from "@/shared/ui/button";

import { AuthLayout } from "./auth-layout";

type SignInPageProps = Pick<PageProps<"/sign-in">, "searchParams">;

const loadSignInParams = createLoader({ registered: parseAsBoolean });

async function RegisteredNotice({ searchParams }: SignInPageProps) {
  const { registered } = await loadSignInParams(searchParams);
  if (!registered) return null;
  return (
    <output className="rounded-lg bg-secondary px-4 py-3 font-medium text-primary">
      Готово. Тепер увійди.
    </output>
  );
}

export function SignInPage({ searchParams }: SignInPageProps) {
  return (
    <AuthLayout title="Вхід">
      <Suspense fallback={null}>
        <RegisteredNotice searchParams={searchParams} />
      </Suspense>
      <SignInForm />
      <div className="flex flex-col gap-4">
        <Link href="/sign-up" className={buttonVariants({ variant: "ghost" })}>
          Зареєструватися
        </Link>
        <p className="text-center text-sm text-balance text-muted-foreground">
          Не пам&apos;ятаєш пароль? Напиши тому, хто дав тобі доступ
        </p>
      </div>
    </AuthLayout>
  );
}
