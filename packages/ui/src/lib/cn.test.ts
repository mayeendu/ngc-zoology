import { describe, expect, it } from "vitest";
import { buttonVariants } from "../components/button-variants";
import { cn } from "./cn";

describe("cn", () => {
  it("keeps the last of two conflicting utilities", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("drops falsy values", () => {
    expect(cn("a", false, undefined, "b")).toBe("a b");
  });
});

describe("buttonVariants", () => {
  it("meets the 44px touch target at the default size", () => {
    expect(buttonVariants()).toContain("min-h-11");
  });
});
