import type { Metadata } from "next";

import { AccountPage } from "@/views/account/account-page";

export const metadata: Metadata = { title: "Акаунт" };

export default function Page() {
  return <AccountPage />;
}
