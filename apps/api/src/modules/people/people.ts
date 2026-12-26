import type {
  ContentMeta,
  ManagedContentQuery,
  PageMeta,
  PersonStatusChange,
  StaffInput,
  TeacherInput,
} from "@ngc/contracts";
import { type Db, type Filter, MongoServerError, ObjectId, type WithId } from "mongodb";
import { AppError } from "../../lib/errors";
import { recordAudit } from "../audit/audit";
import {
  checkTransition,
  type ContentDoc,
  findContent,
  listManaged,
  saveContent,
} from "../content/content";

type PersonInput = TeacherInput | StaffInput;

type PersonDoc<Input> = Input &
  ContentDoc & {
    slug: string;
    ownerId: string;
    createdAt: Date;
    revisedAt: Date;
    revision: number;
    publishedAt: Date | null;
    /** The chosen position, or a high number to come after everyone who has one. */
    sortPosition: number;
    /** Seniority. Staff all have the same. */
    rank: number;
  };

type Managed<Input> = Input & Omit<ContentMeta, "language"> & { slug: string; updatedAt: string };

const LIST_LIMIT = 300;

const needsApproval = () =>
  new AppError("VALIDATION_FAILED", "This person has not approved the profile yet", [
    { path: "approved", message: "Needed before publishing" },
  ]);

/** A short address from the English name, because people put it in email signatures. */
function slugOf(name: string, fallback: string): string {
  const words = name
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\u0300-\u036f.']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
  return words || fallback;
}

const isTakenSlug = (error: unknown) => error instanceof MongoServerError && error.code === 11000;

/** Tries `name`, `name-2`, `name-3`… The unique index decides, so two admins cannot clash. */
async function withFreeSlug<T>(base: string, save: (slug: string) => Promise<T>): Promise<T> {
  for (let n = 1; ; n++) {
    try {
      return await save(n === 1 ? base : `${base}-${n}`);
    } catch (error) {
      if (!isTakenSlug(error) || n >= 50) throw error;
    }
  }
}

/** Storage for one directory: teachers or staff. */
export function createDirectory<Input extends PersonInput>({
  collection,
  type,
  rankOf,
}: {
  collection: "teachers" | "staff";
  type: "teacher" | "staff";
  rankOf: (input: Input) => number;
}) {
  type Doc = PersonDoc<Input>;
  const people = (db: Db) => db.collection<Doc>(collection);

  function toManaged({ _id, sortPosition: _p, rank: _r, publishedAt: _d, ...doc }: WithId<Doc>) {
    return {
      ...doc,
      id: _id.toHexString(),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      revisedAt: doc.revisedAt.toISOString(),
    } as unknown as Managed<Input>;
  }

  const orderOf = (input: Input) => ({
    sortPosition: input.position ?? 1000,
    rank: rankOf(input),
  });

  const audit = (db: Db, actorId: string, action: string, id: ObjectId) =>
    recordAudit(db, {
      actorId,
      action: `${type}.${action}`,
      targetType: type,
      targetId: id.toHexString(),
    });

  return {
    /** Everyone on the website, in directory order. The route chooses what visitors may see. */
    async list(db: Db, filter: object = {}) {
      return people(db)
        .find({ ...filter, status: "published" } as Filter<Doc>)
        .sort({ sortPosition: 1, rank: 1, "name.en": 1, _id: 1 })
        .limit(LIST_LIMIT)
        .toArray();
    },

    async find(db: Db, slug: string) {
      return people(db).findOne({ slug, status: "published" } as Filter<Doc>);
    },

    async listManaged(
      db: Db,
      query: ManagedContentQuery,
    ): Promise<{ data: Managed<Input>[]; meta: PageMeta }> {
      const { page, meta } = await listManaged(people(db), query);
      return { data: page.map(toManaged), meta };
    },

    async getManaged(db: Db, id: string): Promise<Managed<Input>> {
      return toManaged(await findContent(people(db), id, "Person"));
    },

    async create(db: Db, actorId: string, input: Input): Promise<Managed<Input>> {
      const now = new Date();
      const doc = {
        _id: new ObjectId(),
        ...input,
        ...orderOf(input),
        status: "draft",
        ownerId: actorId,
        createdAt: now,
        updatedAt: now,
        revisedAt: now,
        revision: 1,
        publishedAt: null,
      };
      const saved = await withFreeSlug(slugOf(input.name.en, type), async (slug) => {
        const withSlug = { ...doc, slug } as unknown as WithId<Doc>;
        await people(db).insertOne(
          withSlug as Parameters<ReturnType<typeof people>["insertOne"]>[0],
        );
        return withSlug;
      });
      await audit(db, actorId, "created", saved._id);
      return toManaged(saved);
    },

    async update(
      db: Db,
      actorId: string,
      id: string,
      { person, updatedAt }: { person: Input; updatedAt: string },
    ): Promise<Managed<Input>> {
      const doc = await findContent(people(db), id, "Person");
      if (doc.status === "published" && !person.approved) throw needsApproval();
      const changes = {
        ...person,
        ...orderOf(person),
        revisedAt: new Date(),
        revision: doc.revision + 1,
      } as unknown as Partial<Doc>;
      const save = (slug: string) =>
        saveContent(people(db), doc, updatedAt, { ...changes, slug } as Partial<Doc>);
      // The address may follow the name until visitors have seen it.
      const renamed = !doc.publishedAt && person.name.en !== doc.name.en;
      const saved = renamed
        ? await withFreeSlug(slugOf(person.name.en, type), save)
        : await save(doc.slug);
      await audit(db, actorId, "updated", doc._id);
      return toManaged(saved);
    },

    async changeStatus(
      db: Db,
      actorId: string,
      id: string,
      { to, updatedAt }: PersonStatusChange,
    ): Promise<Managed<Input>> {
      const doc = await findContent(people(db), id, "Person");
      checkTransition(doc.status, to);
      if (to === "published" && !doc.approved) throw needsApproval();
      const changes = {
        status: to,
        ...(to === "published" && !doc.publishedAt ? { publishedAt: new Date() } : {}),
      } as unknown as Partial<Doc>;
      const saved = await saveContent(people(db), doc, updatedAt, changes);
      await audit(db, actorId, to === "draft" ? "returned_to_draft" : to, doc._id);
      return toManaged(saved);
    },
  };
}

export type Directory<Input extends PersonInput> = ReturnType<typeof createDirectory<Input>>;
