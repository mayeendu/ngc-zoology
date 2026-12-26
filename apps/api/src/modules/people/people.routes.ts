import {
  Designation,
  Locale,
  ManagedContentQuery,
  PersonStatusChange,
  StaffInput,
  StaffMember,
  StaffUpdate,
  TeacherDetail,
  TeacherInput,
  TeacherQuery,
  TeacherSummary,
  TeacherUpdate,
} from "@ngc/contracts";
import { Router } from "express";
import type { Db } from "mongodb";
import { z } from "zod";
import { notFound } from "../../lib/errors";
import { escapeRegex } from "../../lib/regex";
import { parseOrThrow } from "../../lib/validate";
import { publicCache } from "../../middleware/cache";
import type { Auth } from "../auth/auth";
import { currentUser, requireAuth, requireRole } from "../auth/auth.middleware";
import { needDb } from "../content/content";
import { toContactCard } from "./contact-card";
import { createDirectory, type Directory } from "./people";

const teachers = createDirectory<TeacherInput>({
  collection: "teachers",
  type: "teacher",
  rankOf: (teacher) => Designation.options.indexOf(teacher.designation),
});
const staff = createDirectory<StaffInput>({ collection: "staff", type: "staff", rankOf: () => 0 });

/** The public schemas drop every field that visitors may not see. */
async function getTeacher(db: Db | null, slug: string): Promise<TeacherDetail> {
  const teacher = await teachers.find(needDb(db), slug);
  if (!teacher) throw notFound("Teacher");
  return TeacherDetail.parse(teacher);
}

const searchFields = ["name.bn", "name.en", "interests.bn", "interests.en"];

export function teachersRouter(db: Db | null, webOrigin: string): Router {
  const router = Router();
  router.get("/", publicCache(), async (req, res) => {
    const { q, featured } = parseOrThrow(TeacherQuery, req.query);
    const match = q && { $regex: escapeRegex(q), $options: "i" };
    const found = await teachers.list(needDb(db), {
      ...(featured ? { featured: true } : {}),
      ...(match ? { $or: searchFields.map((field) => ({ [field]: match })) } : {}),
    });
    res.json({ data: TeacherSummary.array().parse(found) });
  });
  router.get<{ slug: string }>("/:slug", publicCache(), async (req, res) => {
    res.json({ data: await getTeacher(db, req.params.slug) });
  });
  router.get<{ slug: string }>("/:slug/contact.vcf", publicCache(), async (req, res) => {
    const { lang } = parseOrThrow(z.object({ lang: Locale.default("en") }), req.query);
    const teacher = await getTeacher(db, req.params.slug);
    res
      .type("text/vcard; charset=utf-8")
      .set("Content-Disposition", `attachment; filename="${teacher.slug}.vcf"`)
      .send(toContactCard(teacher, lang, webOrigin));
  });
  return router;
}

export function staffRouter(db: Db | null): Router {
  const router = Router();
  router.get("/", publicCache(), async (_req, res) => {
    res.json({ data: StaffMember.array().parse(await staff.list(needDb(db))) });
  });
  return router;
}

/** Writing and publishing one directory, for admins only. */
function adminRouter<Input extends TeacherInput | StaffInput>(
  db: Db | null,
  auth: Auth | null,
  people: Directory<Input>,
  inputSchema: z.ZodType<Input>,
  updateSchema: z.ZodType<{ person: Input; updatedAt: string }>,
): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole("admin"));
  router.get("/", async (req, res) => {
    const query = parseOrThrow(ManagedContentQuery, req.query);
    res.json(await people.listManaged(needDb(db), query));
  });
  router.post("/", async (req, res) => {
    const input = parseOrThrow(inputSchema, req.body);
    const data = await people.create(needDb(db), currentUser(res).id, input);
    res.status(201).json({ data });
  });
  router.get("/:id", async (req, res) => {
    res.json({ data: await people.getManaged(needDb(db), req.params.id) });
  });
  router.put("/:id", async (req, res) => {
    const update = parseOrThrow(updateSchema, req.body);
    const actor = currentUser(res).id;
    res.json({ data: await people.update(needDb(db), actor, req.params.id, update) });
  });
  router.post("/:id/status", async (req, res) => {
    const change = parseOrThrow(PersonStatusChange, req.body);
    const actor = currentUser(res).id;
    res.json({ data: await people.changeStatus(needDb(db), actor, req.params.id, change) });
  });
  return router;
}

export const adminTeachersRouter = (db: Db | null, auth: Auth | null) =>
  adminRouter(db, auth, teachers, TeacherInput, TeacherUpdate);
export const adminStaffRouter = (db: Db | null, auth: Auth | null) =>
  adminRouter(db, auth, staff, StaffInput, StaffUpdate);
