import type { EventSummary } from "@ngc/contracts";
import type { useFormatter } from "next-intl";
import { dayToDate } from "./content";

type Format = ReturnType<typeof useFormatter>;
type When = Pick<EventSummary, "startsOn" | "startTime" | "endsOn" | "endTime">;

/** The day, or the first and last day. */
export function eventDays(format: Format, { startsOn, endsOn }: When): string {
  return startsOn === endsOn
    ? format.dateTime(dayToDate(startsOn), { dateStyle: "full" })
    : format.dateTimeRange(dayToDate(startsOn), dayToDate(endsOn), { dateStyle: "long" });
}

/** The time, the start and end time, or null when no time is set. */
export function eventTimes(format: Format, event: When): string | null {
  const { startsOn, startTime, endsOn, endTime } = event;
  if (!startTime) return null;
  const show = (day: string, time: string) =>
    format.dateTime(dayToDate(day, time), { timeStyle: "short" });
  const start = show(startsOn, startTime);
  return endTime ? `${start} – ${show(endsOn, endTime)}` : start;
}

/** Puts events of the same month together and keeps their order. */
export function groupByMonth<T extends { startsOn: string }>(events: T[]) {
  const groups: { month: string; events: T[] }[] = [];
  for (const event of events) {
    const month = event.startsOn.slice(0, 7);
    const last = groups.at(-1);
    if (last?.month === month) last.events.push(event);
    else groups.push({ month, events: [event] });
  }
  return groups;
}
