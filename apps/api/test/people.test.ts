import type { StaffInput, TeacherInput } from "@ngc/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startContentApp, type Saved } from "./content-app";

let server: Awaited<ReturnType<typeof startContentApp>>;
let teachers: ReturnType<typeof server.section>;
let staff: ReturnType<typeof server.section>;

beforeAll(async () => {
  server = await startContentApp("people_test");
  teachers = server.section("teachers");
  staff = server.section("staff");
});
beforeEach(async () => {
  await server.database.db.collection("teachers").deleteMany({});
  await server.database.db.collection("staff").deleteMany({});
});
afterAll(() => server.database.close());

const teacher = (extra: Partial<TeacherInput> = {}): TeacherInput => ({
  name: { bn: "পরীক্ষা শিক্ষক", en: "Dr. Test Teacher" },
  designation: "lecturer",
  role: { bn: "", en: "" },
  bio: { bn: "", en: "Teaches and studies freshwater fish." },
  interests: { bn: ["মাছ"], en: ["Fish biology", "Ecology"] },
  courses: ["ZOO-101 Animal diversity"],
  education: [],
  publications: [],
  scholarUrl: null,
  orcidUrl: null,
  researchGateUrl: null,
  place: { bn: "", en: "Room 204" },
  hours: { bn: "", en: "" },
  email: null,
  phone: null,
  position: null,
  approved: true,
  featured: false,
  ...extra,
});

const staffMember = (extra: Partial<StaffInput> = {}): StaffInput => ({
  name: { bn: "পরীক্ষা কর্মচারী", en: "Test Staff" },
  post: { bn: "", en: "Lab assistant" },
  responsibility: { bn: "", en: "Practical equipment" },
  help: { bn: "", en: "Borrowing lab equipment" },
  place: { bn: "", en: "" },
  hours: { bn: "", en: "" },
  email: null,
  phone: null,
  position: null,
  approved: true,
  ...extra,
});

async function draft(extra: Partial<TeacherInput> = {}): Promise<Saved> {
  const res = await teachers.admin("post", "", teacher(extra));
  expect(res.status).toBe(201);
  return res.body.data;
}
const published = async (extra: Partial<TeacherInput> = {}) =>
  teachers.move(await draft(extra), "in_review", "published");
const named = (en: string, extra: Partial<TeacherInput> = {}) =>
  published({ name: { bn: "নাম", en }, ...extra });
const names = async (path = "") =>
  ((await teachers.visit(path)).body.data as TeacherInput[]).map((p) => p.name.en);

it.each(["teachers", "staff"])("lets only active admins manage %s", async (name) => {
  const { admin } = server.section(name);
  expect((await admin("get", "", undefined, "nobody")).status).toBe(401);
  expect((await admin("get", "", undefined, "teacher")).status).toBe(403);
  expect((await admin("post", "", {}, "newadmin")).status).toBe(403);
});

it("shows a profile only while it is published, without the private fields", async () => {
  const written = await draft();
  expect((await teachers.visit(`/${written.slug}`)).status).toBe(404);
  expect((await teachers.visit(`/${written.slug}/contact.vcf`)).status).toBe(404);

  const live = await teachers.move(written, "in_review", "published");
  const { data } = (await teachers.visit(`/${live.slug}`)).body;
  expect(data).toMatchObject({ slug: "dr-test-teacher", designation: "lecturer" });
  for (const field of ["ownerId", "approved", "position", "status", "rank", "_id"]) {
    expect(data).not.toHaveProperty(field);
  }

  await teachers.move(live, "draft");
  expect((await teachers.visit(`/${live.slug}`)).status).toBe(404);
});

it("publishes nothing that the person has not approved", async () => {
  const waiting = await teachers.move(await draft({ approved: false }), "in_review");
  const publish = { to: "published", updatedAt: waiting.updatedAt };
  const res = await teachers.admin("post", `/${waiting.id}/status`, publish);
  expect(res.status).toBe(422);
  expect(res.body.error.issues[0].path).toBe("approved");

  const live = await published();
  const withdrawn = { person: teacher({ approved: false }), updatedAt: live.updatedAt };
  expect((await teachers.admin("put", `/${live.id}`, withdrawn)).status).toBe(422);
});

