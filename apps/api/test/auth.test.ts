import { Me } from "@ngc/contracts";
import express from "express";
import { pino } from "pino";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from "vitest";
import { createApp } from "../src/app";
import { collectionIndexes, ensureIndexes } from "../src/db/collections";
import { openDatabase, type Database } from "../src/db/mongo";
import type { Mail } from "../src/lib/mailer";
import { errorHandler } from "../src/middleware/errors";
import { createAuth, type Auth } from "../src/modules/auth/auth";
import { requireAuth, requireRole } from "../src/modules/auth/auth.middleware";
import { createFirstAdmin } from "../src/modules/auth/create-admin";

const ORIGIN = "http://localhost:3000";
const PASSWORD = "correct-horse-battery";
const logger = pino({ level: "silent" });

let database: Database;
let auth: Auth;
let app: express.Express;
let outbox: Mail[] = [];

beforeAll(async () => {
  database = openDatabase(inject("mongoUri"), "auth_test");
  await ensureIndexes(database.db);
  auth = createAuth({
    database,
    secret: "test-secret-that-is-long-enough-123",
    webOrigin: ORIGIN,
    logger,
    sendMail: async (mail) => {
      outbox.push(mail);
    },
  });
  app = createApp({
    logger,
    webOrigin: ORIGIN,
    auth,
    health: { version: "test", pingDatabase: () => database.ping(), pingStorage: null },
  });
});

beforeEach(async () => {
  outbox = [];
  for (const name of Object.keys(collectionIndexes)) {
    await database.db.collection(name).deleteMany({});
  }
});

afterAll(() => database.close());

const post = (path: string, body: object, headers: Record<string, string> = {}) =>
  request(app)
    .post(`/api/v1/auth${path}`)
    .set({ Origin: ORIGIN, ...headers })
    .send(body);

const signUp = (email: string, extra: object = {}) =>
  post("/sign-up/email", { name: "Test Student", email, password: PASSWORD, ...extra });

const signIn = (email: string, password = PASSWORD) => post("/sign-in/email", { email, password });

const users = () => database.db.collection("user");

/** Creates a verified account with the given role and status and returns its session cookie. */
async function session(email: string, role: string, status: string): Promise<string> {
  await signUp(email);
  await users().updateOne({ email }, { $set: { emailVerified: true, role, status } });
  const res = await signIn(email);
  expect(res.status).toBe(200);
  return (res.headers["set-cookie"] as unknown as string[]).map((c) => c.split(";")[0]).join("; ");
}

const me = (cookie: string) => request(app).get("/api/v1/me").set("Cookie", cookie);

const resetToken = () => /#token=(\S+)/.exec(outbox[0]?.text ?? "")?.[1] ?? "";

describe("sign-up", () => {
  it("creates a pending student without signing in", async () => {
    const res = await signUp("new@example.com");
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]).toBeUndefined();
    expect(await users().findOne({ email: "new@example.com" })).toMatchObject({
      role: "student",
      status: "pending",
      emailVerified: false,
    });
  });

  it("never lets a visitor choose a role or status", async () => {
    await signUp("sneaky@example.com", { role: "admin", status: "active" });
    expect(await users().countDocuments({ role: "admin" })).toBe(0);
    expect(await users().countDocuments({ status: "active" })).toBe(0);
  });

  it("rejects short passwords", async () => {
    const res = await signUp("short@example.com", { password: "short" });
    expect(res.status).toBe(400);
  });

  it("requires the email to be confirmed, then allows sign-in", async () => {
    await signUp("verify@example.com");
    expect((await signIn("verify@example.com")).status).toBe(403);

    const link = new URL(/http\S+/.exec(outbox[0]?.text ?? "")?.[0] ?? "");
    expect(link.origin).toBe(ORIGIN);
    await request(app).get(link.pathname + link.search);

    expect((await signIn("verify@example.com")).status).toBe(200);
  });
});

