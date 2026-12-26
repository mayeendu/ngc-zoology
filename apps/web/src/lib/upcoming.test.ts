import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { upcomingPages, upcomingTitle } from "./upcoming";

it("lists only pages that are not built yet", () => {
  const pages = join(import.meta.dirname, "../app/[locale]");
  const built = Object.keys(upcomingPages).filter((path) =>
    existsSync(join(pages, path, "page.tsx")),
  );
  expect(built).toEqual([]);
});

it("does not match other addresses", () => {
  expect(upcomingTitle("about")).toBe("Nav.about");
  expect(upcomingTitle("about/history")).toBeNull();
  expect(upcomingTitle("toString")).toBeNull();
});
