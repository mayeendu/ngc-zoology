"use client";

import { Button, TextField } from "@ngc/ui";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { authPost, type AuthErrorKey } from "@/lib/auth-api";
import { FormMessage } from "./form-message";

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setBusy(true);
    const failure = await authPost("/request-password-reset", { email });
    setError(failure);
    setSent(!failure);
    setBusy(false);
  }

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-5">
      <FormMessage error={error && t(`errors.${error}`)} success={sent ? t("linkSent") : null} />
      <TextField label={t("email")} name="email" type="email" autoComplete="username" required />
      <Button type="submit" size="lg" className="w-full" disabled={busy} aria-busy={busy}>
        {t("sendLink")}
      </Button>
      <p className="text-sm">
        <Link href="/sign-in" className="underline">
          {t("backToSignIn")}
        </Link>
      </p>
    </form>
  );
}
