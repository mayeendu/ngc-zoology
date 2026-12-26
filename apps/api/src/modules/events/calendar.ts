import type { EventDetail } from "@ngc/contracts";
import { escapeText, toLines } from "../content/text-file";

const compact = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
/** A moment in Bangladesh, written in UTC. */
const moment = (day: string, time: string) => compact(new Date(`${day}T${time}:00+06:00`));

function dayAfter(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function times({ startsOn, startTime, endsOn, endTime }: EventDetail): string[] {
  if (!startTime) {
    // For whole days, the end is the first day after the event.
    return [
      `DTSTART;VALUE=DATE:${startsOn.replaceAll("-", "")}`,
      `DTEND;VALUE=DATE:${dayAfter(endsOn).replaceAll("-", "")}`,
    ];
  }
  const start = `DTSTART:${moment(startsOn, startTime)}`;
  if (endTime) return [start, `DTEND:${moment(endsOn, endTime)}`];
  return endsOn === startsOn ? [start] : [start, `DTEND:${moment(dayAfter(endsOn), "00:00")}`];
}

/** One event as an iCalendar file (RFC 5545), which phones and computers can open. */
export function toCalendar(event: EventDetail, webOrigin: string): string {
  const url = `${webOrigin}/${event.language}/events/${event.slug}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NGC Zoology//Events//EN",
    "BEGIN:VEVENT",
    `UID:${event.slug}@${new URL(webOrigin).hostname}`,
    `DTSTAMP:${compact(new Date(event.revisedAt))}`,
    `SEQUENCE:${event.revision - 1}`,
    ...times(event),
    `SUMMARY:${escapeText(event.title)}`,
    `LOCATION:${escapeText(event.place)}`,
    `DESCRIPTION:${escapeText(`${event.body}\n\n${url}`)}`,
    `URL:${url}`,
    `STATUS:${event.cancelled ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return toLines(lines);
}
