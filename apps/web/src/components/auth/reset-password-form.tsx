"use client";

import { PASSWORD_MAX_LENGTH as max, PASSWORD_MIN_LENGTH as min } from "@ngc/contracts";
import { Button } from "@ngc/ui";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { authPost, type AuthErrorKey } from "@/lib/auth-api";
import { FormMessage } from "./form-message";
import { PasswordField } from "./password-field";

export function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [badLength, setBadLength] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPassword = String(new FormData(event.currentTarget).get("password"));
    const wrongLength = newPassword.length < min || newPassword.length > max;
    setBadLength(wrongLength);
    if (wrongLength) return;

    // The emailed link carries the token after "#", which browsers never send to a server.
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    setBusy(true);
    const failure = token ? await authPost("/reset-password", { token, newPassword }) : "badLink";
    setError(failure);
    setSaved(!failure);
    setBusy(false);
  }

  if (saved) {
    return (
      <div className="space-y-5">
        <FormMessage success={t("passwordSaved")} />
        <Button asChild size="lg" className="w-full">
          <Link href="/sign-in" className="no-underline">
            {t("signIn")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-5">
      <FormMessage error={error && t(`errors.${error}`)} />
      <PasswordField
        label={t("newPassword")}
        name="password"
        autoComplete="new-password"
        hint={t("passwordHint", { min })}
        error={badLength ? t("errors.passwordLength", { min, max }) : undefined}
        required
      />
      <Button type="submit" size="lg" className="w-full" disabled={busy} aria-busy={busy}>
        {t("savePassword")}
      </Button>
      <p className="text-sm">
        <Link href="/forgot-password" className="underline">
          {t("forgotLink")}
        </Link>
      </p>
    </form>
  );
}
