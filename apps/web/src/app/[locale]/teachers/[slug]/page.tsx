import { TeacherDetail } from "@ngc/contracts";
import { Alert, buttonVariants } from "@ngc/ui";
import { ContactRound } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { cache, type ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactFacts } from "@/components/people/contact-facts";
import { Initials } from "@/components/people/initials";
import { ShareButton } from "@/components/share-button";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { loadPublic } from "@/lib/api";
import { jsonLd } from "@/lib/content";
import { designationOf, pickList, pickText, splitDoi } from "@/lib/people";

type Props = { params: Promise<{ locale: string; slug: string }> };

// The page and its metadata need the same teacher: one request serves both.
const getTeacher = cache((slug: string) =>
  loadPublic(`/teachers/${encodeURIComponent(slug)}`, TeacherDetail),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const result = await getTeacher(slug);
  if (!result.ok) return { robots: { index: false } };
  const teacher = result.data;
  const bio = pickText(teacher.bio, locale)?.value ?? "";
  return {
    title: teacher.name[locale as AppLocale],
    description: `${designationOf(teacher, locale)}. ${bio.replace(/\s+/g, " ")}`.slice(0, 160),
    alternates: {
      canonical: `/${locale}/teachers/${slug}`,
      languages: { bn: `/bn/teachers/${slug}`, en: `/en/teachers/${slug}` },
    },
  };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Publication({ reference }: { reference: string }) {
  const parts = splitDoi(reference);
  if (!parts) return reference;
  return (
    <>
      {parts.before}
      <a href={`https://doi.org/${encodeURI(parts.doi)}`} className="wrap-anywhere underline">
        doi:{parts.doi}
      </a>
      {parts.after}
    </>
  );
}

export default async function TeacherPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("People");
  const home = await getTranslations("Home");
  const result = await getTeacher(slug);

  if (!result.ok) {
    if (result.reason === "notFound") notFound();
    return (
      <div className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
        <h1>{t("teachers.title")}</h1>
        <Alert tone="danger" title={t("unavailableTitle")} className="mt-6">
          {t("unavailableBody")}
        </Alert>
      </div>
    );
  }

  const teacher = result.data;
  const name = teacher.name[locale as AppLocale];
  const role = pickText(teacher.role, locale);
  const bio = pickText(teacher.bio, locale);
  const interests = pickList(teacher.interests, locale);
  const links = [
    { label: "Google Scholar", href: teacher.scholarUrl },
    { label: "ORCID", href: teacher.orcidUrl },
    { label: "ResearchGate", href: teacher.researchGateUrl },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <article className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@type": "Person",
            name,
            jobTitle: [designationOf(teacher, locale), role?.value].filter(Boolean).join(", "),
            worksFor: { "@type": "EducationalOrganization", name: home("metaTitle") },
            knowsAbout: interests.value,
            sameAs: links.map((link) => link.href),
            ...(teacher.email ? { email: teacher.email } : {}),
          }),
        }}
      />
      <Breadcrumbs parents={[{ label: t("teachers.title"), href: "/teachers" }]} current={name} />

      <header className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center md:gap-10">
        <Initials name={name} large />
        <div className="min-w-0">
          <h1 className="break-words">{name}</h1>
          <p className="mt-2 text-lg">{designationOf(teacher, locale)}</p>
          {role && (
            <p lang={role.lang} className="text-lg text-muted-foreground">
              {role.value}
            </p>
          )}
        </div>
      </header>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <aside
          aria-label={t("contact")}
          className="rounded-card border border-border bg-surface p-6 lg:order-last"
        >
          <ContactFacts person={teacher} className="mb-6" />
          <div className="flex flex-wrap gap-3">
            <a
              href={`/api/v1/teachers/${teacher.slug}/contact.vcf?lang=${locale}`}
              className={buttonVariants({ className: "no-underline" })}
            >
              <ContactRound aria-hidden />
              {t("saveContact")}
            </a>
            <ShareButton title={name} />
          </div>
        </aside>

        <div className="min-w-0 space-y-12">
          {bio && (
            <Section title={t("about")}>
              <p lang={bio.lang} className="whitespace-pre-line break-words text-lg">
                {bio.value}
              </p>
            </Section>
          )}
          {interests.value.length > 0 && (
            <Section title={t("interests")}>
              <ul lang={interests.lang} className="flex flex-wrap gap-2">
                {interests.value.map((interest) => (
                  <li key={interest}>
                    <Link
                      href={`/teachers?${new URLSearchParams({ q: interest })}`}
                      className="inline-flex min-h-11 items-center rounded-control border border-border bg-surface px-4 text-foreground no-underline transition-colors duration-[var(--duration-press)] hover:bg-soft"
                    >
                      {interest}
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {(["courses", "education"] as const).map(
            (key) =>
              teacher[key].length > 0 && (
                <Section key={key} title={t(key)}>
                  <ul className="border-t border-border">
                    {teacher[key].map((line, i) => (
                      <li key={i} className="break-words border-b border-border py-3">
                        {line}
                      </li>
                    ))}
                  </ul>
                </Section>
              ),
          )}
          {(teacher.publications.length > 0 || links.length > 0) && (
            <Section title={t("publications")}>
              <ul className="space-y-4">
                {teacher.publications.map((reference, i) => (
                  <li key={i} className="break-words">
                    <Publication reference={reference} />
                  </li>
                ))}
              </ul>
              {links.length > 0 && (
                <p className="mt-6 flex flex-wrap gap-x-6">
                  {links.map(({ label, href }) => (
                    <a
                      key={label}
                      href={href}
                      className="inline-flex min-h-11 items-center underline"
                    >
                      {label}
                    </a>
                  ))}
                </p>
              )}
            </Section>
          )}
        </div>
      </div>
    </article>
  );
}
