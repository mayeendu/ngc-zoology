import { designationLabels, ManagedTeacher } from "@ngc/contracts";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContentList } from "@/components/admin/content-list";
import type { AppLocale } from "@/i18n/routing";
import type { SearchParams } from "@/lib/content";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AdminPeople" });
  return { title: t("teachers.title") };
}

export default async function AdminTeachersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, "/dashboard/admin/teachers");
  const t = await getTranslations("AdminPeople");

  return (
    <ContentList
      section="teachers"
      schema={ManagedTeacher}
      searchParams={await searchParams}
      titleOf={(person) => ({ text: person.name[locale as AppLocale] })}
      statuses={["draft", "in_review", "published"]}
      columns={[
        {
          key: "designation",
          header: t("fields.designation"),
          cell: (teacher) => designationLabels[locale as AppLocale][teacher.designation],
        },
      ]}
      texts={{
        title: t("teachers.title"),
        write: t("teachers.write"),
        column: t("fields.name"),
        emptyTitle: t("emptyTitle"),
        emptyBody: t("emptyBody"),
      }}
    />
  );
}
