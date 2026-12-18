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
