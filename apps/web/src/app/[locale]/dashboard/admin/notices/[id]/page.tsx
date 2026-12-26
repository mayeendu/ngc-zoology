import { ManagedNotice } from "@ngc/contracts";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EditPage } from "@/components/admin/edit-page";
import { NoticeEditor } from "@/components/admin/notice-editor";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "AdminNotices" });
  return { title: t(id === "new" ? "write" : "edit") };
}

/** Writes a new notice (`/new`) or edits an existing one. */
export default async function EditNoticePage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, `/dashboard/admin/notices/${encodeURIComponent(id)}`);
  const t = await getTranslations("AdminNotices");

  return (
    <EditPage
      section="notices"
      id={id}
      schema={ManagedNotice}
      texts={{ title: t("title"), write: t("write"), edit: t("edit") }}
    >
      {(initial) => <NoticeEditor initial={initial} />}
    </EditPage>
  );
}
