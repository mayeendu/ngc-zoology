import { ManagedStaff } from "@ngc/contracts";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EditPage } from "@/components/admin/edit-page";
import { StaffEditor } from "@/components/admin/staff-editor";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "AdminPeople" });
  return { title: t(id === "new" ? "staff.write" : "staff.edit") };
}

/** Adds a new person (`/new`) or edits an existing one. */
export default async function EditStaffPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, `/dashboard/admin/staff/${encodeURIComponent(id)}`);
  const t = await getTranslations("AdminPeople");

  return (
    <EditPage
      section="staff"
      id={id}
      schema={ManagedStaff}
      texts={{ title: t("staff.title"), write: t("staff.write"), edit: t("staff.edit") }}
    >
      {(initial) => <StaffEditor initial={initial} />}
    </EditPage>
  );
}
