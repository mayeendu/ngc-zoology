import { Assignee, EnquiryQuery, EnquiryStatus, ManagedEnquiry } from "@ngc/contracts";
import { Alert, Badge, Button, DataTable, EmptyState, TextField } from "@ngc/ui";
import { Inbox } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Pager } from "@/components/pager";
import { TabLinks } from "@/components/tab-links";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { loadPrivate } from "@/lib/api";
import { type SearchParams, toQueryString } from "@/lib/content";
import { requireAdmin } from "@/lib/require-admin";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

const path = "/dashboard/admin/inbox";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AdminContact" });
  return { title: t("inboxTitle") };
}

/** Messages from the contact form, newest first. */
export default async function InboxPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdmin(locale, path);
  const t = await getTranslations("AdminContact");
  const shared = await getTranslations("AdminContent");
  const dashboard = await getTranslations("Dashboard");
  const format = await getFormatter();

  const query = EnquiryQuery.safeParse(await searchParams);
  const { status, q, cursor } = query.success ? query.data : EnquiryQuery.parse({});
  const [result, assignees] = await Promise.all([
    loadPrivate(`/admin/enquiries${toQueryString({ status, q, cursor })}`, ManagedEnquiry.array()),
    loadPrivate("/admin/enquiries/assignees", Assignee.array()),
  ]);
  const names = new Map(assignees.ok ? assignees.data.map(({ id, name }) => [id, name]) : []);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs
        parents={[{ label: dashboard("title"), href: "/dashboard" }]}
        current={t("inboxTitle")}
      />
      <h1>{t("inboxTitle")}</h1>
      <TabLinks
        label={shared("statusLabel")}
        items={EnquiryStatus.options.map((s) => ({
          label: t(`statuses.${s}`),
          href: `${path}${toQueryString({ status: s })}`,
          // A search looks in both.
          current: !q && s === status,
        }))}
      />
      <search>
        <form
          action={getPathname({ href: path, locale: locale as AppLocale })}
          className="mt-8 flex flex-wrap items-end gap-3"
        >
          <div className="w-full max-w-[26rem]">
            <TextField
              label={t("searchLabel")}
              name="q"
              type="search"
              maxLength={100}
              defaultValue={q}
            />
          </div>
          <Button type="submit" variant="secondary">
            {t("search")}
          </Button>
        </form>
      </search>

      <div className="mt-8">
        {!result.ok ? (
          <Alert tone="danger" title={shared("unavailableTitle")}>
            {shared("unavailableBody")}
          </Alert>
        ) : (
          <DataTable
            caption={t("inboxTitle")}
            rows={result.data}
            rowKey={(enquiry) => enquiry.id}
            empty={
              <EmptyState
                icon={<Inbox />}
                title={t(q ? "noMatchTitle" : `empty.${status}`)}
                description={t(q ? "noMatchBody" : "emptyBody")}
              />
            }
            columns={[
              {
                key: "subject",
                header: t("subject"),
                cell: (enquiry) => (
                  <Link
                    href={`${path}/${enquiry.id}`}
                    lang={enquiry.language}
                    className="break-words font-semibold"
                  >
                    {enquiry.subject}
                  </Link>
                ),
              },
              { key: "name", header: t("from"), cell: (enquiry) => enquiry.name },
              {
                key: "status",
                header: shared("columns.status"),
                cell: (enquiry) => (
                  <Badge variant={enquiry.status === "open" ? "new" : "neutral"}>
                    {t(`statuses.${enquiry.status}`)}
                  </Badge>
                ),
              },
              {
                key: "assignee",
                header: t("assignee"),
                cell: ({ assigneeId }) =>
                  assigneeId ? (names.get(assigneeId) ?? t("formerAdmin")) : t("nobody"),
              },
              {
                key: "received",
                header: t("received"),
                cell: (enquiry) =>
                  format.dateTime(new Date(enquiry.createdAt), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }),
              },
            ]}
          />
        )}
        <Pager
          firstHref={cursor && `${path}${toQueryString({ status, q })}`}
          nextHref={
            result.ok &&
            result.nextCursor &&
            `${path}${toQueryString({ status, q, cursor: result.nextCursor })}`
          }
        />
      </div>
    </div>
  );
}
