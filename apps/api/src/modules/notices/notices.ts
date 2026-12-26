import {
  type ContentStatusChange,
  type ManagedContentQuery,
  type ManagedNotice,
  type NoticeDetail,
  type NoticeInput,
  type NoticeQuery,
  type NoticeSummary,
  type NoticeUpdate,
  type PageMeta,
} from "@ngc/contracts";
import { type Db, type Filter, ObjectId, type WithId } from "mongodb";
import { z } from "zod";
import { AppError, notFound } from "../../lib/errors";
import { escapeRegex } from "../../lib/regex";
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

type PublicText = Pick<NoticeInput, "title" | "body" | "issuedBy" | "effectiveOn" | "deadline">;

interface NoticeDoc extends NoticeInput, ContentDoc {
  slug: string;
  /** Only public notices exist for now. Cohort notices come with the portal. */
  visibility: "public";
  ownerId: string;
  createdAt: Date;
  /** Changes when the text or dates visitors read change. */
  revisedAt: Date;
  revision: number;
  publishedAt: Date | null;
  /** What visitors last read, to record a correction if it is published again with changes. */
  lastPublished: PublicText | null;
  corrections: { at: Date; note: string | null; previous: PublicText }[];
  searchText: string;
}

const notices = (db: Db) => db.collection<NoticeDoc>("notices");

const publicText = (n: PublicText): PublicText => ({
  title: n.title,
  body: n.body,
  issuedBy: n.issuedBy,
  effectiveOn: n.effectiveOn,
  deadline: n.deadline,
});

const sameText = (a: PublicText, b: PublicText) =>
  JSON.stringify(publicText(a)) === JSON.stringify(publicText(b));

const searchTextOf = (n: NoticeInput) => `${n.title}\n${n.issuedBy}\n${n.body}`.toLowerCase();

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (day: string) => new Date(`${day}T00:00:00+06:00`);

function toSummary(n: NoticeDoc): NoticeSummary {
  return {
    slug: n.slug,
    language: n.language,
    title: n.title,
    category: n.category,
    issuedBy: n.issuedBy,
    effectiveOn: n.effectiveOn,
    deadline: n.deadline,
    urgent: n.urgent,
    pinned: n.pinned,
    publishedAt: (n.publishedAt ?? n.createdAt).toISOString(),
    revisedAt: n.revisedAt.toISOString(),
    revision: n.revision,
  };
}

function toManaged(n: WithId<NoticeDoc>): ManagedNotice {
  return {
    ...toSummary(n),
    id: n._id.toHexString(),
    body: n.body,
    status: n.status,
    ownerId: n.ownerId,
    createdAt: n.createdAt.toISOString(),
    updatedAt: n.updatedAt.toISOString(),
    publishedAt: n.publishedAt?.toISOString() ?? null,
  };
}

const Cursor = z.object({
  pinned: z.boolean(),
  at: z.iso.datetime(),
  id: CursorId,
});

/** Published notices. Visibility comes first, then search, filters, order and pages. */
export async function listNotices(
  db: Db,
  query: NoticeQuery,
): Promise<{ data: NoticeSummary[]; meta: PageMeta }> {
  const and: Filter<NoticeDoc>[] = [
    { visibility: "public" },
    query.view === "archive"
      ? { $or: [{ status: "archived" }, { status: "published", deadline: { $lt: today() } }] }
      : { status: "published", $or: [{ deadline: null }, { deadline: { $gte: today() } }] },
  ];
  if (query.category) and.push({ category: query.category });
  if (query.q) and.push({ searchText: { $regex: escapeRegex(query.q.toLowerCase()) } });
  if (query.from) and.push({ publishedAt: { $gte: startOfDay(query.from) } });
  if (query.to) {
    and.push({ publishedAt: { $lt: new Date(startOfDay(query.to).getTime() + DAY) } });
  }

  // Pinned notices lead only the current list in its normal order.
  const pinnedFirst = query.view === "current" && query.sort === "newest";
  const order = query.sort === "newest" ? -1 : 1;
  if (query.cursor) {
    const cursor = decodeCursor(Cursor, query.cursor);
    const { pinned } = cursor;
    const at = new Date(cursor.at);
    const id = new ObjectId(cursor.id);
    const after: Filter<NoticeDoc> =
      order === -1
        ? { $or: [{ publishedAt: { $lt: at } }, { publishedAt: at, _id: { $lt: id } }] }
        : { $or: [{ publishedAt: { $gt: at } }, { publishedAt: at, _id: { $gt: id } }] };
    if (!pinnedFirst) and.push(after);
    else if (pinned) and.push({ $or: [{ pinned: false }, after] });
    else and.push({ pinned: false }, after);
  }

  const rows = await notices(db)
    .find({ $and: and })
    .sort({ ...(pinnedFirst ? { pinned: -1 } : {}), publishedAt: order, _id: order })
    .limit(query.limit + 1)
    .toArray();
  const { page, meta } = paginate(rows, query.limit, (n) => ({
    pinned: n.pinned,
    at: (n.publishedAt ?? n.createdAt).toISOString(),
    id: n._id.toHexString(),
  }));
  return { data: page.map(toSummary), meta };
}

