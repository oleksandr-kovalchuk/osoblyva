import { ChevronLeftIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { DeleteAccountDialog } from "@/features/auth/delete-account-dialog";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { requirePageUser } from "@/shared/auth/session";
import { buttonVariants } from "@/shared/ui/button";
import { PageMain } from "@/shared/ui/page-main";
import { SkipLink } from "@/shared/ui/skip-link";

async function AccountEmail() {
  const { email } = await requirePageUser();
  return <span className="wrap-anywhere">{email}</span>;
}

function EmailSkeleton() {
  return <span className="inline-block h-4 w-48 animate-pulse rounded-sm bg-muted align-middle" />;
}

export function AccountPage() {
  return (
    <>
      <SkipLink mainId="account" />
      <header className="mx-auto w-full max-w-sm px-2 pt-[calc(--spacing(3)+var(--top-inset))]">
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          <ChevronLeftIcon aria-hidden data-icon="inline-start" />
          До записів
        </Link>
      </header>
      <PageMain
        id="account"
        className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-8 px-5 pt-4 pb-10"
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Акаунт</h1>
          <p className="text-muted-foreground">
            <Suspense fallback={<EmailSkeleton />}>
              <AccountEmail />
            </Suspense>
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <SignOutButton />
          <DeleteAccountDialog />
        </div>
      </PageMain>
    </>
  );
}
