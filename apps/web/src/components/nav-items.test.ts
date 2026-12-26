import { describe, expect, it } from "vitest";
import { isCurrentSection } from "./nav-items";

describe("isCurrentSection", () => {
  it.each([
    ["/", "/", true],
    ["/notices", "/", false],
    ["/notices", "/notices", true],
    ["/notices/exam-routine", "/notices", true],
    ["/notices-archive", "/notices", false],
  ])("on %s, the link to %s is current: %s", (pathname, href, expected) => {
    expect(isCurrentSection(pathname, href)).toBe(expected);
  });
});

it("shows the menu item that a page belongs to", () => {
  expect(isCurrentSection("/events/seminar", "/notices")).toBe(true);
  expect(isCurrentSection("/resources", "/students")).toBe(true);
  expect(isCurrentSection("/staff", "/teachers")).toBe(true);
  expect(isCurrentSection("/staff", "/about")).toBe(false);
});
