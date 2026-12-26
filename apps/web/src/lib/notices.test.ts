import { describe, expect, it } from "vitest";
import { dayToDate, toQueryString } from "./content";
import { isNew, readNoticeFilters } from "./notices";

describe("readNoticeFilters", () => {
  it("keeps valid filters and drops the rest", () => {
    expect(
      readNoticeFilters({
        q: " পরীক্ষা ",
        category: "exam",
        from: "2026-02-31",
        sort: ["oldest", "newest"],
        view: "everything",
        other: "x",
      }),
    ).toEqual({ q: "পরীক্ষা", category: "exam", sort: "oldest" });
  });
});

it("builds a query string without empty values", () => {
  expect(toQueryString({ q: "a&b", category: undefined, sort: "" })).toBe("?q=a%26b");
  expect(toQueryString({})).toBe("");
});

it("reads a day as Bangladesh time", () => {
  expect(dayToDate("2026-05-01").toISOString()).toBe("2026-04-30T18:00:00.000Z");
});

it("marks notices as new for one week", () => {
  const now = new Date("2026-05-10T00:00:00Z").getTime();
  expect(isNew("2026-05-04T00:00:00Z", now)).toBe(true);
  expect(isNew("2026-05-02T00:00:00Z", now)).toBe(false);
});
