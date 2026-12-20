import { ApiError, HealthReport } from "@ngc/contracts";
import { pino } from "pino";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import type { HealthDeps } from "../src/modules/health/health.routes";

function makeApp(health: Partial<HealthDeps> = {}) {
  return createApp({
    logger: pino({ level: "silent" }),
    webOrigin: "http://localhost:3000",
    auth: null,
    health: { version: "test", pingDatabase: null, pingStorage: null, ...health },
  });
}

describe("GET /api/v1/health", () => {
  it("reports ok when no dependencies are configured", async () => {
    const res = await request(makeApp()).get("/api/v1/health");

    expect(res.status).toBe(200);
    const report = HealthReport.parse(res.body.data);
    expect(report.status).toBe("ok");
    expect(report.checks).toEqual({
      api: "up",
      database: "not_configured",
      storage: "not_configured",
    });
  });

  it("reports the database as up when it answers", async () => {
    const res = await request(makeApp({ pingDatabase: async () => true })).get("/api/v1/health");

    expect(res.status).toBe(200);
    expect(res.body.data.checks.database).toBe("up");
  });

  it("returns 503 and degraded when the database is down", async () => {
    const res = await request(makeApp({ pingDatabase: async () => false })).get("/api/v1/health");

    expect(res.status).toBe(503);
    expect(res.body.data.status).toBe("degraded");
    expect(res.body.data.checks.database).toBe("down");
  });

  it("treats a ping that throws as down", async () => {
    const pingDatabase = async (): Promise<boolean> => {
      throw new Error("boom");
    };
    const res = await request(makeApp({ pingDatabase })).get("/api/v1/health");

    expect(res.body.data.checks.database).toBe("down");
  });

  it("is never cached", async () => {
    const res = await request(makeApp()).get("/api/v1/health");
    expect(res.headers["cache-control"]).toBe("no-store");
  });
});

describe("errors and headers", () => {
  it("returns the standard error shape for unknown routes", async () => {
    const res = await request(makeApp()).get("/api/v1/does-not-exist");

    expect(res.status).toBe(404);
    const body = ApiError.parse(res.body);
    expect(body.error.code).toBe("NOT_FOUND");
    expect(body.error.requestId).toBeTruthy();
  });

  it("rejects malformed JSON with BAD_REQUEST", async () => {
    const res = await request(makeApp())
      .post("/api/v1/health")
      .set("Content-Type", "application/json")
      .send("{not json");

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("BAD_REQUEST");
  });

  it("echoes a safe incoming request id", async () => {
    const res = await request(makeApp()).get("/api/v1/health").set("X-Request-Id", "abc-123");
    expect(res.headers["x-request-id"]).toBe("abc-123");
  });

  it("sends security headers and hides the framework", async () => {
    const res = await request(makeApp()).get("/api/v1/health");

    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["strict-transport-security"]).toBeDefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("allows the web origin with credentials", async () => {
    const res = await request(makeApp())
      .get("/api/v1/health")
      .set("Origin", "http://localhost:3000");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });
});

describe("without a database", () => {
  it.each(["/api/v1/me", "/api/v1/auth/get-session"])("answers 503 on %s", async (path) => {
    const res = await request(makeApp()).get(path);
    expect(res.status).toBe(503);
    expect(ApiError.parse(res.body).error.code).toBe("UNAVAILABLE");
  });
});