describe("sessions", () => {
  it("returns only the public account fields from /me", async () => {
    const res = await me(await session("s@example.com", "student", "pending"));
    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data).sort()).toEqual(Object.keys(Me.shape).sort());
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("sets an HTTP-only, SameSite cookie", async () => {
    await session("c@example.com", "student", "active");
    const res = await signIn("c@example.com");
    expect(String(res.headers["set-cookie"])).toMatch(/HttpOnly.*SameSite=Lax/i);
  });

  it("rejects missing and forged cookies", async () => {
    expect((await request(app).get("/api/v1/me")).status).toBe(401);
    expect((await me("better-auth.session_token=forged.value")).status).toBe(401);
  });

  it("ends the session on sign-out", async () => {
    const cookie = await session("out@example.com", "student", "active");
    expect((await post("/sign-out", {}, { Cookie: cookie })).status).toBe(200);
    expect((await me(cookie)).status).toBe(401);
  });

  it("locks out a deactivated account at once and blocks new sign-ins", async () => {
    const cookie = await session("gone@example.com", "teacher", "active");
    await users().updateOne({ email: "gone@example.com" }, { $set: { status: "deactivated" } });
    expect((await me(cookie)).status).toBe(401);
    const res = await signIn("gone@example.com");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ACCOUNT_DEACTIVATED");
  });

  it("ignores role changes sent to the profile endpoint", async () => {
    const cookie = await session("climb@example.com", "student", "active");
    await post("/update-user", { name: "Climber", role: "admin" }, { Cookie: cookie });
    expect((await me(cookie)).body.data.role).toBe("student");
  });

  it("rejects requests from another website", async () => {
    const cookie = await session("csrf@example.com", "student", "active");
    const res = await post("/sign-out", {}, { Cookie: cookie, Origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect((await me(cookie)).status).toBe(200);
  });
});

describe("requireRole", () => {
  const status = async (cookie: string, ...roles: ("student" | "teacher" | "admin")[]) => {
    const guarded = express();
    guarded.get("/", requireAuth(auth), requireRole(...roles), (_req, res) => void res.json({}));
    guarded.use(errorHandler);
    return (await request(guarded).get("/").set("Cookie", cookie)).status;
  };

  it.each([
    ["student", "active", 403],
    ["teacher", "active", 403],
    ["admin", "active", 200],
    ["admin", "pending", 403],
  ])("%s (%s) on an admin route gets %i", async (role, accountStatus, expected) => {
    const cookie = await session("r@example.com", role, accountStatus);
    expect(await status(cookie, "admin")).toBe(expected);
  });

  it("keeps pending and rejected students out of student routes", async () => {
    const cookie = await session("p@example.com", "student", "pending");
    expect(await status(cookie, "student")).toBe(403);
    await users().updateOne({ email: "p@example.com" }, { $set: { status: "rejected" } });
    expect(await status(cookie, "student")).toBe(403);
    await users().updateOne({ email: "p@example.com" }, { $set: { status: "active" } });
    expect(await status(cookie, "student")).toBe(200);
  });
});

describe("first admin", () => {
  const input = { email: "Head@Example.com", name: "Head" };

  it("is created with a one-time password link and an audit entry", async () => {
    await createFirstAdmin(auth, database, input);
    const body = { token: resetToken(), newPassword: "a-brand-new-password" };

    expect((await post("/reset-password", body)).status).toBe(200);
    expect((await post("/reset-password", body)).status).toBe(400);
    expect((await signIn("head@example.com", body.newPassword)).body.user).toMatchObject({
      role: "admin",
      status: "active",
    });

    const admin = await users().findOne({ role: "admin" });
    expect(await database.db.collection("auditEvents").findOne({})).toMatchObject({
      action: "user.admin_created",
      targetId: String(admin?._id),
    });
  });

  it("refuses a second admin and existing accounts", async () => {
    await signUp("head@example.com");
    await expect(createFirstAdmin(auth, database, input)).rejects.toThrow(/already exists/);
    await users().deleteMany({});
    await createFirstAdmin(auth, database, input);
    await expect(
      createFirstAdmin(auth, database, { email: "two@example.com", name: "Two" }),
    ).rejects.toThrow(/admin account already exists/);
  });
});

describe("password reset", () => {
  it("answers the same for unknown emails and signs out old sessions", async () => {
    const cookie = await session("reset@example.com", "student", "active");
    outbox = [];
    const known = await post("/request-password-reset", { email: "reset@example.com" });
    const unknown = await post("/request-password-reset", { email: "nobody@example.com" });
    expect(unknown.status).toBe(known.status);
    expect(unknown.body).toEqual(known.body);
    expect(outbox).toHaveLength(1);

    await post("/reset-password", { token: resetToken(), newPassword: "another-password-1" });
    expect((await me(cookie)).status).toBe(401);
  });
});

describe("rate limits", () => {
  it("blocks repeated sign-in attempts even with a faked IP header", async () => {
    const codes: number[] = [];
    for (let i = 0; i < 21; i++) {
      const res = await post(
        "/sign-in/email",
        { email: "x@example.com", password: "wrong-password" },
        { "X-Ngc-Client-Ip": `203.0.113.${i}` },
      );
      codes.push(res.status);
    }
    expect(codes[0]).toBe(401);
    expect(codes.at(-1)).toBe(429);
  });
});

describe("indexes", () => {
  it("makes emails unique and expires old sessions", async () => {
    await users().insertOne({ email: "dup@example.com" });
    await expect(users().insertOne({ email: "dup@example.com" })).rejects.toThrow(/duplicate/);
    const indexes = await database.db.collection("session").indexes();
    expect(indexes.find((i) => i.key.expiresAt)?.expireAfterSeconds).toBe(0);
  });
});
