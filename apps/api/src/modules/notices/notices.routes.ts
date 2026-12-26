import {
  ContentStatusChange,
  ManagedContentQuery,
  NoticeInput,
  NoticeQuery,
  NoticeUpdate,
} from "@ngc/contracts";
import { Router } from "express";
import type { Db } from "mongodb";
import { parseOrThrow } from "../../lib/validate";
import { publicCache } from "../../middleware/cache";
import type { Auth } from "../auth/auth";
import { currentUser, requireAuth, requireRole } from "../auth/auth.middleware";
import { needDb } from "../content/content";
import * as notices from "./notices";

/** What every visitor can read. */
export function noticesRouter(db: Db | null): Router {
  const router = Router();
  router.get("/", publicCache(), async (req, res) => {
    res.json(await notices.listNotices(needDb(db), parseOrThrow(NoticeQuery, req.query)));
  });
  router.get<{ slug: string }>("/:slug", publicCache(), async (req, res) => {
    res.json({ data: await notices.getNotice(needDb(db), req.params.slug) });
  });
  return router;
}

/** Writing and publishing, for admins only. */
export function adminNoticesRouter(db: Db | null, auth: Auth | null): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole("admin"));
  router.get("/", async (req, res) => {
    const query = parseOrThrow(ManagedContentQuery, req.query);
    res.json(await notices.listManagedNotices(needDb(db), query));
  });
  router.post("/", async (req, res) => {
    const input = parseOrThrow(NoticeInput, req.body);
    const data = await notices.createNotice(needDb(db), currentUser(res).id, input);
    res.status(201).json({ data });
  });
  router.get("/:id", async (req, res) => {
    res.json({ data: await notices.getManagedNotice(needDb(db), req.params.id) });
  });
  router.put("/:id", async (req, res) => {
    const update = parseOrThrow(NoticeUpdate, req.body);
    const actor = currentUser(res).id;
    res.json({ data: await notices.updateNotice(needDb(db), actor, req.params.id, update) });
  });
  router.post("/:id/status", async (req, res) => {
    const change = parseOrThrow(ContentStatusChange, req.body);
    const actor = currentUser(res).id;
    res.json({ data: await notices.changeNoticeStatus(needDb(db), actor, req.params.id, change) });
  });
  return router;
}
