"use client";

import { Button } from "@/shared/ui/button";
import { PageMain } from "@/shared/ui/page-main";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <PageMain className="grid flex-1 place-content-center justify-items-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight">Щось пішло не так</h1>
      <p className="text-muted-foreground">Твої записи на місці. Спробуй відкрити їх ще раз.</p>
      <Button onClick={() => retry()}>Спробувати ще раз</Button>
    </PageMain>
  );
}
