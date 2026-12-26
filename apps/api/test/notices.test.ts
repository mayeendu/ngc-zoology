import type { NoticeInput } from "@ngc/contracts";
import { ObjectId } from "mongodb";
import { pino } from "pino";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { ORIGIN, startContentApp, titles, type Saved } from "./content-app";

let app: Awaited<ReturnType<typeof startContentApp>>["app"];
let database: Awaited<ReturnType<typeof startContentApp>>["database"];
let notices: ReturnType<Awaited<ReturnType<typeof startContentApp>>["section"]>;

beforeAll(async () => {
  const server = await startContentApp("notices_test");
  ({ app, database } = server);
  notices = server.section("notices");
});

beforeEach(async () => {
  await database.db.collection("notices").deleteMany({});
  await database.db.collection("auditEvents").deleteMany({});
});

afterAll(() => database.close());

const input = (extra: Partial<NoticeInput> = {}): NoticeInput => ({
  language: "en",
  title: "Second year exam routine",
  body: "The exams start on Sunday.",
  category: "exam",
  issuedBy: "Head of the department",
  effectiveOn: null,
  deadline: null,
  urgent: false,
  pinned: false,
  ...extra,
});

const admin: typeof notices.admin = (...args) => notices.admin(...args);
const move: typeof notices.move = (...args) => notices.move(...args);
const visit: typeof notices.visit = (path) => notices.visit(path);

async function draft(extra: Partial<NoticeInput> = {}): Promise<Saved> {
  const res = await admin("post", "", input(extra));
  expect(res.status).toBe(201);
  return res.body.data;
}

const published = async (extra: Partial<NoticeInput> = {}) =>
  move(await draft(extra), "in_review", "published");

describe("permissions", () => {
  it("lets only active admins manage notices", async () => {
    expect((await request(app).get("/api/v1/admin/notices")).status).toBe(401);
    expect((await admin("get", "", undefined, "teacher")).status).toBe(403);
    expect((await admin("post", "", input(), "teacher")).status).toBe(403);
    expect((await admin("post", "", input(), "newadmin")).status).toBe(403);
    expect(await database.db.collection("notices").countDocuments()).toBe(0);
  });

  it("answers 503 without a database", async () => {
    const bare = createApp({
      logger: pino({ level: "silent" }),
      webOrigin: ORIGIN,
      auth: null,
      health: { version: "test", pingDatabase: null, pingStorage: null },
    });
    expect((await request(bare).get("/api/v1/notices")).status).toBe(503);
    expect((await request(bare).get("/api/v1/admin/notices")).status).toBe(503);
  });
});

