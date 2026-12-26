import type { Metadata } from "next";

import { SignUpPage } from "@/views/auth/sign-up-page";

export const metadata: Metadata = { title: "Реєстрація" };

export default function Page() {
  return <SignUpPage />;
}
