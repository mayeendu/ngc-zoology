import {
  EventInput,
  EventQuery,
  EventStatusChange,
  EventUpdate,
  ManagedContentQuery,
} from "@ngc/contracts";
import { Router } from "express";
import type { Db } from "mongodb";
import { parseOrThrow } from "../../lib/validate";
import { publicCache } from "../../middleware/cache";
import type { Auth } from "../auth/auth";
import { currentUser, requireAuth, requireRole } from "../auth/auth.middleware";
import { needDb } from "../content/content";
import { toCalendar } from "./calendar";
import * as events from "./events";

/** What every visitor can read. */
export function eventsRouter(db: Db | null, webOrigin: string): Router {
  const router = Router();
  router.get("/", publicCache(), async (req, res) => {
    res.json(await events.listEvents(needDb(db), parseOrThrow(EventQuery, req.query)));
  });
  router.get<{ slug: string }>("/:slug", publicCache(), async (req, res) => {
    res.json({ data: await events.getEvent(needDb(db), req.params.slug) });
  });
  router.get<{ slug: string }>("/:slug/calendar.ics", publicCache(), async (req, res) => {
    const event = await events.getEvent(needDb(db), req.params.slug);
    res
      .type("text/calendar; charset=utf-8")
      .set("Content-Disposition", `inline; filename="${event.slug}.ics"`)
      .send(toCalendar(event, webOrigin));
  });
  return router;
}

/** Writing and publishing, for admins only. */
export function adminEventsRouter(db: Db | null, auth: Auth | null): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole("admin"));
  router.get("/", async (req, res) => {
    const query = parseOrThrow(ManagedContentQuery, req.query);
    res.json(await events.listManagedEvents(needDb(db), query));
  });
  router.post("/", async (req, res) => {
    const input = parseOrThrow(EventInput, req.body);
    const data = await events.createEvent(needDb(db), currentUser(res).id, input);
    res.status(201).json({ data });
  });
  router.get("/:id", async (req, res) => {
    res.json({ data: await events.getManagedEvent(needDb(db), req.params.id) });
  });
  router.put("/:id", async (req, res) => {
    const update = parseOrThrow(EventUpdate, req.body);
    const actor = currentUser(res).id;
    res.json({ data: await events.updateEvent(needDb(db), actor, req.params.id, update) });
  });
  router.post("/:id/status", async (req, res) => {
    const change = parseOrThrow(EventStatusChange, req.body);
    const actor = currentUser(res).id;
    res.json({ data: await events.changeEventStatus(needDb(db), actor, req.params.id, change) });
  });
  return router;
}