describe("publishing", () => {
  it("hides a notice until it is published", async () => {
    const written = await draft();
    expect((await visit(`/${written.slug}`)).status).toBe(404);

    const review = await move(written, "in_review");
    expect((await visit()).body.data).toEqual([]);

    const live = await move(review, "published");
    const res = await visit(`/${live.slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ archived: false, corrections: [], revision: 1 });
    expect(res.body.data).not.toHaveProperty("ownerId");
    expect(res.headers["cache-control"]).toContain("s-maxage");
  });

  it("does not skip the review", async () => {
    const { id, updatedAt } = await draft();
    const res = await admin("post", `/${id}/status`, { to: "published", updatedAt });
    expect(res.status).toBe(409);
  });

  it("keeps an audit trail", async () => {
    await published();
    const events = await database.db.collection("auditEvents").find().sort({ _id: 1 }).toArray();
    expect(events.map((e) => e.action)).toEqual([
      "notice.created",
      "notice.in_review",
      "notice.published",
    ]);
  });

  it("rejects missing text and a deadline before the effective date", async () => {
    const empty = await admin("post", "", input({ title: "  " }));
    expect(empty.status).toBe(422);
    expect(empty.body.error.issues[0].path).toBe("title");

    const dates = input({ effectiveOn: "2026-05-02", deadline: "2026-05-01" });
    expect((await admin("post", "", dates)).body.error.issues[0].path).toBe("deadline");
  });
});

describe("corrections", () => {
  it("needs a note and keeps the original text", async () => {
    const { id, slug, updatedAt } = await published();
    const notice = input({ body: "The exams start on Monday." });
    const silent = await admin("put", `/${id}`, { notice, updatedAt });
    expect(silent.status).toBe(422);
    expect(silent.body.error.issues[0].path).toBe("correctionNote");

    const correction = { notice, updatedAt, correctionNote: "New start day" };
    expect((await admin("put", `/${id}`, correction)).body.data.revision).toBe(2);
    expect((await visit(`/${slug}`)).body.data).toMatchObject({
      body: "The exams start on Monday.",
      corrections: [{ note: "New start day", previous: { body: "The exams start on Sunday." } }],
    });
  });

  it("allows pinning without a note", async () => {
    const { id, updatedAt } = await published();
    const res = await admin("put", `/${id}`, { notice: input({ pinned: true }), updatedAt });
    expect(res.body.data).toMatchObject({ pinned: true, revision: 1 });
  });

  it("records changes made while a notice was withdrawn", async () => {
    const withdrawn = await move(await published(), "draft");
    expect((await visit(`/${withdrawn.slug}`)).status).toBe(404);

    const edited = await admin("put", `/${withdrawn.id}`, {
      notice: input({ title: "Changed title" }),
      updatedAt: withdrawn.updatedAt,
    });
    expect(edited.body.data.slug).toBe(withdrawn.slug);

    await move(edited.body.data, "in_review", "published");
    expect((await visit(`/${withdrawn.slug}`)).body.data).toMatchObject({
      revision: 2,
      corrections: [{ note: null, previous: { title: "Second year exam routine" } }],
    });
  });

  it("stops two admins from overwriting each other", async () => {
    const { id, updatedAt } = await draft();
    const change = (title: string) =>
      admin("put", `/${id}`, { notice: input({ title }), updatedAt });
    const results = await Promise.all([change("First"), change("Second")]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
  });
});

describe("the public list", () => {
  it("moves expired and archived notices to the archive", async () => {
    await published({ title: "Open", deadline: "2999-01-01" });
    await published({ title: "Expired", deadline: "2020-01-01" });
    await move(await published({ title: "Archived" }), "archived");
    expect(titles(await visit())).toEqual(["Open"]);
    expect(titles(await visit("?view=archive"))).toEqual(["Archived", "Expired"]);
  });

  it("searches Bangla and English, and treats symbols as text", async () => {
    await published({ title: "ভর্তি পরীক্ষার নোটিশ", language: "bn", category: "admission" });
    await published({ title: "Field trip (3rd year)", category: "event" });
    const search = async (q: string) => titles(await visit(`?q=${encodeURIComponent(q)}`));
    expect(await search("পরীক্ষার")).toEqual(["ভর্তি পরীক্ষার নোটিশ"]);
    expect(await search("FIELD")).toEqual(["Field trip (3rd year)"]);
    expect(await search("(3rd")).toEqual(["Field trip (3rd year)"]);
    expect(await search(".*")).toEqual([]);
    expect(titles(await visit("?category=admission"))).toEqual(["ভর্তি পরীক্ষার নোটিশ"]);
  });

  it("filters by day in Bangladesh", async () => {
    const { id } = await published();
    // 19:00 UTC is already 1:00 the next day in Dhaka.
    const publishedAt = new Date("2026-03-01T19:00:00Z");
    await database.db
      .collection("notices")
      .updateOne({ _id: new ObjectId(id) }, { $set: { publishedAt } });
    expect((await visit("?from=2026-03-02&to=2026-03-02")).body.data).toHaveLength(1);
    expect((await visit("?to=2026-03-01")).body.data).toHaveLength(0);
  });

  it("pages through everything once, with pinned notices first", async () => {
    for (const n of [1, 2, 3, 4, 5]) {
      await published({ title: `N${n}`, pinned: n === 1 || n === 3 });
    }
    const readAll = async (sort: string) => {
      const seen: string[] = [];
      let cursor: string | null = "";
      while (cursor !== null) {
        const after: string = cursor && `&cursor=${cursor}`;
        const res: request.Response = await visit(`?limit=2&sort=${sort}${after}`);
        seen.push(...titles(res));
        cursor = res.body.meta.nextCursor;
      }
      return seen;
    };
    expect(await readAll("newest")).toEqual(["N3", "N1", "N5", "N4", "N2"]);
    expect(await readAll("oldest")).toEqual(["N1", "N2", "N3", "N4", "N5"]);
  });

  it("rejects a broken page link and unknown filters", async () => {
    expect((await visit("?cursor=nonsense")).status).toBe(400);
    expect((await visit("?category=other")).status).toBe(422);
  });
});

it("lists notices for admins by status", async () => {
  await draft({ title: "Draft one" });
  await published({ title: "Live one" });
  expect(titles(await admin("get"))).toEqual(["Live one", "Draft one"]);
  expect(titles(await admin("get", "?status=draft"))).toEqual(["Draft one"]);
  expect((await admin("get", "/not-an-id")).status).toBe(404);
});
