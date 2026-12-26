import { ManagedTeacher } from "@ngc/contracts";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EditPage } from "@/components/admin/edit-page";
import { TeacherEditor } from "@/components/admin/teacher-editor";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "AdminPeople" });
  return { title: t(id === "new" ? "teachers.write" : "teachers.edit") };
}

/** Adds a new person (`/new`) or edits an existing one. */
export default async function EditTeacherPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, `/dashboard/admin/teachers/${encodeURIComponent(id)}`);
  const t = await getTranslations("AdminPeople");

  return (
    <EditPage
      section="teachers"
      id={id}
      schema={ManagedTeacher}
      texts={{ title: t("teachers.title"), write: t("teachers.write"), edit: t("teachers.edit") }}
    >
      {(initial) => <TeacherEditor initial={initial} />}
    </EditPage>
  );
}
