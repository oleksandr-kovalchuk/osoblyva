"use client";

import { WifiOffIcon } from "lucide-react";
import { useOffline } from "next/offline";

export function OfflineBanner() {
  const isOffline = useOffline();

  return (
    <output className="block">
      {isOffline && (
        <span className="flex items-center justify-center gap-2 bg-foreground px-4 py-2 text-sm font-medium text-background">
          <WifiOffIcon aria-hidden className="size-4" />
          Немає інтернету
        </span>
      )}
    </output>
  );
}
