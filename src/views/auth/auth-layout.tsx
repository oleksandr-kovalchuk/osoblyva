import type { ReactNode } from "react";

import { PageMain } from "@/shared/ui/page-main";

type AuthLayoutProps = { title: string; children: ReactNode };

export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <PageMain className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-5 pt-[calc(--spacing(10)+var(--top-inset))] pb-10">
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-primary">Особлива</p>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      </div>
      {children}
    </PageMain>
  );
}
