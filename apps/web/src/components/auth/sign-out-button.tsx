"use client";

import { Button } from "@ngc/ui";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { authPost, type AuthErrorKey } from "@/lib/auth-api";
import { FormMessage } from "./form-message";

export function SignOutButton() {
  const t = useTranslations();
  const locale = useLocale();
  const [error, setError] = useState<AuthErrorKey | null>(null);

  async function signOut() {
    const failure = await authPost("/sign-out");
    if (failure) setError(failure);
    else window.location.assign(`/${locale}`);
  }

  return (
    <div className="space-y-3">
      <FormMessage error={error && t("Dashboard.unavailable")} />
      <Button variant="secondary" onClick={signOut}>
        {t("Dashboard.signOut")}
      </Button>
    </div>
  );
}
