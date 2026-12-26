"use client";

import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";

import { Toaster } from "@/shared/ui/toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Toaster>
      <NuqsAdapter>{children}</NuqsAdapter>
    </Toaster>
  );
}
