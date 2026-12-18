import { describe, expect, it } from "vitest";
import bn from "../../messages/bn.json";
import en from "../../messages/en.json";

function keys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object"
      ? keys(v as Record<string, unknown>, `${prefix}${k}.`)
      : [`${prefix}${k}`],
  );
}

describe("translation files", () => {
  it("have exactly the same keys in Bangla and English", () => {
    expect(keys(bn).sort()).toEqual(keys(en).sort());
  });

  it("have no empty strings", () => {
    const empty = (m: Record<string, unknown>) =>
      keys(m).filter((k) => {
        const value = k
          .split(".")
          .reduce<unknown>((o, part) => (o as Record<string, unknown>)[part], m);
        return typeof value === "string" && value.trim() === "";
      });
    expect(empty(bn)).toEqual([]);
    expect(empty(en)).toEqual([]);
  });
});