it.each([
  ["name.bn", { name: { bn: "", en: "Someone" } }],
  ["bio.bn", { bio: { bn: " ", en: "" } }],
  ["phone", { phone: "01712-345678" }],
  ["phone", { phone: "+880 1712 345678" }],
  ["email", { email: "nobody" }],
  ["scholarUrl", { scholarUrl: "https://example.com/scholar.google.com" }],
  ["orcidUrl", { orcidUrl: "javascript://orcid.org/%0aalert(1)" }],
  ["interests.en", { interests: { bn: [], en: ["1", "2", "3", "4", "5", "6", "7"] } }],
])("rejects a wrong %s", async (path, extra) => {
  const res = await teachers.admin("post", "", teacher(extra));
  expect(res.status).toBe(422);
  expect(res.body.error.issues[0].path).toBe(path);
});

describe("addresses", () => {
  it("gives people with the same name different addresses", async () => {
    const same = await Promise.all([draft(), draft(), draft()]);
    expect(same.map((p) => p.slug).sort()).toEqual([
      "dr-test-teacher",
      "dr-test-teacher-2",
      "dr-test-teacher-3",
    ]);
  });

  it("follows the name until the profile was published", async () => {
    const rename = async (person: Saved, en: string): Promise<Saved> => {
      const body = { person: teacher({ name: { bn: "নাম", en } }), updatedAt: person.updatedAt };
      return (await teachers.admin("put", `/${person.id}`, body)).body.data;
    };
    const renamed = await rename(await draft(), "New Name");
    expect(renamed.slug).toBe("new-name");
    const live = await teachers.move(renamed, "in_review", "published");
    expect((await rename(live, "Another Name")).slug).toBe("new-name");
  });
});

it("stops two admins from overwriting each other", async () => {
  const { id, updatedAt } = await draft();
  const change = (courses: string[]) =>
    teachers.admin("put", `/${id}`, { person: teacher({ courses }), updatedAt });
  const results = await Promise.all([change(["A"]), change(["B"])]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
});

describe("the teacher list", () => {
  it("sorts by chosen position, then designation, then name", async () => {
    await named("Zara");
    await named("Amin");
    await named("Professor", { designation: "professor" });
    await named("Head", { designation: "assistant_professor", position: 1 });
    expect(await names()).toEqual(["Head", "Professor", "Amin", "Zara"]);
  });

  it("searches names and research interests in both languages", async () => {
    await named("Amin", { interests: { bn: ["পাখি"], en: ["Birds (Aves)"] } });
    await named("Zara");
    expect(await names("?q=AMI")).toEqual(["Amin"]);
    expect(await names("?q=birds%20(a")).toEqual(["Amin"]);
    expect(await names(`?q=${encodeURIComponent("মাছ")}`)).toEqual(["Zara"]);
    expect(await names("?q=.*")).toEqual([]);
  });

  it("can show only the teachers chosen for the home page", async () => {
    await named("Amin", { featured: true });
    await named("Zara");
    expect(await names("?featured=true")).toEqual(["Amin"]);
  });
});

describe("contact files", () => {
  const card = async (path: string) => {
    const res = await teachers
      .visit(path)
      .buffer(true)
      .parse((r, done) => {
        let text = "";
        r.setEncoding("utf8");
        r.on("data", (part: string) => (text += part));
        r.on("end", () => done(null, text));
      });
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toBe("text/vcard; charset=utf-8");
    return (res.body as string).replaceAll("\r\n ", "").split("\r\n");
  };

  it("has only the contacts that the teacher made public", async () => {
    const { slug } = await published({
      role: { bn: "বিভাগীয় প্রধান", en: "Head of Department" },
      email: "teacher@example.com",
    });
    const lines = await card(`/${slug}/contact.vcf`);
    expect(lines).toContain("FN:Dr. Test Teacher");
    expect(lines).toContain("TITLE:Lecturer\\, Head of Department");
    expect(lines).toContain("EMAIL;TYPE=WORK:teacher@example.com");
    expect(lines).toContain(`URL:http://localhost:3000/en/teachers/${slug}`);
    expect(lines.some((line) => line.startsWith("TEL"))).toBe(false);
  });

  it("can be in Bangla", async () => {
    const { slug } = await published();
    const lines = await card(`/${slug}/contact.vcf?lang=bn`);
    expect(lines).toContain(`FN:${"পরীক্ষা শিক্ষক".normalize("NFC")}`);
    expect(lines).toContain("TITLE:প্রভাষক");
  });
});

it("lists published staff, without the private fields", async () => {
  const res = await staff.admin("post", "", staffMember({ phone: "02-9462345" }));
  expect(res.status).toBe(201);
  expect((await staff.visit()).body.data).toEqual([]);
  await staff.move(res.body.data, "in_review", "published");
  const { data } = (await staff.visit()).body;
  expect(data).toHaveLength(1);
  expect(data[0]).toMatchObject({ slug: "test-staff", phone: "02-9462345" });
  expect(data[0]).not.toHaveProperty("approved");
});
