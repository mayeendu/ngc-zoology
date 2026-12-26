import { NoticeDetail } from "@ngc/contracts";
import { Alert } from "@ngc/ui";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { NoticeBadges } from "@/components/notices/notice-list";
import { ShareButton } from "@/components/share-button";
import { loadPublic } from "@/lib/api";
import { dayToDate } from "@/lib/content";

type Props = { params: Promise<{ locale: string; slug: string }> };

// The page and its metadata need the same notice: one request serves both.
const getNotice = cache((slug: string) =>
  loadPublic(`/notices/${encodeURIComponent(slug)}`, NoticeDetail),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const result = await getNotice(slug);
  if (!result.ok) return { robots: { index: false } };
  const { title, body } = result.data;
  return {
    title,
    description: body.replace(/\s+/g, " ").slice(0, 160),
    alternates: {
      canonical: `/${locale}/notices/${slug}`,
      languages: { bn: `/bn/notices/${slug}`, en: `/en/notices/${slug}` },
    },
  };
}

export default async function NoticePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Notices");
  const format = await getFormatter();
  const result = await getNotice(slug);
  const parents = [{ label: t("title"), href: "/notices" }];

  if (!result.ok) {
    if (result.reason === "notFound") notFound();
    return (
      <div className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
        <h1>{t("title")}</h1>
        <Alert tone="danger" title={t("unavailableTitle")} className="mt-6">
          {t("unavailableBody")}
        </Alert>
      </div>
    );
  }

  const notice = result.data;
  const longDate = (date: Date) => format.dateTime(date, { dateStyle: "long" });
  const facts = [
    { label: t("issuedBy"), value: notice.issuedBy, lang: notice.language },
    { label: t("published"), value: longDate(new Date(notice.publishedAt)) },
    { label: t("effective"), value: notice.effectiveOn && longDate(dayToDate(notice.effectiveOn)) },
    { label: t("deadline"), value: notice.deadline && longDate(dayToDate(notice.deadline)) },
    { label: t("revised"), value: notice.revision > 1 && longDate(new Date(notice.revisedAt)) },
  ];

  return (
    <article className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
      <Breadcrumbs parents={parents} current={t("notice")} />
      <div className="mt-2 flex flex-wrap gap-2">
        <NoticeBadges notice={notice} />
      </div>
      <h1 lang={notice.language} className="mt-3 break-words">
        {notice.title}
      </h1>
      {notice.archived && <Alert className="mt-6">{t("archivedNote")}</Alert>}

      <dl className="mt-6 grid gap-x-6 gap-y-2 border-y border-border py-5 sm:grid-cols-[auto_1fr]">
        {facts.map(
          ({ label, value, lang }) =>
            value && (
              <div key={label} className="sm:contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd lang={lang}>{value}</dd>
              </div>
            ),
        )}
      </dl>

      <div lang={notice.language} className="mt-8 whitespace-pre-line break-words text-lg">
        {notice.body}
      </div>

      <div className="mt-10">
        <ShareButton title={notice.title} />
      </div>

      {notice.corrections.length > 0 && (
        <section className="mt-12">
          <h2>{t("corrections")}</h2>
          <p className="mt-2 text-muted-foreground">{t("correctionsIntro")}</p>
          <ol className="mt-4 border-t border-border">
            {notice.corrections.map(({ at, note, previous }) => (
              <li key={at} className="border-b border-border py-4">
                <p className="text-sm text-muted-foreground">{longDate(new Date(at))}</p>
                <p lang={note ? notice.language : undefined}>{note ?? t("correctionNoNote")}</p>
                <details className="mt-2">
                  <summary className="min-h-11 cursor-pointer py-2 text-link underline">
                    {t("showPrevious")}
                  </summary>
                  <div className="mt-2 rounded-card bg-soft p-4 text-soft-foreground">
                    <p lang={notice.language} className="font-semibold">
                      {previous.title}
                    </p>
                    <p lang={notice.language} className="mt-2 whitespace-pre-line break-words">
                      {previous.body}
                    </p>
                    <p className="mt-3 text-sm">
                      {t("issuedBy")}: <span lang={notice.language}>{previous.issuedBy}</span>
                    </p>
                    {previous.effectiveOn && (
                      <p className="text-sm">
                        {t("effective")}: {longDate(dayToDate(previous.effectiveOn))}
                      </p>
                    )}
                    {previous.deadline && (
                      <p className="text-sm">
                        {t("deadlineOn", { date: longDate(dayToDate(previous.deadline)) })}
                      </p>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}
