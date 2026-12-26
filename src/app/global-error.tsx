"use client";

// Replaces the root layout, styles included
import "./globals.css";

import { Button } from "@/shared/ui/button";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="uk">
      <title>Щось пішло не так</title>
      <body>
        <main className="grid min-h-svh place-content-center justify-items-center gap-3 p-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Щось пішло не так</h1>
          <Button onClick={() => retry()}>Спробувати ще раз</Button>
        </main>
      </body>
    </html>
  );
}
