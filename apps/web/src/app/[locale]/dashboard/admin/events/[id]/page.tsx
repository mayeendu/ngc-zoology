import { ManagedEvent } from "@ngc/contracts";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EditPage } from "@/components/admin/edit-page";
import { EventEditor } from "@/components/admin/event-editor";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "AdminEvents" });
  return { title: t(id === "new" ? "write" : "edit") };
}

/** Adds a new event (`/new`) or edits an existing one. */
export default async function EditEventPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, `/dashboard/admin/events/${encodeURIComponent(id)}`);
  const t = await getTranslations("AdminEvents");

  return (
    <EditPage
      section="events"
      id={id}
      schema={ManagedEvent}
      texts={{ title: t("title"), write: t("write"), edit: t("edit") }}
    >
      {(initial) => <EventEditor initial={initial} />}
    </EditPage>
  );
}
