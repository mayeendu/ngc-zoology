import { EventQuery, EventSummary } from "@ngc/contracts";
import { Alert, EmptyState } from "@ngc/ui";
import { CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EventList } from "@/components/events/event-list";
import { Pager } from "@/components/pager";
import { TabLinks } from "@/components/tab-links";
import { loadPublic } from "@/lib/api";
import { dayToDate, toQueryString, type SearchParams } from "@/lib/content";
import { groupByMonth } from "@/lib/events";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

async function readQuery(searchParams: Props["searchParams"]) {
  const query = EventQuery.safeParse(await searchParams);
  return {
    past: query.success && query.data.view === "past",
    cursor: query.success ? query.data.cursor : undefined,
  };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { past, cursor } = await readQuery(searchParams);
  const t = await getTranslations({ locale, namespace: "Events" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: {
      canonical: `/${locale}/events`,
      languages: { bn: "/bn/events", en: "/en/events", "x-default": "/bn/events" },
    },
    ...(past || cursor ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function EventsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Events");
  const format = await getFormatter();
  const { past, cursor } = await readQuery(searchParams);
  const view = past ? "past" : undefined;
  const result = await loadPublic(
    `/events${toQueryString({ view, cursor })}`,
    EventSummary.array(),
  );

  return (
    <div className="mx-auto max-w-[56rem] px-4 py-12 md:px-6">
      <Breadcrumbs current={t("title")} />
      <h1>{t("title")}</h1>
      <p className="mt-3 max-w-[42rem] text-muted-foreground">{t("intro")}</p>
      <TabLinks
        label={t("viewsLabel")}
        items={[
          { label: t("upcoming"), href: "/events", current: !past },
          { label: t("past"), href: "/events?view=past", current: past },
        ]}
      />

      <div className="mt-10">
        {!result.ok ? (
          <Alert tone="danger" title={t("unavailableTitle")}>
            {t("unavailableBody")}
          </Alert>
        ) : result.data.length === 0 ? (
          <EmptyState
            icon={<CalendarDays />}
            title={t(past ? "pastEmptyTitle" : "emptyTitle")}
            description={t(past ? "pastEmptyBody" : "emptyBody")}
          />
        ) : (
          <div className="space-y-12">
            {groupByMonth(result.data).map(({ month, events }) => (
              <section key={month} aria-labelledby={`month-${month}`}>
                <h2 id={`month-${month}`} className="mb-4">
                  {format.dateTime(dayToDate(`${month}-01`), { month: "long", year: "numeric" })}
                </h2>
                <EventList events={events} />
              </section>
            ))}
          </div>
        )}
        <Pager
          firstHref={cursor && `/events${toQueryString({ view })}`}
          nextHref={
            result.ok &&
            result.nextCursor &&
            `/events${toQueryString({ view, cursor: result.nextCursor })}`
          }
        />
      </div>
    </div>
  );
}
