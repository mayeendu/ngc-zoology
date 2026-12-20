import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations();
  return (
    <footer className="mt-24 bg-hero-panel text-hero-panel-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-10 text-sm md:px-6">
        <p>{t("Footer.rights", { year: new Date().getFullYear() })}</p>
        <div className="flex flex-wrap gap-x-6">
          <Link
            href="/photo-credits"
            className="inline-flex min-h-11 items-center text-hero-panel-foreground underline"
          >
            {t("PhotoCredits.title")}
          </Link>
          <Link
            href="/sign-in"
            className="inline-flex min-h-11 items-center text-hero-panel-foreground underline"
          >
            {t("Nav.signIn")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
