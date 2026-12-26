import { expect, it } from "vitest";
import { initials, pickList, pickText, splitDoi } from "./people";

it("uses the visitor's language first and marks the other one", () => {
  expect(pickText({ bn: "নাম", en: "Name" }, "bn")).toEqual({ value: "নাম", lang: undefined });
  expect(pickText({ bn: "", en: "Name" }, "bn")).toEqual({ value: "Name", lang: "en" });
  expect(pickText({ bn: "", en: "" }, "bn")).toBeNull();
  expect(pickList({ bn: ["মাছ"], en: [] }, "en")).toEqual({ value: ["মাছ"], lang: "bn" });
  expect(pickList({ bn: [], en: [] }, "en")).toEqual({ value: [], lang: undefined });
});

it.each([
  ["Dr. Md. Abdul Karim", "A K"],
  ["Prof.Nasrin Sultana Akter", "N A"],
  ["Rahman", "R"],
  ["Dr.", "D"],
  ["ড. মোঃ আব্দুল করিম", "আ ক"],
])("shortens %s to %s", (name, short) => {
  expect(initials(name)).toBe(short);
});

it("finds the DOI in a reference", () => {
  expect(splitDoi("Rahman (2020). Fish. https://doi.org/10.1234/abc.5(6).")).toEqual({
    before: "Rahman (2020). Fish. ",
    doi: "10.1234/abc.5(6",
    after: ").",
  });
  expect(splitDoi("10.1234/abcd.5678")).toEqual({
    before: "",
    doi: "10.1234/abcd.5678",
    after: "",
  });
  expect(splitDoi("doi: 10.1234/x, in press")?.after).toBe(", in press");
  expect(splitDoi("Rahman (2020). Fish of the Meghna.")).toBeNull();
});
