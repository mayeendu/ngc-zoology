import {
  EnquiryQuery,
  EnquiryRequest,
  EnquiryUpdate,
  OfficeDetails,
  OfficeUpdate,
} from "@ngc/contracts";
import { Router } from "express";
import type { Db } from "mongodb";
import { AppError } from "../../lib/errors";
import { parseOrThrow } from "../../lib/validate";
import { publicCache } from "../../middleware/cache";
import { rateLimit } from "../../middleware/rate-limit";
import type { Auth } from "../auth/auth";
import { currentUser, requireAuth, requireRole } from "../auth/auth.middleware";
import { needDb } from "../content/content";
import {
  createEnquiry,
  getEnquiry,
  getOffice,
  listAssignees,
  listEnquiries,
  saveOffice,
  updateEnquiry,
} from "./contact";

/** The office details on the website. */
export function contactRouter(db: Db | null): Router {
  const router = Router();
  router.get("/", publicCache(), async (_req, res) => {
    res.json({ data: OfficeDetails.parse(await getOffice(needDb(db))) });
  });
  return router;
}

export function adminContactRouter(db: Db | null, auth: Auth | null): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole("admin"));
  router.get("/", async (_req, res) => {
    res.json({ data: await getOffice(needDb(db)) });
  });
  router.put("/", async (req, res) => {
    const update = parseOrThrow(OfficeUpdate, req.body);
    res.json({ data: await saveOffice(needDb(db), currentUser(res).id, update) });
  });
  return router;
}

/** The contact form. Anyone can send, so it has a limit that still allows a shared network. */
export function enquiriesRouter(db: Db | null): Router {
  const router = Router();
  const limit = rateLimit(db, { name: "enquiry", max: 10, windowSeconds: 10 * 60 });
  router.post("/", limit, async (req, res) => {
    const { homepage, ...input } = parseOrThrow(EnquiryRequest, req.body);
    // Says so instead of pretending: a person whose browser filled the field must not lose a message.
    if (homepage) throw new AppError("BAD_REQUEST", "The message was not accepted");
    res.status(201).json({ data: { reference: await createEnquiry(needDb(db), input) } });
  });
  return router;
}

/** The inbox, for admins only. */
export function adminEnquiriesRouter(db: Db | null, auth: Auth | null): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole("admin"));
  router.get("/", async (req, res) => {
    res.json(await listEnquiries(needDb(db), parseOrThrow(EnquiryQuery, req.query)));
  });
  router.get("/assignees", async (_req, res) => {
    res.json({ data: await listAssignees(needDb(db)) });
  });
  router.get("/:id", async (req, res) => {
    res.json({ data: await getEnquiry(needDb(db), req.params.id) });
  });
  router.put("/:id", async (req, res) => {
    const update = parseOrThrow(EnquiryUpdate, req.body);
    const data = await updateEnquiry(needDb(db), currentUser(res).id, req.params.id, update);
    res.json({ data });
  });
  return router;
}
