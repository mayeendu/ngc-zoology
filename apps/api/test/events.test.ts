import type { EventInput } from "@ngc/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startContentApp, titles, type Saved } from "./content-app";

let server: Awaited<ReturnType<typeof startContentApp>>;
let events: ReturnType<typeof server.section>;

beforeAll(async () => {
  server = await startContentApp("events_test");
  events = server.section("events");
});
beforeEach(async () => {
  await server.database.db.collection("events").deleteMany({});
});
afterAll(() => server.database.close());

const input = (extra: Partial<EventInput> = {}): EventInput => ({
  language: "en",
  title: "Seminar on river life",
  body: "Everyone is welcome.",
  kind: "seminar",
  place: "Room 204, second floor",
  startsOn: "2999-01-10",
  startTime: "10:00",
  endsOn: "2999-01-10",
  endTime: "12:30",
  cancelled: false,
  ...extra,
});

async function draft(extra: Partial<EventInput> = {}): Promise<Saved> {
  const res = await events.admin("post", "", input(extra));
  expect(res.status).toBe(201);
  return res.body.data;
}
const published = async (extra: Partial<EventInput> = {}) =>
  events.move(await draft(extra), "in_review", "published");

it("lets only active admins manage events", async () => {
  expect((await events.admin("get", "", undefined, "nobody")).status).toBe(401);
  expect((await events.admin("post", "", input(), "teacher")).status).toBe(403);
  expect((await events.admin("post", "", input(), "newadmin")).status).toBe(403);
});

it("hides an event until it is published, and again when it is withdrawn", async () => {
  const written = await draft();
  expect((await events.visit(`/${written.slug}`)).status).toBe(404);
  expect((await events.visit(`/${written.slug}/calendar.ics`)).status).toBe(404);

  const live = await events.move(written, "in_review", "published");
  const res = await events.visit(`/${live.slug}`);
  expect(res.body.data).toMatchObject({ title: "Seminar on river life", past: false });
  expect(res.body.data).not.toHaveProperty("ownerId");

  await events.move(live, "draft");
  expect((await events.visit(`/${live.slug}`)).status).toBe(404);
});

it.each([
  ["endsOn", { endsOn: "2999-01-09" }],
  ["endTime", { endTime: "09:00" }],
  ["startTime", { startTime: null }],
  ["startTime", { startTime: "25:00" }],
  ["place", { place: " " }],
])("rejects a wrong %s", async (path, extra) => {
  const res = await events.admin("post", "", input(extra));
  expect(res.status).toBe(422);
  expect(res.body.error.issues[0].path).toBe(path);
});

it("does not archive events by hand", async () => {
  const { id, updatedAt } = await published();
  const res = await events.admin("post", `/${id}/status`, { to: "archived", updatedAt });
  expect(res.status).toBe(422);
});

it("stops two admins from overwriting each other", async () => {
  const { id, updatedAt } = await draft();
  const change = (title: string) =>
    events.admin("put", `/${id}`, { event: input({ title }), updatedAt });
  const results = await Promise.all([change("First"), change("Second")]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
});

describe("the public list", () => {
  it("separates upcoming and past events", async () => {
    await published({ title: "Later", startsOn: "2999-02-01", endsOn: "2999-02-01" });
    await published({ title: "Afternoon", startTime: "14:00", endTime: null });
    await published({ title: "Morning" });
    // Started long ago but still running.
    await published({ title: "Running", startsOn: "2020-01-01" });
    await published({ title: "Old", startsOn: "2020-03-01", endsOn: "2020-03-02" });
    await published({ title: "Older", startsOn: "2020-02-01", endsOn: "2020-02-01" });
    expect(titles(await events.visit())).toEqual(["Running", "Morning", "Afternoon", "Later"]);
    expect(titles(await events.visit("?view=past"))).toEqual(["Old", "Older"]);
  });

  it.each(["2999", "2020"])("pages through every event of %s once", async (year) => {
    for (const n of [1, 2, 3, 4, 5]) {
      const day = `${year}-01-0${Math.ceil(n / 2)}`;
      await published({ title: `E${n}`, startsOn: day, endsOn: day });
    }
    const view = year === "2020" ? "past" : "upcoming";
    const seen: string[] = [];
    let cursor: string | null = "";
    while (cursor !== null) {
      const after: string = cursor && `&cursor=${cursor}`;
      const res: Awaited<ReturnType<typeof events.visit>> = await events.visit(
        `?limit=2&view=${view}${after}`,
      );
      seen.push(...titles(res));
      cursor = res.body.meta.nextCursor;
    }
    const inOrder = ["E1", "E2", "E3", "E4", "E5"];
    expect(seen).toEqual(view === "past" ? inOrder.reverse() : inOrder);
  });
});

describe("calendar files", () => {
  const calendar = async (slug: string) => {
    const res = await events.visit(`/${slug}/calendar.ics`);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toBe("text/calendar; charset=utf-8");
    expect(res.text.split("\r\n").every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
    return res.text.replaceAll("\r\n ", "").split("\r\n");
  };

  it("writes Bangladesh times in UTC and escapes the text", async () => {
    const { slug } = await published();
    const lines = await calendar(slug);
    expect(lines).toContain("DTSTART:29990110T040000Z");
    expect(lines).toContain("DTEND:29990110T063000Z");
    expect(lines).toContain("LOCATION:Room 204\\, second floor");
    expect(lines).toContain("SEQUENCE:0");
    expect(lines).toContain(`URL:http://localhost:3000/en/events/${slug}`);
  });

  it("writes whole days for events without a time", async () => {
    const { slug } = await published({ startTime: null, endTime: null, endsOn: "2999-01-31" });
    const lines = await calendar(slug);
    expect(lines).toContain("DTSTART;VALUE=DATE:29990110");
    expect(lines).toContain("DTEND;VALUE=DATE:29990201");
  });

  it("folds long Bangla text and updates a cancelled event", async () => {
    const title = "নদীর জীববৈচিত্র্য নিয়ে সেমিনার ও আলোচনা সভা";
    const live = await published({ title, language: "bn" });
    const event = input({ title, language: "bn", cancelled: true });
    await events.admin("put", `/${live.id}`, { event, updatedAt: live.updatedAt });
    const lines = await calendar(live.slug);
    expect(lines).toContain(`SUMMARY:${title.normalize("NFC")}`);
    expect(lines).toContain("STATUS:CANCELLED");
    expect(lines).toContain("SEQUENCE:1");
  });
});
