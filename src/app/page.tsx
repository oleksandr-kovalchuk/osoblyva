import Link from "next/link";
import { Suspense } from "react";

import { requirePageUser } from "@/shared/auth/session";

async function SessionCheck() {
  await requirePageUser();
  return null;
}

export default function Page() {
  return (
    <main tabIndex={-1} className="grid flex-1 place-content-center p-6 outline-none">
      <Suspense fallback={null}>
        <SessionCheck />
      </Suspense>
      <h1 className="text-2xl font-bold tracking-tight">Особлива</h1>
      <Link href="/account">Акаунт</Link>
    </main>
  );
}