export async function getNotice(db: Db, slug: string): Promise<NoticeDetail> {
  const n = await notices(db).findOne({
    slug,
    visibility: "public",
    status: { $in: ["published", "archived"] },
  });
  if (!n) throw notFound("Notice");
  return {
    ...toSummary(n),
    body: n.body,
    archived: n.status === "archived" || (n.deadline !== null && n.deadline < today()),
    corrections: n.corrections
      .map(({ at, note, previous }) => ({ at: at.toISOString(), note, previous }))
      .reverse(),
  };
}

export async function listManagedNotices(
  db: Db,
  query: ManagedContentQuery,
): Promise<{ data: ManagedNotice[]; meta: PageMeta }> {
  const { page, meta } = await listManaged(notices(db), query);
  return { data: page.map(toManaged), meta };
}

export async function getManagedNotice(db: Db, id: string): Promise<ManagedNotice> {
  return toManaged(await findContent(notices(db), id, "Notice"));
}

const audit = (db: Db, actorId: string, action: string, id: ObjectId) =>
  recordAudit(db, {
    actorId,
    action: `notice.${action}`,
    targetType: "notice",
    targetId: id.toHexString(),
  });

export async function createNotice(
  db: Db,
  actorId: string,
  input: NoticeInput,
): Promise<ManagedNotice> {
  const now = new Date();
  const doc: WithId<NoticeDoc> = {
    _id: new ObjectId(),
    ...input,
    slug: makeSlug(input.title, "notice"),
    visibility: "public",
    status: "draft",
    ownerId: actorId,
    createdAt: now,
    updatedAt: now,
    revisedAt: now,
    revision: 1,
    publishedAt: null,
    lastPublished: null,
    corrections: [],
    searchText: searchTextOf(input),
  };
  await notices(db).insertOne(doc);
  await audit(db, actorId, "created", doc._id);
  return toManaged(doc);
}

export async function updateNotice(
  db: Db,
  actorId: string,
  id: string,
  { notice, updatedAt, correctionNote }: NoticeUpdate,
): Promise<ManagedNotice> {
  const doc = await findContent(notices(db), id, "Notice");
  if (doc.status === "archived") {
    throw new AppError("CONFLICT", "Move this notice back to draft before editing it");
  }
  const now = new Date();
  const changes: Partial<NoticeDoc> = { ...notice, searchText: searchTextOf(notice) };

  // The address may follow the title until visitors have seen it.
  if (!doc.publishedAt && notice.title !== doc.title)
    changes.slug = makeSlug(notice.title, "notice");

  const corrected = doc.status === "published" && !sameText(doc, notice);
  if (corrected) {
    if (!correctionNote) {
      throw new AppError("VALIDATION_FAILED", "Some fields are missing or invalid", [
        { path: "correctionNote", message: "Say what changed in this published notice" },
      ]);
    }
    const correction = { at: now, note: correctionNote, previous: publicText(doc) };
    changes.corrections = [...doc.corrections, correction];
    changes.lastPublished = publicText(notice);
    changes.revision = doc.revision + 1;
  }
  if (corrected || doc.status !== "published") changes.revisedAt = now;

  const saved = await saveContent(notices(db), doc, updatedAt, changes);
  await audit(db, actorId, corrected ? "corrected" : "updated", doc._id);
  return toManaged(saved);
}

export async function changeNoticeStatus(
  db: Db,
  actorId: string,
  id: string,
  { to, updatedAt }: ContentStatusChange,
): Promise<ManagedNotice> {
  const doc = await findContent(notices(db), id, "Notice");
  checkTransition(doc.status, to);
  const changes: Partial<NoticeDoc> = { status: to };
  if (to === "published") {
    const now = new Date();
    changes.publishedAt = doc.publishedAt ?? now;
    changes.lastPublished = publicText(doc);
    if (!doc.lastPublished) {
      changes.revisedAt = now;
    } else if (!sameText(doc.lastPublished, doc)) {
      // Withdrawing a notice must not be a way to change it without a trace.
      const correction = { at: now, note: null, previous: doc.lastPublished };
      changes.corrections = [...doc.corrections, correction];
      changes.revisedAt = now;
      changes.revision = doc.revision + 1;
    }
  }
  const saved = await saveContent(notices(db), doc, updatedAt, changes);
  await audit(db, actorId, to === "draft" ? "returned_to_draft" : to, doc._id);
  return toManaged(saved);
}
