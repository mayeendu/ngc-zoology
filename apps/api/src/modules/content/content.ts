import { randomBytes } from "node:crypto";
import {
  canTransition,
  type ContentStatus,
  type ManagedContentQuery,
  type PageMeta,
} from "@ngc/contracts";
import {
  type Collection,
  type Db,
  type Filter,
  ObjectId,
  type Sort,
  type UpdateFilter,
  type WithId,
} from "mongodb";
import { z } from "zod";
import { AppError, notFound } from "../../lib/errors";

export interface SavedDoc {
  /** Changes with every save. Used to notice that someone else saved first. */
  updatedAt: Date;
}

/** What notices, events and other reviewed content have in common. */
export interface ContentDoc extends SavedDoc {
  status: ContentStatus;
}

export function needDb(db: Db | null): Db {
  if (!db) throw new AppError("UNAVAILABLE", "This content is not available right now");
  return db;
}

/** Readable when the title has Latin letters. The random end keeps every address unique. */
export function makeSlug(title: string, fallback: string): string {
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
  return `${words || fallback}-${randomBytes(4).toString("hex")}`;
}

/** Today in Bangladesh, as YYYY-MM-DD. */
export const today = () => new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** Always later than the previous value, even for two saves in the same millisecond. */
const nextTime = (previous: Date) => new Date(Math.max(Date.now(), previous.getTime() + 1));

export const CursorId = z.string().regex(/^[0-9a-f]{24}$/);

export function decodeCursor<T>(schema: z.ZodType<T>, value: string): T {
  try {
    return schema.parse(JSON.parse(Buffer.from(value, "base64url").toString("utf8")));
  } catch {
    throw new AppError("BAD_REQUEST", "This page link is not valid");
  }
}

/** Cuts the extra row that shows whether another page exists. */
export function paginate<T>(rows: T[], limit: number, cursorOf: (row: T) => object) {
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  const meta: PageMeta = {
    nextCursor:
      rows.length > limit && last
        ? Buffer.from(JSON.stringify(cursorOf(last))).toString("base64url")
        : null,
    limit,
  };
  return { page, meta };
}

const ManagedCursor = z.object({ at: z.iso.datetime(), id: CursorId });

/** Everything admins can edit, last saved first. */
export async function listManaged<T extends ContentDoc>(
  collection: Collection<T>,
  query: ManagedContentQuery,
) {
  const filter: Record<string, unknown> = query.status ? { status: query.status } : {};
  if (query.cursor) {
    const cursor = decodeCursor(ManagedCursor, query.cursor);
    const at = new Date(cursor.at);
    filter.$or = [
      { updatedAt: { $lt: at } },
      { updatedAt: at, _id: { $lt: new ObjectId(cursor.id) } },
    ];
  }
  const sort: Sort = { updatedAt: -1, _id: -1 };
  const rows = await collection
    .find(filter as Filter<T>)
    .sort(sort)
    .limit(query.limit + 1)
    .toArray();
  return paginate(rows, query.limit, (n) => ({
    at: n.updatedAt.toISOString(),
    id: String(n._id),
  }));
}

export async function findContent<T extends SavedDoc>(
  collection: Collection<T>,
  id: string,
  name: string,
): Promise<WithId<T>> {
  const doc = CursorId.safeParse(id).success
    ? await collection.findOne({ _id: new ObjectId(id) } as Filter<T>)
    : null;
  if (!doc) throw notFound(name);
  return doc;
}

/** Saves only if nobody else saved since this version was opened. */
export async function saveContent<T extends SavedDoc>(
  collection: Collection<T>,
  doc: WithId<T>,
  openedVersion: string,
  changes: Partial<T>,
): Promise<WithId<T>> {
  const saved =
    doc.updatedAt.getTime() === new Date(openedVersion).getTime()
      ? await collection.findOneAndUpdate(
          { _id: doc._id, updatedAt: doc.updatedAt } as Filter<T>,
          {
            $set: { ...changes, updatedAt: nextTime(doc.updatedAt) },
          } as unknown as UpdateFilter<T>,
          { returnDocument: "after" },
        )
      : null;
  if (!saved) {
    throw new AppError("CONFLICT", "Someone else changed this. Reload it and try again.");
  }
  return saved;
}

export function checkTransition(from: ContentStatus, to: ContentStatus): void {
  if (!canTransition(from, to)) {
    throw new AppError("CONFLICT", `Content cannot move from ${from} to ${to}`);
  }
}
