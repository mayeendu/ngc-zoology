import { type ContentStatus, type Locale, ManagedContentQuery } from "@ngc/contracts";
import { Alert, Badge, buttonVariants, DataTable, type DataTableColumn, EmptyState } from "@ngc/ui";
import { FilePenLine } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { z } from "zod";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Pager } from "@/components/pager";
import { TabLinks } from "@/components/tab-links";
import { Link } from "@/i18n/navigation";
import { loadPrivate } from "@/lib/api";
import { type ContentSection, toQueryString, type SearchParams } from "@/lib/content";

type Item = { id: string; status: ContentStatus; updatedAt: string };

type Props<T extends Item> = {
  section: ContentSection;
  schema: z.ZodType<T>;
  searchParams: SearchParams;
  /** What the link to each item says. */
  titleOf: (item: T) => { text: string; lang?: Locale };
  statuses: readonly NonNullable<ManagedContentQuery["status"]>[];
  /** Shown between the status and the time of the last save. */
  columns: DataTableColumn<T>[];
  texts: {
    title: string;
    write: string;
    /** The heading of the first column, "Title" if not given. */
    column?: string;
    emptyTitle: string;
    emptyBody: string;
  };
};

/** Everything admins can edit in one section, last saved first. */
export async function ContentList<T extends Item>({
  section,
  schema,
  searchParams,
  titleOf,
  statuses,
  columns,
  texts,
}: Props<T>) {
  const t = await getTranslations("AdminContent");
  const dashboard = await getTranslations("Dashboard");
  const format = await getFormatter();
  const path = `/dashboard/admin/${section}`;

  const query = ManagedContentQuery.safeParse(searchParams);
  const { status, cursor } = query.success ? query.data : {};
  const result = await loadPrivate(
    `/admin/${section}${toQueryString({ status, cursor })}`,
    z.array(schema),
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs
        parents={[{ label: dashboard("title"), href: "/dashboard" }]}
        current={texts.title}
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>{texts.title}</h1>
        <Link href={`${path}/new`} className={buttonVariants({ className: "no-underline" })}>
          <FilePenLine aria-hidden />
          {texts.write}
        </Link>
      </div>
      <TabLinks
        label={t("statusLabel")}
        items={[undefined, ...statuses].map((s) => ({
          label: s ? t(`statuses.${s}`) : t("all"),
          href: `${path}${toQueryString({ status: s })}`,
          current: s === status,
        }))}
      />

      <div className="mt-8">
        {!result.ok ? (
          <Alert tone="danger" title={t("unavailableTitle")}>
            {t("unavailableBody")}
          </Alert>
        ) : (
          <DataTable
            caption={texts.title}
            rows={result.data}
            rowKey={(item) => item.id}
            empty={
              <EmptyState
                icon={<FilePenLine />}
                title={texts.emptyTitle}
                description={texts.emptyBody}
              />
            }
            columns={[
              {
                key: "title",
                header: texts.column ?? t("columns.title"),
                cell: (item) => {
                  const { text, lang } = titleOf(item);
                  return (
                    <Link href={`${path}/${item.id}`} lang={lang} className="font-semibold">
                      {text}
                    </Link>
                  );
                },
              },
              {
                key: "status",
                header: t("columns.status"),
                cell: (item) => (
                  <Badge variant={item.status === "published" ? "new" : "neutral"}>
                    {t(`statuses.${item.status}`)}
                  </Badge>
                ),
              },
              ...columns,
              {
                key: "updated",
                header: t("columns.updated"),
                cell: (item) =>
                  format.dateTime(new Date(item.updatedAt), {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }),
              },
            ]}
          />
        )}
        <Pager
          firstHref={cursor && `${path}${toQueryString({ status })}`}
          nextHref={
            result.ok &&
            result.nextCursor &&
            `${path}${toQueryString({ status, cursor: result.nextCursor })}`
          }
        />
      </div>
    </div>
  );
}
