import { randomInt } from "node:crypto";
import {
  ENQUIRY_RETENTION_DAYS,
  type Assignee,
  type EnquiryInput,
  type EnquiryQuery,
  type EnquiryStatus,
  type EnquiryUpdate,
  type ManagedEnquiry,
  ManagedOffice,
  type OfficeDetails,
  type OfficeUpdate,
} from "@ngc/contracts";
import { type Db, type Filter, MongoServerError, ObjectId, type WithId } from "mongodb";
import { z } from "zod";
import { AppError } from "../../lib/errors";
import { escapeRegex } from "../../lib/regex";
import { recordAudit } from "../audit/audit";
import { CursorId, decodeCursor, findContent, paginate, saveContent } from "../content/content";

const isDuplicate = (error: unknown) => error instanceof MongoServerError && error.code === 11000;

type OfficeDoc = OfficeDetails & { _id: "office"; updatedAt: Date };
const settings = (db: Db) => db.collection<OfficeDoc>("settings");

const noOffice: ManagedOffice = {
  address: { bn: "", en: "" },
  directions: { bn: "", en: "" },
  hours: { bn: "", en: "" },
  email: null,
  phone: null,
  mapUrl: null,
  updatedAt: null,
};

export async function getOffice(db: Db): Promise<ManagedOffice> {
  const doc = await settings(db).findOne({ _id: "office" });
  return doc ? ManagedOffice.parse({ ...doc, updatedAt: doc.updatedAt.toISOString() }) : noOffice;
}

export async function saveOffice(
  db: Db,
  actorId: string,
  { office, updatedAt }: OfficeUpdate,
): Promise<ManagedOffice> {
  const conflict = () =>
    new AppError("CONFLICT", "Someone else changed this. Reload it and try again.");
  if (updatedAt === null) {
    try {
      await settings(db).insertOne({ _id: "office", ...office, updatedAt: new Date() });
    } catch (error) {
      throw isDuplicate(error) ? conflict() : error;
    }
  } else {
    const opened = new Date(updatedAt);
    const { matchedCount } = await settings(db).updateOne(
      { _id: "office", updatedAt: opened },
      { $set: { ...office, updatedAt: new Date(Math.max(Date.now(), opened.getTime() + 1)) } },
    );
    if (matchedCount === 0) throw conflict();
  }
  await recordAudit(db, {
    actorId,
    action: "office.updated",
    targetType: "settings",
    targetId: "office",
  });
  return getOffice(db);
}

type EnquiryDoc = EnquiryInput & {
  reference: string;
  status: EnquiryStatus;
  assigneeId: string | null;
  response: string;
  createdAt: Date;
  updatedAt: Date;
  /** MongoDB deletes the enquiry at this time. */
  deleteAt: Date | null;
};
const enquiries = (db: Db) => db.collection<EnquiryDoc>("enquiries");

const toManaged = ({ _id, ...doc }: WithId<EnquiryDoc>): ManagedEnquiry => ({
  ...doc,
  id: _id.toHexString(),
  createdAt: doc.createdAt.toISOString(),
  updatedAt: doc.updatedAt.toISOString(),
  deleteAt: doc.deleteAt?.toISOString() ?? null,
});

/** Easy to read out on the phone: no 0 and O, 1 and I, or other letters that look alike. */
const letters = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
const makeReference = () =>
  `NGC-${Array.from({ length: 7 }, () => letters[randomInt(letters.length)]).join("")}`;

export async function createEnquiry(db: Db, input: EnquiryInput): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    const reference = makeReference();
    const now = new Date();
    try {
      await enquiries(db).insertOne({
        ...input,
        reference,
        status: "open",
        assigneeId: null,
        response: "",
        createdAt: now,
        updatedAt: now,
        deleteAt: null,
      });
      return reference;
    } catch (error) {
      if (!isDuplicate(error) || attempt === 5) throw error;
    }
  }
}

const EnquiryCursor = z.object({ id: CursorId });

/** Newest first. A search looks in both open and closed enquiries. */
export async function listEnquiries(db: Db, { status, q, cursor, limit }: EnquiryQuery) {
  const match = q && { $regex: escapeRegex(q), $options: "i" };
  const filter: Filter<EnquiryDoc> = {
    ...(match
      ? { $or: [{ reference: match }, { name: match }, { email: match }, { subject: match }] }
      : { status }),
    ...(cursor ? { _id: { $lt: new ObjectId(decodeCursor(EnquiryCursor, cursor).id) } } : {}),
  };
  const rows = await enquiries(db)
    .find(filter)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .toArray();
  const { page, meta } = paginate(rows, limit, (row) => ({ id: row._id.toHexString() }));
  return { data: page.map(toManaged), meta };
}

const findEnquiry = (db: Db, id: string) => findContent(enquiries(db), id, "Enquiry");

export const getEnquiry = async (db: Db, id: string) => toManaged(await findEnquiry(db, id));

/** Active admins, who can be asked to answer. */
export async function listAssignees(db: Db): Promise<Assignee[]> {
  const admins = await db
    .collection<{ name: string }>("user")
    .find({ role: "admin", status: "active" })
    .sort({ name: 1 })
    .toArray();
  return admins.map(({ _id, name }) => ({ id: _id.toHexString(), name }));
}

export async function updateEnquiry(
  db: Db,
  actorId: string,
  id: string,
  { updatedAt, ...changes }: EnquiryUpdate,
): Promise<ManagedEnquiry> {
  const doc = await findEnquiry(db, id);
  const { assigneeId, status } = changes;
  if (assigneeId && assigneeId !== doc.assigneeId) {
    const admins = await listAssignees(db);
    if (!admins.some((admin) => admin.id === assigneeId)) {
      throw new AppError("VALIDATION_FAILED", "Some fields are missing or invalid", [
        { path: "assigneeId", message: "Choose an active admin" },
      ]);
    }
  }
  const isMoved = status !== doc.status;
  const day = 24 * 60 * 60 * 1000;
  const saved = await saveContent(enquiries(db), doc, updatedAt, {
    ...changes,
    ...(isMoved && {
      deleteAt: status === "closed" ? new Date(Date.now() + ENQUIRY_RETENTION_DAYS * day) : null,
    }),
  });
  await recordAudit(db, {
    actorId,
    action: `enquiry.${!isMoved ? "updated" : status === "closed" ? "closed" : "reopened"}`,
    targetType: "enquiry",
    targetId: id,
  });
  return toManaged(saved);
}
