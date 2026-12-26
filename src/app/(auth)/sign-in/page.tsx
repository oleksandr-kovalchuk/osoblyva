import type { Metadata } from "next";

import { SignInPage } from "@/views/auth/sign-in-page";

export const metadata: Metadata = { title: "Вхід" };

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return <SignInPage searchParams={searchParams} />;
}
