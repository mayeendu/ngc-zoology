import { OfficeDetails } from "@ngc/contracts";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { loadPublic } from "@/lib/api";
import { pickText } from "@/lib/people";

const department = [
  { key: "about", href: "/about" },
  { key: "people", href: "/teachers" },
  { key: "academics", href: "/academics" },
  { key: "research", href: "/research" },
  { key: "publications", href: "/publications" },
] as const;

const students = [
  { key: "notices", href: "/notices" },
  { key: "examNotices", href: "/notices?category=exam" },
  { key: "events", href: "/events" },
  { key: "students", href: "/students" },
  { key: "signIn", href: "/sign-in" },
] as const;

const link =
  "inline-flex min-h-11 items-center text-hero-panel-foreground underline decoration-transparent hover:decoration-current";

function Column({
  title,
  wide = false,
  children,
}: {
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={wide ? "col-span-2 sm:col-span-1" : undefined}>
      <h2 className="text-xl text-hero-panel-foreground lg:text-[1.375rem]">{title}</h2>
      {children}
    </section>
  );
}

export async function SiteFooter() {
  const t = await getTranslations();
  const locale = await getLocale();
  // Only details that the department has confirmed. Without them, the contact page is enough.
  const result = await loadPublic("/contact", OfficeDetails, 60);
  const office = result.ok ? result.data : null;
  const address = office && pickText(office.address, locale);

  return (
    <footer className="mt-24 bg-hero-panel text-hero-panel-foreground">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-10 px-4 pb-10 pt-16 md:gap-x-8 md:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1.25fr]">
        <div className="col-span-2 sm:col-span-1">
          {/* The official names in both languages, on every page. */}
          <p lang="bn" className="font-display text-2xl leading-snug">
            প্রাণিবিদ্যা বিভাগ
          </p>
          <p lang="bn" className="text-hero-panel-muted">
            নরসিংদী সরকারি কলেজ
          </p>
          <p lang="en" className="mt-4 font-display text-2xl leading-snug">
            Department of Zoology
          </p>
          <p lang="en" className="text-hero-panel-muted">
            Narsingdi Government College
          </p>
        </div>

        <Column title={t("Footer.department")}>
          <ul className="mt-2">
            {department.map(({ key, href }) => (
              <li key={key}>
                <Link href={href} className={link}>
                  {t(`Nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </Column>

        <Column title={t("Footer.students")}>
          <ul className="mt-2">
            {students.map(({ key, href }) => (
              <li key={key}>
                <Link href={href} className={link}>
                  {t(`Nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </Column>

        <Column title={t("Footer.contact")} wide>
          {address && (
            <p lang={address.lang} className="mt-3 whitespace-pre-line break-words">
              {address.value}
            </p>
          )}
          <ul className="mt-2">
            {office?.phone && (
              <li>
                <a href={`tel:${office.phone.replace(/[^\d+]/g, "")}`} className={link}>
                  {office.phone}
                </a>
              </li>
            )}
            {office?.email && (
              <li>
                <a href={`mailto:${office.email}`} className={`${link} break-all`}>
                  {office.email}
                </a>
              </li>
            )}
            <li>
              <Link href="/contact" className={link}>
                {t("Footer.write")}
              </Link>
            </li>
            <li>
              <a href="https://narsingdigovcollege.edu.bd/" className={link}>
                {t("Footer.collegeSite")}
              </a>
            </li>
            <li>
              <a href="https://www.nu.ac.bd/" className={link}>
                {t("Footer.nationalUniversity")}
              </a>
            </li>
          </ul>
        </Column>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-hero-panel-foreground/25 py-6 text-[0.9375rem]">
          <p>{t("Footer.rights", { year: new Date().getFullYear() })}</p>
          <Link
            href="/photo-credits"
            className="inline-flex min-h-11 items-center text-hero-panel-foreground underline"
          >
            {t("PhotoCredits.title")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
