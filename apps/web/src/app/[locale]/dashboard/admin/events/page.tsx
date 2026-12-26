import { ManagedEvent } from "@ngc/contracts";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { ContentList } from "@/components/admin/content-list";
import type { SearchParams } from "@/lib/content";
import { eventDays } from "@/lib/events";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AdminEvents" });
  return { title: t("title") };
}

export default async function AdminEventsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, "/dashboard/admin/events");
  const t = await getTranslations("AdminEvents");
  const format = await getFormatter();

  return (
    <ContentList
      section="events"
      schema={ManagedEvent}
      searchParams={await searchParams}
      titleOf={(item) => ({ text: item.title, lang: item.language })}
      statuses={["draft", "in_review", "published"]}
      columns={[{ key: "date", header: t("date"), cell: (e) => eventDays(format, e) }]}
      texts={{
        title: t("title"),
        write: t("write"),
        emptyTitle: t("emptyTitle"),
        emptyBody: t("emptyBody"),
      }}
    />
  );
}
