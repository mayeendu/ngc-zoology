import type { Express } from "express";
import { pino } from "pino";
import request from "supertest";
import { expect, inject } from "vitest";
import { createApp } from "../src/app";
import { ensureIndexes } from "../src/db/collections";
import { openDatabase, type Database } from "../src/db/mongo";
import { createAuth } from "../src/modules/auth/auth";

export const ORIGIN = "http://localhost:3000";

export type Saved = { id: string; updatedAt: string; slug: string };

/** The whole API with a real database, an admin, a teacher and an admin still to be approved. */
export async function startContentApp(dbName: string) {
  const logger = pino({ level: "silent" });
  const database: Database = openDatabase(inject("mongoUri"), dbName);
  await ensureIndexes(database.db);
  const auth = createAuth({
    database,
    secret: "test-secret-that-is-long-enough-123",
    webOrigin: ORIGIN,
    logger,
    sendMail: async () => {},
  });
  const app: Express = createApp({
    logger,
    webOrigin: ORIGIN,
    auth,
    db: database.db,
    health: { version: "test", pingDatabase: () => database.ping(), pingStorage: null },
  });

  const cookies: Record<string, string> = {};
  async function signIn(name: string, role: string, status: string) {
    const email = `${name}@example.com`;
    const body = { name, email, password: "correct-horse-battery" };
    const post = (path: string) =>
      request(app).post(`/api/v1/auth${path}`).set("Origin", ORIGIN).send(body);
    await post("/sign-up/email");
    await database.db
      .collection("user")
      .updateOne({ email }, { $set: { emailVerified: true, role, status } });
    const res = await post("/sign-in/email");
    expect(res.status).toBe(200);
    const set = res.headers["set-cookie"] as unknown as string[];
    cookies[name] = set.map((c) => c.split(";")[0]).join("; ");
  }
  await signIn("admin", "admin", "active");
  await signIn("teacher", "teacher", "active");
  await signIn("newadmin", "admin", "pending");

  /** Requests to `/admin/<section>` and `/<section>`. */
  function section(name: string) {
    function admin(method: "get" | "post" | "put", path = "", body?: object, who = "admin") {
      const agent = request(app);
      const req = agent[method](`/api/v1/admin/${name}${path}`).set("Cookie", cookies[who] ?? "");
      return body ? req.send(body) : req;
    }
    async function move(item: Saved, ...states: string[]): Promise<Saved> {
      let current = item;
      for (const to of states) {
        const body = { to, updatedAt: current.updatedAt };
        const res = await admin("post", `/${current.id}/status`, body);
        expect(res.status).toBe(200);
        current = res.body.data;
      }
      return current;
    }
    return { admin, move, visit: (path = "") => request(app).get(`/api/v1/${name}${path}`) };
  }

  return { app, database, section };
}

export const titles = (res: request.Response) =>
  (res.body.data as { title: string }[]).map((n) => n.title);
