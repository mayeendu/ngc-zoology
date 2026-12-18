import { describe, expect, it } from "vitest";
import { ApiError, CursorQuery, PAGE_LIMIT_DEFAULT, canTransition, errorStatus } from "./index";

describe("CursorQuery", () => {
  it("applies the default limit", () => {
    expect(CursorQuery.parse({})).toEqual({ limit: PAGE_LIMIT_DEFAULT });
  });

  it("coerces a numeric string from the query string", () => {
    expect(CursorQuery.parse({ limit: "50", cursor: "abc" })).toEqual({ limit: 50, cursor: "abc" });
  });

  it("rejects limits above the maximum", () => {
    expect(CursorQuery.safeParse({ limit: "500" }).success).toBe(false);
  });
});

describe("editorial workflow", () => {
  it("allows draft → in review → published → archived", () => {
    expect(canTransition("draft", "in_review")).toBe(true);
    expect(canTransition("in_review", "published")).toBe(true);
    expect(canTransition("published", "archived")).toBe(true);
  });

  it("does not let a draft skip review", () => {
    expect(canTransition("draft", "published")).toBe(false);
  });
});

describe("ApiError", () => {
  it("accepts the standard error shape", () => {
    const body = { error: { code: "NOT_FOUND", message: "Not found" } };
    expect(ApiError.parse(body)).toEqual(body);
  });

  it("maps every code to an HTTP status", () => {
    expect(errorStatus.FORBIDDEN).toBe(403);
    expect(errorStatus.VALIDATION_FAILED).toBe(422);
  });
});
