import type { EventSummary } from "@ngc/contracts";
import { Badge } from "@ngc/ui";
import { CircleX, MapPin } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { dayToDate } from "@/lib/content";
import { eventDays, eventTimes } from "@/lib/events";

export async function EventBadges({ event }: { event: EventSummary }) {
  const t = await getTranslations("Events");
  const locale = await getLocale();
  return (
    <>
      {event.cancelled && (
        <Badge variant="urgent">
          <CircleX aria-hidden className="size-3.5" />
          {t("cancelled")}
        </Badge>
      )}
      <Badge>{t(`kinds.${event.kind}`)}</Badge>
      {event.language !== locale && <Badge>{t(`writtenIn.${event.language}`)}</Badge>}
    </>
  );
}

/** Events with their day as a large number, like a wall calendar. */
export async function EventList({
  events,
  headingLevel: Heading = "h3",
}: {
  events: EventSummary[];
  headingLevel?: "h2" | "h3";
}) {
  const format = await getFormatter();
  return (
    <ul className="border-t border-border">
      {events.map((event) => {
        const start = dayToDate(event.startsOn);
        const times = eventTimes(format, event);
        return (
          <li
            key={event.slug}
            className="grid grid-cols-[4rem_1fr] gap-4 border-b border-border py-5 md:grid-cols-[6rem_1fr] md:gap-6"
          >
            {/* The full date is written out beside it. */}
            <p aria-hidden className="text-center leading-none">
              <span className="block font-display text-4xl text-heading md:text-5xl">
                {format.dateTime(start, { day: "numeric" })}
              </span>
              <span className="mt-2 block text-sm text-muted-foreground">
                {format.dateTime(start, { month: "short" })}
              </span>
            </p>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <EventBadges event={event} />
              </div>
              <Heading className="mt-2 break-words font-display text-xl leading-snug lg:text-2xl">
                <Link
                  href={`/events/${event.slug}`}
                  lang={event.language}
                  className="text-heading underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-[var(--duration-press)] hover:decoration-accent"
                >
                  {event.title}
                </Link>
              </Heading>
              <p className="mt-1 flex flex-wrap gap-x-5 text-sm text-muted-foreground">
                <span>{eventDays(format, event)}</span>
                {times && <span>{times}</span>}
              </p>
              <p className="mt-1 flex gap-1.5 text-sm text-muted-foreground">
                <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span lang={event.language} className="min-w-0 break-words">
                  {event.place}
                </span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
