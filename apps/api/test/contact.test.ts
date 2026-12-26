import type { EnquiryUpdate, ManagedEnquiry, OfficeDetails } from "@ngc/contracts";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startContentApp } from "./content-app";

let server: Awaited<ReturnType<typeof startContentApp>>;
let inbox: ReturnType<typeof server.section>;
let office: ReturnType<typeof server.section>;

beforeAll(async () => {
  server = await startContentApp("contact_test");
  inbox = server.section("enquiries");
  office = server.section("contact");
});
beforeEach(async () => {
  for (const name of ["enquiries", "settings", "requestCounts", "auditEvents"]) {
    await server.database.db.collection(name).deleteMany({});
  }
});
afterAll(() => server.database.close());

const message = {
  name: "Test Visitor",
  email: "visitor@example.com",
  subject: "Admission question",
  message: "When does the next session start?",
  language: "en",
};
const send = (extra: object = {}, ip = "203.0.113.1") =>
  request(server.app)
    .post("/api/v1/enquiries")
    .set("X-Forwarded-For", ip)
    .send({ ...message, ...extra });

async function open(extra: object = {}): Promise<ManagedEnquiry> {
  const { reference } = (await send(extra)).body.data;
  const list = await inbox.admin("get", `?q=${reference}`);
  return list.body.data[0];
}
const update = (enquiry: ManagedEnquiry, extra: Partial<EnquiryUpdate> = {}) =>
  inbox.admin("put", `/${enquiry.id}`, {
    assigneeId: enquiry.assigneeId,
    response: enquiry.response,
    status: enquiry.status,
    updatedAt: enquiry.updatedAt,
    ...extra,
  });

describe("contact form", () => {
  it("saves a message and answers with only a reference number", async () => {
    const res = await send();
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ data: { reference: expect.stringMatching(/^NGC-[2-9A-Z]{7}$/) } });
    const list = await inbox.admin("get");
    expect(list.body.data).toMatchObject([{ ...message, status: "open", deleteAt: null }]);
  });

  it("names the wrong fields", async () => {
    const res = await send({ email: "nobody", message: "   " });
    expect(res.status).toBe(422);
    expect(res.body.error.issues.map((i: { path: string }) => i.path)).toEqual([
      "email",
      "message",
    ]);
  });

  it("refuses messages from automatic form fillers", async () => {
    expect((await send({ homepage: "https://spam.example" })).status).toBe(400);
    expect((await inbox.admin("get")).body.data).toEqual([]);
  });

  it("limits messages from one address, not from others", async () => {
    for (let i = 0; i < 10; i++) expect((await send()).status).toBe(201);
    const res = await send();
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe("RATE_LIMITED");
    expect(Number(res.headers["retry-after"])).toBeGreaterThan(0);
    expect((await send({}, "203.0.113.2")).status).toBe(201);
  });
});

describe("limit behind a proxy", () => {
  it("ignores a fake address that the visitor sends", async () => {
    // The hosting proxy adds the real address after whatever the visitor sent.
    for (let i = 0; i < 10; i++) await send({}, `198.51.100.${i}, 203.0.113.9`);
    expect((await send({}, "198.51.100.99, 203.0.113.9")).status).toBe(429);
  });
});

