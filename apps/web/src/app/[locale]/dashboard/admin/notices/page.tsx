import { ManagedNotice } from "@ngc/contracts";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContentList } from "@/components/admin/content-list";
import type { SearchParams } from "@/lib/content";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AdminNotices" });
  return { title: t("title") };
}

export default async function AdminNoticesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, "/dashboard/admin/notices");
  const t = await getTranslations("AdminNotices");
  const tn = await getTranslations("Notices");

  return (
    <ContentList
      section="notices"
      schema={ManagedNotice}
      searchParams={await searchParams}
      titleOf={(item) => ({ text: item.title, lang: item.language })}
      statuses={["draft", "in_review", "published", "archived"]}
      columns={[
        { key: "category", header: t("category"), cell: (n) => tn(`categories.${n.category}`) },
      ]}
      texts={{
        title: t("title"),
        write: t("write"),
        emptyTitle: t("emptyTitle"),
        emptyBody: t("emptyBody"),
      }}
    />
  );
}
