import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/shared/ui/button";
import { PageMain } from "@/shared/ui/page-main";

export const metadata: Metadata = { title: "Такої сторінки немає" };

export default function NotFound() {
  return (
    <PageMain className="grid flex-1 place-content-center justify-items-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Такої сторінки немає</h1>
      <Link href="/" className={buttonVariants()}>
        До записів
      </Link>
    </PageMain>
  );
}
