import { Button } from "@ngc/ui";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: { bn: "/bn", en: "/en", "x-default": "/bn" },
    },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");

  return (
    <>
      {/* Hero: text on a Forest 900 panel. The credited field photograph is added in Phase 2. */}
      <section className="bg-hero-panel text-hero-panel-foreground">
        <div className="mx-auto max-w-[1200px] px-4 py-16 md:px-6 lg:py-24">
          <h1 className="max-w-[18ch] text-[2.25rem] leading-[1.1] text-hero-panel-foreground lg:text-[3.5rem] lg:leading-[1.05]">
            {t("heroTitle")}
          </h1>
          <p className="mt-6 max-w-[60ch] text-lg opacity-90">{t("heroBody")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Link href="/academics" className="no-underline">
                {t("exploreAcademics")}
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="border border-hero-panel-foreground/40 text-hero-panel-foreground hover:bg-white/10"
            >
              <Link href="/notices" className="no-underline">
                {t("viewNotices")}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
        <p className="rounded-card border border-border bg-surface p-6 text-muted-foreground">
          {t("foundationNote")}
        </p>
      </section>
    </>
  );
}
