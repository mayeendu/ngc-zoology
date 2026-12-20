import { buttonVariants, EmptyState } from "@ngc/ui";
import { BookOpenText, CalendarDays, Clock, Megaphone, Microscope } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/hero";
import { SpeciesStrip } from "@/components/home/species-strip";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

const quickLinks = [
  { id: "routine", href: "/academics/routine", Icon: Clock },
  { id: "syllabus", href: "/academics", Icon: BookOpenText },
  { id: "guides", href: "/resources", Icon: Microscope },
  { id: "calendar", href: "/academics/calendar", Icon: CalendarDays },
] as const;

const sections = [
  { id: "about", href: "/about" },
  { id: "people", href: "/people" },
  { id: "academics", href: "/academics" },
  { id: "resources", href: "/resources" },
] as const;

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
  const nav = await getTranslations("Nav");

  return (
    <>
      <Hero />

      {/* What students open most. Overlaps the hero picture. */}
      <nav
        aria-label={t("quickLinksLabel")}
        className="relative z-10 mx-auto -mt-10 max-w-[1200px] px-4 md:px-6 lg:-mt-20"
      >
        <ul className="grid overflow-hidden rounded-card border border-border bg-surface shadow-raised sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map(({ id, href, Icon }) => (
            <li
              key={id}
              className="border-border not-first:border-t sm:nth-2:border-t-0 sm:even:border-l lg:not-first:border-l lg:not-first:border-t-0"
            >
              <Link
                href={href}
                className="flex h-full items-center gap-4 p-4 text-foreground no-underline transition-colors duration-[var(--duration-press)] hover:bg-soft focus-visible:-outline-offset-4 lg:flex-col lg:items-start lg:p-6"
              >
                <Icon aria-hidden strokeWidth={1.5} className="size-8 shrink-0 text-link" />
                <span>
                  <span className="block font-semibold text-heading lg:text-lg">
                    {t(`quick.${id}.title`)}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {t(`quick.${id}.body`)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-20 py-16 lg:space-y-32 lg:py-28">
        <SpeciesStrip />

        <div className="mx-auto grid max-w-[1200px] gap-16 px-4 md:px-6 lg:grid-cols-12 lg:gap-8">
          <section aria-labelledby="notices-title" className="lg:col-span-5">
            <h2 id="notices-title">{t("noticesTitle")}</h2>
            <div className="mt-6">
              <EmptyState
                icon={<Megaphone />}
                title={t("noticesEmptyTitle")}
                description={t("noticesEmptyBody")}
              />
            </div>
          </section>

          <section aria-labelledby="explore-title" className="lg:col-span-6 lg:col-start-7">
            <h2 id="explore-title">{t("exploreTitle")}</h2>
            <ul className="mt-6 border-t border-border">
              {sections.map(({ id, href }) => (
                <li key={id} className="border-b border-border">
                  <Link
                    href={href}
                    className="group grid gap-1 py-5 no-underline md:grid-cols-[14rem_1fr] md:items-baseline md:gap-4"
                  >
                    <span className="font-display text-xl text-heading underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-[var(--duration-press)] group-hover:decoration-accent lg:text-2xl">
                      {nav(id)}
                    </span>
                    <span className="text-muted-foreground">{t(`explore.${id}`)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Joins the footer, which has the same background. */}
      <section className="scale-pattern relative -mb-24 bg-hero-panel text-hero-panel-foreground">
        <div className="relative mx-auto flex max-w-[1200px] flex-col items-start gap-6 px-4 py-16 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-24">
          <div>
            <h2 className="text-[1.875rem] text-hero-panel-foreground lg:text-[2.75rem]">
              {t("materialsTitle")}
            </h2>
            <p className="mt-3 max-w-[28rem] text-lg">{t("materialsBody")}</p>
          </div>
          <Link
            href="/sign-in"
            className={buttonVariants({ variant: "accent", size: "lg", className: "no-underline" })}
          >
            {t("studentSignIn")}
          </Link>
        </div>
      </section>
    </>
  );
}
