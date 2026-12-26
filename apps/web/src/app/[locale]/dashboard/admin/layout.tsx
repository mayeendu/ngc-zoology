import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { Toasts } from "@/components/toasts";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Adds the admin texts and short messages. Each page checks the role itself. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <NextIntlClientProvider messages={await getMessages()}>
      <Toasts>{children}</Toasts>
    </NextIntlClientProvider>
  );
}
