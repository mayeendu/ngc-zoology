import { z } from "zod";
import { ContentMeta, ContentStatusChange, contentText } from "./content";
import { Locale } from "./enums";
import { CursorQuery } from "./pagination";

export const EventKind = z.enum(["seminar", "field_visit", "exhibition", "other"]);
export type EventKind = z.infer<typeof EventKind>;

const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

const eventFields = z.object({
  language: Locale,
  title: contentText(200),
  body: contentText(20_000),
  kind: EventKind,
  place: contentText(200),
  startsOn: z.iso.date(),
  /** Null when the event has no set time, such as a field visit of several days. */
  startTime: Time.nullable(),
  /** The same as `startsOn` for a one-day event. */
  endsOn: z.iso.date(),
  endTime: Time.nullable(),
  cancelled: z.boolean(),
});

/** What an admin writes. Dates and times are in Bangladesh. */
export const EventInput = eventFields
  .refine((e) => e.endsOn >= e.startsOn, {
    path: ["endsOn"],
    message: "The event ends before it starts",
  })
  .refine((e) => !e.endTime || e.startTime, {
    path: ["startTime"],
    message: "An end time needs a start time",
  })
  .refine((e) => !e.endTime || !e.startTime || e.endsOn !== e.startsOn || e.endTime > e.startTime, {
    path: ["endTime"],
    message: "The event ends before it starts",
  });
export type EventInput = z.infer<typeof EventInput>;

export const EventUpdate = z.object({ event: EventInput, updatedAt: z.iso.datetime() });
export type EventUpdate = z.infer<typeof EventUpdate>;

/** Events move to "past" by date, so they are never archived by hand. */
export const EventStatusChange = ContentStatusChange.extend({
  to: ContentStatusChange.shape.to.exclude(["archived"]),
});
export type EventStatusChange = z.infer<typeof EventStatusChange>;

export const EventSummary = z.object({
  slug: z.string(),
  language: Locale,
  title: z.string(),
  kind: EventKind,
  place: z.string(),
  startsOn: z.string(),
  startTime: z.string().nullable(),
  endsOn: z.string(),
  endTime: z.string().nullable(),
  cancelled: z.boolean(),
});
export type EventSummary = z.infer<typeof EventSummary>;

export const EventDetail = EventSummary.extend({
  body: z.string(),
  past: z.boolean(),
  revisedAt: z.iso.datetime(),
  revision: z.number().int(),
});
export type EventDetail = z.infer<typeof EventDetail>;

/** An event as admins see it. */
export const ManagedEvent = ContentMeta.extend({
  ...eventFields.shape,
  slug: z.string(),
  updatedAt: z.iso.datetime(),
});
export type ManagedEvent = z.infer<typeof ManagedEvent>;

export const EventQuery = CursorQuery.extend({
  view: z.enum(["upcoming", "past"]).default("upcoming"),
});
export type EventQuery = z.infer<typeof EventQuery>;
