import { EventDetail } from "@ngc/contracts";
import { Alert, buttonVariants } from "@ngc/ui";
import { CalendarPlus } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EventBadges } from "@/components/events/event-list";
import { ShareButton } from "@/components/share-button";
import { loadPublic } from "@/lib/api";
import { jsonLd } from "@/lib/content";
import { eventDays, eventTimes } from "@/lib/events";

type Props = { params: Promise<{ locale: string; slug: string }> };

// The page and its metadata need the same event: one request serves both.
const getEvent = cache((slug: string) =>
  loadPublic(`/events/${encodeURIComponent(slug)}`, EventDetail),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const result = await getEvent(slug);
  if (!result.ok) return { robots: { index: false } };
  const { title, body } = result.data;
  return {
    title,
    description: body.replace(/\s+/g, " ").slice(0, 160),
    alternates: {
      canonical: `/${locale}/events/${slug}`,
      languages: { bn: `/bn/events/${slug}`, en: `/en/events/${slug}` },
    },
  };
}

function structuredData(event: EventDetail, organizer: string): string {
  const at = (day: string, time: string | null) => (time ? `${day}T${time}:00+06:00` : day);
  return jsonLd({
    "@type": "Event",
    name: event.title,
    description: event.body,
    startDate: at(event.startsOn, event.startTime),
    endDate: at(event.endsOn, event.endTime),
    eventStatus: `https://schema.org/${event.cancelled ? "EventCancelled" : "EventScheduled"}`,
    location: { "@type": "Place", name: event.place, address: event.place },
    organizer: { "@type": "EducationalOrganization", name: organizer },
  });
}

export default async function EventPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Events");
  const home = await getTranslations("Home");
  const format = await getFormatter();
  const result = await getEvent(slug);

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

  const event = result.data;
  const facts = [
    { label: t("date"), value: eventDays(format, event) },
    { label: t("time"), value: eventTimes(format, event) },
    { label: t("place"), value: event.place, lang: event.language },
    {
      label: t("revised"),
      value:
        event.revision > 1 && format.dateTime(new Date(event.revisedAt), { dateStyle: "long" }),
    },
  ];

  return (
    <article className="mx-auto max-w-[46rem] px-4 py-12 md:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(event, home("metaTitle")) }}
      />
      <Breadcrumbs parents={[{ label: t("title"), href: "/events" }]} current={t("event")} />
      <div className="mt-2 flex flex-wrap gap-2">
        <EventBadges event={event} />
      </div>
      <h1 lang={event.language} className="mt-3 break-words">
        {event.title}
      </h1>
      {event.cancelled ? (
        <Alert tone="danger" className="mt-6">
          {t("cancelledNote")}
        </Alert>
      ) : (
        event.past && <Alert className="mt-6">{t("pastNote")}</Alert>
      )}

      <dl className="mt-6 grid gap-x-6 gap-y-2 border-y border-border py-5 sm:grid-cols-[auto_1fr]">
        {facts.map(
          ({ label, value, lang }) =>
            value && (
              <div key={label} className="sm:contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd lang={lang} className="break-words">
                  {value}
                </dd>
              </div>
            ),
        )}
      </dl>

      <div lang={event.language} className="mt-8 whitespace-pre-line break-words text-lg">
        {event.body}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        {!event.cancelled && !event.past && (
          <a
            href={`/api/v1/events/${event.slug}/calendar.ics`}
            className={buttonVariants({ className: "no-underline" })}
          >
            <CalendarPlus aria-hidden />
            {t("addToCalendar")}
          </a>
        )}
        <ShareButton title={event.title} />
      </div>
    </article>
  );
}
