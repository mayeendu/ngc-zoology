import type { NoticeSummary } from "@ngc/contracts";
import { Badge } from "@ngc/ui";
import { CircleAlert, Pin } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { dayToDate } from "@/lib/content";
import { isNew } from "@/lib/notices";

export async function NoticeBadges({ notice }: { notice: NoticeSummary }) {
  const t = await getTranslations("Notices");
  const locale = await getLocale();
  return (
    <>
      {notice.urgent && (
        <Badge variant="urgent">
          <CircleAlert aria-hidden className="size-3.5" />
          {t("urgent")}
        </Badge>
      )}
      {notice.pinned && (
        <Badge variant="pinned">
          <Pin aria-hidden className="size-3.5" />
          {t("pinned")}
        </Badge>
      )}
      {notice.revision > 1 ? (
        <Badge variant="updated">{t("updated")}</Badge>
      ) : (
        isNew(notice.publishedAt) && <Badge variant="new">{t("new")}</Badge>
      )}
      <Badge>{t(`categories.${notice.category}`)}</Badge>
      {notice.language !== locale && <Badge>{t(`writtenIn.${notice.language}`)}</Badge>}
    </>
  );
}

/** Notices with the newest first. `headingLevel` keeps the page outline in order. */
export async function NoticeList({
  notices,
  headingLevel: Heading = "h2",
}: {
  notices: NoticeSummary[];
  headingLevel?: "h2" | "h3";
}) {
  const t = await getTranslations("Notices");
  const format = await getFormatter();
  return (
    <ul className="border-t border-border">
      {notices.map((notice) => (
        <li key={notice.slug} className="border-b border-border py-5">
          <div className="flex flex-wrap items-center gap-2">
            <NoticeBadges notice={notice} />
          </div>
          <Heading className="mt-2 font-display text-xl leading-snug lg:text-2xl">
            <Link
              href={`/notices/${notice.slug}`}
              lang={notice.language}
              className="text-heading underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-[var(--duration-press)] hover:decoration-accent"
            >
              {notice.title}
            </Link>
          </Heading>
          <p className="mt-1 flex flex-wrap gap-x-5 text-sm text-muted-foreground">
            <span>
              {t("publishedOn", {
                date: format.dateTime(new Date(notice.publishedAt), { dateStyle: "long" }),
              })}
            </span>
            {notice.deadline && (
              <span>
                {t("deadlineOn", {
                  date: format.dateTime(dayToDate(notice.deadline), { dateStyle: "long" }),
                })}
              </span>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
