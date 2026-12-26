import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: { default: "Особлива", template: "%s | Особлива" },
  description: "Записник для б'юті-майстрів: увесь тиждень на одному екрані.",
  icons: { icon: "data:," },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  // The keyboard shrinks the page, so a form's button stays reachable
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className={`${onest.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