describe("inbox", () => {
  it("is only for active admins", async () => {
    const { id } = await open();
    for (const path of ["", `/${id}`, "/assignees"]) {
      expect((await inbox.admin("get", path, undefined, "nobody")).status).toBe(401);
      expect((await inbox.admin("get", path, undefined, "teacher")).status).toBe(403);
      expect((await inbox.admin("get", path, undefined, "newadmin")).status).toBe(403);
    }
    expect((await inbox.visit()).status).toBe(404);
  });

  it("assigns, answers, closes and reopens", async () => {
    const assignees = (await inbox.admin("get", "/assignees")).body.data;
    expect(assignees).toEqual([{ id: expect.any(String), name: "admin" }]);

    const enquiry = await open();
    const closed = await update(enquiry, {
      assigneeId: assignees[0].id,
      response: "It starts in January.",
      status: "closed",
    });
    expect(closed.status).toBe(200);
    expect(closed.body.data).toMatchObject({
      assigneeId: assignees[0].id,
      response: "It starts in January.",
      status: "closed",
    });
    const days = (Date.parse(closed.body.data.deleteAt) - Date.now()) / 86_400_000;
    expect(days).toBeCloseTo(90, 1);
    expect((await inbox.admin("get")).body.data).toEqual([]);
    expect((await inbox.admin("get", "?status=closed")).body.data).toHaveLength(1);

    const edited = await update(closed.body.data, { response: "It starts on 4 January." });
    expect(edited.body.data.deleteAt).toBe(closed.body.data.deleteAt);
    const reopened = await update(edited.body.data, { status: "open" });
    expect(reopened.body.data.deleteAt).toBeNull();

    const audit = await server.database.db.collection("auditEvents").find().toArray();
    expect(audit.map((a) => a.action)).toEqual([
      "enquiry.closed",
      "enquiry.updated",
      "enquiry.reopened",
    ]);
  });

  it("assigns only to active admins, and notices an older version", async () => {
    const enquiry = await open();
    const wrong = await update(enquiry, { assigneeId: "0".repeat(24) });
    expect(wrong.status).toBe(422);
    expect((await update(enquiry, { response: "First" })).status).toBe(200);
    expect((await update(enquiry, { response: "Second" })).status).toBe(409);
  });

  it("finds messages and reads them page by page", async () => {
    for (const subject of ["First", "Second", "Third"]) await send({ subject });
    const subjects = (res: request.Response) => res.body.data.map((e: ManagedEnquiry) => e.subject);
    const first = await inbox.admin("get", "?limit=2");
    expect(subjects(first)).toEqual(["Third", "Second"]);
    const next = await inbox.admin("get", `?limit=2&cursor=${first.body.meta.nextCursor}`);
    expect(subjects(next)).toEqual(["First"]);
    expect(subjects(await inbox.admin("get", "?q=seco"))).toEqual(["Second"]);
    expect((await inbox.admin("get", "/not-an-id")).status).toBe(404);
  });
});

describe("office details", () => {
  const details: OfficeDetails = {
    address: { bn: "", en: "Test address" },
    directions: { bn: "", en: "" },
    hours: { bn: "", en: "" },
    email: "office@example.com",
    phone: "02-9462345",
    mapUrl: "https://www.google.com/maps/place/Test",
  };
  const save = (extra: object, updatedAt: string | null = null) =>
    office.admin("put", "", { office: { ...details, ...extra }, updatedAt });

  it("is empty until an admin fills it in", async () => {
    const before = await office.visit();
    expect(before.status).toBe(200);
    expect(before.body.data).toMatchObject({ email: null, mapUrl: null });
    expect(before.body.data).not.toHaveProperty("updatedAt");

    expect((await save({})).status).toBe(200);
    expect((await office.visit()).body.data).toEqual(details);
  });

  it("refuses mobile numbers and links to other websites", async () => {
    expect((await save({ phone: "01712345678" })).status).toBe(422);
    expect((await save({ mapUrl: "https://example.com/google.com" })).status).toBe(422);
    expect((await save({ mapUrl: "https://maps.app.goo.gl/abc" })).status).toBe(200);
  });

  it("does not overwrite someone else's changes", async () => {
    const { updatedAt } = (await save({})).body.data;
    expect((await save({})).status).toBe(409);
    expect((await save({ email: null }, updatedAt)).status).toBe(200);
    expect((await save({}, updatedAt)).status).toBe(409);
  });

  it("can only be changed by admins", async () => {
    expect((await office.admin("get", "", undefined, "teacher")).status).toBe(403);
  });
});
