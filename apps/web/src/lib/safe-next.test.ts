import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safe-next";

const go = (next: string | null) => safeNextPath(next, "https://zoology.example", "/bn/dashboard");

describe("safeNextPath", () => {
  it("keeps paths on this site", () => {
    expect(go("/en/notices?page=2#top")).toBe("/en/notices?page=2#top");
  });

  it.each([null, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:x"])(
    "falls back for %s",
    (next) => expect(go(next)).toBe("/bn/dashboard"),
  );
});
