import { Assignee, ManagedEnquiry } from "@ngc/contracts";
import { Alert, Badge, buttonVariants } from "@ngc/ui";
import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EnquiryEditor } from "@/components/admin/enquiry-editor";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { loadPrivate } from "@/lib/api";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AdminContact" });
  return { title: t("enquiry") };
}

export default async function EnquiryPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, `/dashboard/admin/inbox/${encodeURIComponent(id)}`);
  const t = await getTranslations("AdminContact");
  const shared = await getTranslations("AdminContent");
  const dashboard = await getTranslations("Dashboard");
  const format = await getFormatter();
  const [result, assignees] = await Promise.all([
    loadPrivate(`/admin/enquiries/${encodeURIComponent(id)}`, ManagedEnquiry),
    loadPrivate("/admin/enquiries/assignees", Assignee.array()),
  ]);
  if (!result.ok && result.reason === "notFound") notFound();

  const breadcrumbs = (
    <Breadcrumbs
      parents={[
        { label: dashboard("title"), href: "/dashboard" },
        { label: t("inboxTitle"), href: "/dashboard/admin/inbox" },
      ]}
      current={t("enquiry")}
    />
  );
  if (!result.ok) {
    return (
      <div className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
        {breadcrumbs}
        <h1>{t("enquiry")}</h1>
        <Alert tone="danger" title={shared("unavailableTitle")} className="mt-6">
          {shared("unavailableBody")}
        </Alert>
      </div>
    );
  }

  const enquiry = result.data;
  const replySubject = encodeURIComponent(`Re: ${enquiry.subject} [${enquiry.reference}]`);
  const facts = [
    { label: t("from"), value: enquiry.name },
    { label: t("email"), value: enquiry.email },
    { label: t("reference"), value: enquiry.reference },
    {
      label: t("received"),
      value: format.dateTime(new Date(enquiry.createdAt), {
        dateStyle: "long",
        timeStyle: "short",
      }),
    },
  ];

  return (
    <div className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
      {breadcrumbs}
      <h1 lang={enquiry.language} className="break-words">
        {enquiry.subject}
      </h1>
      <Badge variant={enquiry.status === "open" ? "new" : "neutral"} className="mt-3">
        {t(`statuses.${enquiry.status}`)}
      </Badge>
      {enquiry.deleteAt && (
        <p className="mt-3 text-muted-foreground">
          {t("deleteNote", {
            date: format.dateTime(new Date(enquiry.deleteAt), { dateStyle: "long" }),
          })}
        </p>
      )}

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <p
        lang={enquiry.language}
        className="mt-6 whitespace-pre-line break-words rounded-card border border-border bg-surface p-6"
      >
        {enquiry.message}
      </p>
      <a
        href={`mailto:${encodeURIComponent(enquiry.email)}?subject=${replySubject}`}
        className={buttonVariants({ className: "mt-6 no-underline" })}
      >
        <Mail aria-hidden />
        {t("reply")}
      </a>

      <h2 className="mb-4 mt-12">{t("handling")}</h2>
      <EnquiryEditor initial={enquiry} assignees={assignees.ok ? assignees.data : []} />
    </div>
  );
}
