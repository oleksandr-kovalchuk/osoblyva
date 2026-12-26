import { cn } from "cn";
import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";

import { env } from "@/env";
import { Providers } from "@/shared/providers";

import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(env.BETTER_AUTH_URL),
  title: { default: "Osoblyva", template: "%s | Osoblyva" },
  description: "Записник для б'юті-майстрів: увесь тиждень на одному екрані.",
  appleWebApp: { title: "Osoblyva" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  // Turns on the safe-area insets
  viewportFit: "cover",
  // Keeps a form's button above the keyboard
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className={cn(onest.variable, "h-full antialiased")}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
