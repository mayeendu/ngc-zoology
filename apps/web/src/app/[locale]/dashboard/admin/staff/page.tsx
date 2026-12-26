import { ManagedStaff } from "@ngc/contracts";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContentList } from "@/components/admin/content-list";
import type { AppLocale } from "@/i18n/routing";
import type { SearchParams } from "@/lib/content";
import { pickText } from "@/lib/people";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AdminPeople" });
  return { title: t("staff.title") };
}

export default async function AdminStaffPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, "/dashboard/admin/staff");
  const t = await getTranslations("AdminPeople");

  return (
    <ContentList
      section="staff"
      schema={ManagedStaff}
      searchParams={await searchParams}
      titleOf={(person) => ({ text: person.name[locale as AppLocale] })}
      statuses={["draft", "in_review", "published"]}
      columns={[
        {
          key: "post",
          header: t("fields.post"),
          cell: (person) => {
            const post = pickText(person.post, locale);
            return <span lang={post?.lang}>{post?.value}</span>;
          },
        },
      ]}
      texts={{
        title: t("staff.title"),
        write: t("staff.write"),
        column: t("fields.name"),
        emptyTitle: t("emptyTitle"),
        emptyBody: t("emptyBody"),
      }}
    />
  );
}
