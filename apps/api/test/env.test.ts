import { describe, expect, it } from "vitest";
import { loadEnv } from "../src/config/env";

describe("loadEnv", () => {
  it("applies defaults", () => {
    const env = loadEnv({});
    expect(env.PORT).toBe(4000);
    expect(env.MONGODB_URI).toBeUndefined();
    expect(env.WEB_ORIGIN).toBe("http://localhost:3000");
  });

  it("treats an empty MONGODB_URI as not set", () => {
    expect(loadEnv({ MONGODB_URI: "" }).MONGODB_URI).toBeUndefined();
  });

  it("fails with a readable message for bad values", () => {
    expect(() => loadEnv({ PORT: "abc" })).toThrow(/PORT/);
  });
});

describe("sign-in settings", () => {
  it("requires a long AUTH_SECRET once a database is set", () => {
    const MONGODB_URI = "mongodb://localhost";
    expect(() => loadEnv({ MONGODB_URI })).toThrow(/AUTH_SECRET/);
    expect(() => loadEnv({ MONGODB_URI, AUTH_SECRET: "short" })).toThrow(/AUTH_SECRET/);
    expect(loadEnv({ MONGODB_URI, AUTH_SECRET: "x".repeat(32) }).AUTH_SECRET).toBeDefined();
  });

  it("rejects half-configured Google sign-in", () => {
    expect(() => loadEnv({ GOOGLE_CLIENT_ID: "id" })).toThrow(/GOOGLE_CLIENT_ID/);
  });
});
