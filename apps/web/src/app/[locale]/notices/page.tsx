import { NoticeCategory, NoticeSummary } from "@ngc/contracts";
import { Alert, Button, EmptyState, SelectField, TextField } from "@ngc/ui";
import { Megaphone } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { NoticeList } from "@/components/notices/notice-list";
import { Pager } from "@/components/pager";
import { TabLinks } from "@/components/tab-links";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { loadPublic } from "@/lib/api";
import { toQueryString, type SearchParams } from "@/lib/content";
import { readNoticeFilters } from "@/lib/notices";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Notices" });
  const filtered = Object.keys(readNoticeFilters(await searchParams)).length > 0;
  return {
    title: t("title"),
    description: t("intro"),
    alternates: {
      canonical: `/${locale}/notices`,
      languages: { bn: "/bn/notices", en: "/en/notices", "x-default": "/bn/notices" },
    },
    // Search engines need the list once, not every combination of filters.
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function NoticesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Notices");
  const filters = readNoticeFilters(await searchParams);
  const { view, cursor, ...search } = filters;
  const searching = Object.keys(search).length > 0;
  const result = await loadPublic(`/notices${toQueryString(filters)}`, NoticeSummary.array());

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs current={t("title")} />
      <h1>{t("title")}</h1>
      <p className="mt-3 max-w-[42rem] text-muted-foreground">{t("intro")}</p>

      <TabLinks
        label={t("viewsLabel")}
        items={[
          { label: t("views.current"), href: "/notices", current: view !== "archive" },
          { label: t("views.archive"), href: "/notices?view=archive", current: view === "archive" },
        ]}
      />

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[18rem_1fr]">
        {/* A plain form keeps the filters in the address and works before scripts load. */}
        <search>
          <form
            action={getPathname({ href: "/notices", locale: locale as AppLocale })}
            className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-1"
          >
            {view && <input type="hidden" name="view" value={view} />}
            <TextField
              label={t("filters.q")}
              name="q"
              type="search"
              maxLength={100}
              defaultValue={search.q}
            />
            <SelectField
              label={t("filters.category")}
              name="category"
              defaultValue={search.category ?? ""}
            >
              <option value="">{t("filters.allCategories")}</option>
              {NoticeCategory.options.map((category) => (
                <option key={category} value={category}>
                  {t(`categories.${category}`)}
                </option>
              ))}
            </SelectField>
            <details
              open={Boolean(search.from || search.to || search.sort)}
              className="sm:col-span-2 lg:col-span-1"
            >
              <summary className="min-h-11 cursor-pointer py-2 text-link underline">
                {t("filters.more")}
              </summary>
              <div className="mt-2 grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                <TextField
                  label={t("filters.from")}
                  name="from"
                  type="date"
                  defaultValue={search.from}
                />
                <TextField label={t("filters.to")} name="to" type="date" defaultValue={search.to} />
                <SelectField label={t("filters.sort")} name="sort" defaultValue={search.sort ?? ""}>
                  <option value="">{t("filters.newest")}</option>
                  <option value="oldest">{t("filters.oldest")}</option>
                </SelectField>
              </div>
            </details>
            <div className="flex flex-wrap items-end gap-3">
              <Button type="submit">{t("filters.apply")}</Button>
              {searching && (
                <Link
                  href={`/notices${toQueryString({ view })}`}
                  className="inline-flex min-h-11 items-center underline"
                >
                  {t("filters.clear")}
                </Link>
              )}
            </div>
          </form>
        </search>

        <section aria-label={t("results")}>
          {!result.ok ? (
            <Alert tone="danger" title={t("unavailableTitle")}>
              {t("unavailableBody")}
            </Alert>
          ) : result.data.length === 0 ? (
            <EmptyState
              icon={<Megaphone />}
              title={t(searching || cursor ? "noMatchTitle" : "emptyTitle")}
              description={t(searching || cursor ? "noMatchBody" : "emptyBody")}
            />
          ) : (
            <NoticeList notices={result.data} />
          )}
          <Pager
            firstHref={cursor && `/notices${toQueryString({ ...search, view })}`}
            nextHref={
              result.ok &&
              result.nextCursor &&
              `/notices${toQueryString({ ...search, view, cursor: result.nextCursor })}`
            }
          />
        </section>
      </div>
    </div>
  );
}
