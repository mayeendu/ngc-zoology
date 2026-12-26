import { TeacherQuery, TeacherSummary } from "@ngc/contracts";
import { Alert, Button, EmptyState, TextField } from "@ngc/ui";
import { UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PeopleTabs } from "@/components/people/people-tabs";
import { TeacherList } from "@/components/people/teacher-list";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { loadPublic } from "@/lib/api";
import { toQueryString, type SearchParams } from "@/lib/content";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

async function readSearch(searchParams: Props["searchParams"]) {
  const query = TeacherQuery.pick({ q: true }).safeParse(await searchParams);
  return (query.success && query.data.q) || undefined;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "People" });
  return {
    title: t("teachers.title"),
    description: t("teachers.intro"),
    alternates: {
      canonical: `/${locale}/teachers`,
      languages: { bn: "/bn/teachers", en: "/en/teachers", "x-default": "/bn/teachers" },
    },
    ...((await readSearch(searchParams)) ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function TeachersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("People");
  const q = await readSearch(searchParams);
  const result = await loadPublic(`/teachers${toQueryString({ q })}`, TeacherSummary.array());

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs current={t("teachers.title")} />
      <h1>{t("teachers.title")}</h1>
      <p className="mt-3 max-w-[42rem] text-muted-foreground">{t("teachers.intro")}</p>
      <PeopleTabs current="teachers" />

      {/* A plain form keeps the search in the address and works before scripts load. */}
      <search>
        <form
          action={getPathname({ href: "/teachers", locale: locale as AppLocale })}
          className="mt-8 flex flex-wrap items-end gap-3"
        >
          <div className="w-full max-w-[26rem]">
            <TextField
              label={t("searchLabel")}
              name="q"
              type="search"
              maxLength={100}
              defaultValue={q}
            />
          </div>
          <Button type="submit">{t("search")}</Button>
          {q && (
            <Link href="/teachers" className="inline-flex min-h-11 items-center underline">
              {t("clear")}
            </Link>
          )}
        </form>
      </search>

      <section aria-label={t("teachers.title")} className="mt-10">
        {!result.ok ? (
          <Alert tone="danger" title={t("unavailableTitle")}>
            {t("unavailableBody")}
          </Alert>
        ) : result.data.length === 0 ? (
          <EmptyState
            icon={<UsersRound />}
            title={t(q ? "noMatchTitle" : "teachers.emptyTitle")}
            description={t(q ? "noMatchBody" : "teachers.emptyBody")}
          />
        ) : (
          <TeacherList teachers={result.data} />
        )}
      </section>
    </div>
  );
}
