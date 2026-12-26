import { buttonVariants } from "@ngc/ui";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Link, redirect } from "@/i18n/navigation";
import { getMe } from "@/lib/session";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Dashboard" });
  return { title: t("title"), robots: { index: false } };
}

/** Account summary. Phase 3 replaces it with the student, teacher and admin dashboards. */
export default async function DashboardPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Dashboard");
  const me = await getMe();

  if (!me) {
    return redirect({
      href: { pathname: "/sign-in", query: { next: `/${locale}/dashboard` } },
      locale,
    });
  }

  return (
    <div className="mx-auto max-w-[70ch] space-y-6 px-4 py-12 md:px-6">
      {me === "unavailable" ? (
        <>
          <h1>{t("title")}</h1>
          <p role="alert">{t("unavailable")}</p>
        </>
      ) : (
        <>
          <h1>{t("welcome", { name: me.name })}</h1>
          {me.status === "pending" && <p>{t("pendingNote")}</p>}
          <dl className="grid gap-x-6 gap-y-3 rounded-card border border-border bg-surface p-6 sm:grid-cols-[auto_1fr]">
            <dt className="text-muted-foreground">{t("email")}</dt>
            <dd className="break-all">{me.email}</dd>
            <dt className="text-muted-foreground">{t("role")}</dt>
            <dd>{t(`roles.${me.role}`)}</dd>
            <dt className="text-muted-foreground">{t("status")}</dt>
            <dd>{t(`statuses.${me.status}`)}</dd>
          </dl>
          {me.role === "admin" && me.status === "active" && (
            <nav aria-label={t("manage")} className="flex flex-wrap gap-3">
              {(["inbox", "notices", "events", "teachers", "staff", "contact"] as const).map(
                (section) => (
                  <Link
                    key={section}
                    href={`/dashboard/admin/${section}`}
                    className={buttonVariants({ className: "no-underline" })}
                  >
                    {t(`manageSections.${section}`)}
                  </Link>
                ),
              )}
            </nav>
          )}
          <SignOutButton />
        </>
      )}
    </div>
  );
}
