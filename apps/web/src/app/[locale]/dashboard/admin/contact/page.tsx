import { ManagedOffice } from "@ngc/contracts";
import { Alert } from "@ngc/ui";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OfficeEditor } from "@/components/admin/office-editor";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Link } from "@/i18n/navigation";
import { loadPrivate } from "@/lib/api";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AdminContact" });
  return { title: t("officeTitle") };
}

export default async function AdminOfficePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, "/dashboard/admin/contact");
  const t = await getTranslations("AdminContact");
  const shared = await getTranslations("AdminContent");
  const dashboard = await getTranslations("Dashboard");
  const office = await loadPrivate("/admin/contact", ManagedOffice);

  return (
    <div className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
      <Breadcrumbs
        parents={[{ label: dashboard("title"), href: "/dashboard" }]}
        current={t("officeTitle")}
      />
      <h1>{t("officeTitle")}</h1>
      <p className="mt-3">{t("officeNote")}</p>
      <Link href="/contact" className="inline-flex min-h-11 items-center underline">
        {shared("viewPublic")}
      </Link>
      {office.ok ? (
        <OfficeEditor initial={office.data} />
      ) : (
        <Alert tone="danger" title={shared("unavailableTitle")} className="mt-6">
          {shared("unavailableBody")}
        </Alert>
      )}
    </div>
  );
}
