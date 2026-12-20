"use client";

import { Button, TextField } from "@ngc/ui";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { authPost, type AuthErrorKey } from "@/lib/auth-api";
import { safeNextPath } from "@/lib/safe-next";
import { FormMessage } from "./form-message";
import { PasswordField } from "./password-field";

export function SignInForm() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    const failure = await authPost("/sign-in/email", {
      email: form.get("email"),
      password: form.get("password"),
      callbackURL: `/${locale}/sign-in`,
    });
    if (failure) {
      setError(failure);
      setBusy(false);
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.assign(safeNextPath(next, window.location.origin, `/${locale}/dashboard`));
  }

  // method="post" keeps the password out of the address bar if the form is sent before
  // the page's script has loaded.
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-5">
      <FormMessage error={error && t(`errors.${error}`)} />
      <TextField label={t("email")} name="email" type="email" autoComplete="username" required />
      <PasswordField
        label={t("password")}
        name="password"
        autoComplete="current-password"
        required
      />
      <Button type="submit" size="lg" className="w-full" disabled={busy} aria-busy={busy}>
        {t("signIn")}
      </Button>
      <p className="text-sm">
        <Link href="/forgot-password" className="underline">
          {t("forgotLink")}
        </Link>
      </p>
    </form>
  );
}
