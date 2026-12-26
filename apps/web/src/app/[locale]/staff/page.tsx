import { StaffMember } from "@ngc/contracts";
import { Alert, EmptyState } from "@ngc/ui";
import { UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ContactFacts } from "@/components/people/contact-facts";
import { Initials } from "@/components/people/initials";
import { PeopleTabs } from "@/components/people/people-tabs";
import type { AppLocale } from "@/i18n/routing";
import { loadPublic } from "@/lib/api";
import { pickText } from "@/lib/people";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "People" });
  return {
    title: t("staff.title"),
    description: t("staff.intro"),
    alternates: {
      canonical: `/${locale}/staff`,
      languages: { bn: "/bn/staff", en: "/en/staff", "x-default": "/bn/staff" },
    },
  };
}

export default async function StaffPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("People");
  // The page stays pre-built. Changes appear about a minute after publishing.
  const result = await loadPublic("/staff", StaffMember.array(), 60);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs current={t("staff.title")} />
      <h1>{t("staff.title")}</h1>
      <p className="mt-3 max-w-[42rem] text-muted-foreground">{t("staff.intro")}</p>
      <PeopleTabs current="staff" />

      <div className="mt-10">
        {!result.ok ? (
          <Alert tone="danger" title={t("unavailableTitle")}>
            {t("unavailableBody")}
          </Alert>
        ) : result.data.length === 0 ? (
          <EmptyState
            icon={<UsersRound />}
            title={t("staff.emptyTitle")}
            description={t("staff.emptyBody")}
          />
        ) : (
          <ul className="grid gap-x-12 border-t border-border lg:grid-cols-2">
            {result.data.map((person) => {
              const name = person.name[locale as AppLocale];
              const post = pickText(person.post, locale);
              const responsibility = pickText(person.responsibility, locale);
              const help = pickText(person.help, locale);
              return (
                <li
                  key={person.slug}
                  id={person.slug}
                  className="flex scroll-mt-24 gap-4 border-b border-border py-6 md:gap-6"
                >
                  <Initials name={name} />
                  <div className="min-w-0">
                    <h2 className="break-words text-xl leading-snug lg:text-2xl">{name}</h2>
                    <p lang={post?.lang} className="mt-1">
                      {post?.value}
                    </p>
                    <p lang={responsibility?.lang} className="text-muted-foreground">
                      {responsibility?.value}
                    </p>
                    <h3 className="mt-4 text-sm font-normal text-muted-foreground">{t("help")}</h3>
                    <p lang={help?.lang} className="whitespace-pre-line break-words">
                      {help?.value}
                    </p>
                    <ContactFacts person={person} className="mt-4" />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
