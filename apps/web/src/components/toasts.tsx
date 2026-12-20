"use client";

import { ToastProvider } from "@ngc/ui";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/**
 * Lets the pages inside it show short messages with `useToast`. Wrap only the sections that
 * need it, so public pages do not load its code.
 */
export function Toasts({ children }: { children: ReactNode }) {
  const t = useTranslations("Toast");
  return (
    <ToastProvider regionLabel={t("region")} closeLabel={t("close")}>
      {children}
    </ToastProvider>
  );
}
