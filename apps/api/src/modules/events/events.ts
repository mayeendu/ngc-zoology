import {
  EventInput,
  type EventDetail,
  type EventQuery,
  type EventStatusChange,
  type EventSummary,
  type EventUpdate,
  type ManagedContentQuery,
  type ManagedEvent,
  type PageMeta,
} from "@ngc/contracts";
import { type Db, type Filter, ObjectId, type WithId } from "mongodb";
import { z } from "zod";
import { notFound } from "../../lib/errors";
import { recordAudit } from "../audit/audit";
import {
  checkTransition,
  type ContentDoc,
  CursorId,
  decodeCursor,
  findContent,
  listManaged,
  makeSlug,
  paginate,
  saveContent,
  today,
} from "../content/content";

interface EventDoc extends EventInput, ContentDoc {
  slug: string;
  ownerId: string;
  createdAt: Date;
  /** Changes when something visitors read changes. */
  revisedAt: Date;
  revision: number;
  publishedAt: Date | null;
  /** The start as text, so events sort by day and then by time. */
  startKey: string;
}

const events = (db: Db) => db.collection<EventDoc>("events");

const startKeyOf = (e: EventInput) => `${e.startsOn}T${e.startTime ?? "00:00"}`;

function toSummary(e: EventDoc): EventSummary {
  return {
    slug: e.slug,
    language: e.language,
    title: e.title,
    kind: e.kind,
    place: e.place,
    startsOn: e.startsOn,
    startTime: e.startTime,
    endsOn: e.endsOn,
    endTime: e.endTime,
    cancelled: e.cancelled,
  };
}

function toManaged(e: WithId<EventDoc>): ManagedEvent {
  return {
    ...toSummary(e),
    id: e._id.toHexString(),
    body: e.body,
    status: e.status,
    ownerId: e.ownerId,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
    revisedAt: e.revisedAt.toISOString(),
    revision: e.revision,
  };
}

const Cursor = z.object({ start: z.string(), id: CursorId });

/** Published events: the next one first, or the latest first for past events. */
export async function listEvents(
  db: Db,
  query: EventQuery,
): Promise<{ data: EventSummary[]; meta: PageMeta }> {
  const upcoming = query.view === "upcoming";
  const order = upcoming ? 1 : -1;
  const and: Filter<EventDoc>[] = [
    { status: "published", endsOn: upcoming ? { $gte: today() } : { $lt: today() } },
  ];
  if (query.cursor) {
    const { start, id } = decodeCursor(Cursor, query.cursor);
    const _id = new ObjectId(id);
    and.push(
      upcoming
        ? { $or: [{ startKey: { $gt: start } }, { startKey: start, _id: { $gt: _id } }] }
        : { $or: [{ startKey: { $lt: start } }, { startKey: start, _id: { $lt: _id } }] },
    );
  }
  const rows = await events(db)
    .find({ $and: and })
    .sort({ startKey: order, _id: order })
    .limit(query.limit + 1)
    .toArray();
  const { page, meta } = paginate(rows, query.limit, (e) => ({
    start: e.startKey,
    id: e._id.toHexString(),
  }));
  return { data: page.map(toSummary), meta };
}

export async function getEvent(db: Db, slug: string): Promise<EventDetail> {
  const e = await events(db).findOne({ slug, status: "published" });
  if (!e) throw notFound("Event");
  return {
    ...toSummary(e),
    body: e.body,
    past: e.endsOn < today(),
    revisedAt: e.revisedAt.toISOString(),
    revision: e.revision,
  };
}

export async function listManagedEvents(
  db: Db,
  query: ManagedContentQuery,
): Promise<{ data: ManagedEvent[]; meta: PageMeta }> {
  const { page, meta } = await listManaged(events(db), query);
  return { data: page.map(toManaged), meta };
}

export async function getManagedEvent(db: Db, id: string): Promise<ManagedEvent> {
  return toManaged(await findContent(events(db), id, "Event"));
}

const audit = (db: Db, actorId: string, action: string, id: ObjectId) =>
  recordAudit(db, {
    actorId,
    action: `event.${action}`,
    targetType: "event",
    targetId: id.toHexString(),
  });

export async function createEvent(
  db: Db,
  actorId: string,
  input: EventInput,
): Promise<ManagedEvent> {
  const now = new Date();
  const doc: WithId<EventDoc> = {
    _id: new ObjectId(),
    ...input,
    slug: makeSlug(input.title, "event"),
    status: "draft",
    ownerId: actorId,
    createdAt: now,
    updatedAt: now,
    revisedAt: now,
    revision: 1,
    publishedAt: null,
    startKey: startKeyOf(input),
  };
  await events(db).insertOne(doc);
  await audit(db, actorId, "created", doc._id);
  return toManaged(doc);
}

export async function updateEvent(
  db: Db,
  actorId: string,
  id: string,
  { event, updatedAt }: EventUpdate,
): Promise<ManagedEvent> {
  const doc = await findContent(events(db), id, "Event");
  const changes: Partial<EventDoc> = { ...event, startKey: startKeyOf(event) };
  // The address may follow the title until visitors have seen it.
  if (!doc.publishedAt && event.title !== doc.title) changes.slug = makeSlug(event.title, "event");

  const keys = Object.keys(EventInput.shape) as (keyof EventInput)[];
  if (keys.some((key) => event[key] !== doc[key])) {
    changes.revisedAt = new Date();
    // Calendars replace an older copy of the event when this number grows.
    if (doc.publishedAt) changes.revision = doc.revision + 1;
  }
  const saved = await saveContent(events(db), doc, updatedAt, changes);
  await audit(db, actorId, "updated", doc._id);
  return toManaged(saved);
}

export async function changeEventStatus(
  db: Db,
  actorId: string,
  id: string,
  { to, updatedAt }: EventStatusChange,
): Promise<ManagedEvent> {
  const doc = await findContent(events(db), id, "Event");
  checkTransition(doc.status, to);
  const changes: Partial<EventDoc> = { status: to };
  if (to === "published" && !doc.publishedAt) {
    changes.publishedAt = new Date();
    changes.revisedAt = changes.publishedAt;
  }
  const saved = await saveContent(events(db), doc, updatedAt, changes);
  await audit(db, actorId, to === "draft" ? "returned_to_draft" : to, doc._id);
  return toManaged(saved);
}
