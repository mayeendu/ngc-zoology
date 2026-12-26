import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { clientNamespaces } from "./client-messages";

const src = join(import.meta.dirname, "..");

it("sends every text that public browser components use", () => {
  const missing: string[] = [];
  for (const name of readdirSync(src, { recursive: true, encoding: "utf8" })) {
    const file = name.replaceAll("\\", "/");
    if (!file.endsWith(".tsx") || file.startsWith("components/admin/")) continue;
    const code = readFileSync(join(src, file), "utf8");
    if (!code.startsWith('"use client"')) continue;
    const used = [
      ...[...code.matchAll(/useTranslations\("(\w+)/g)].map((m) => m[1]),
      // With `useTranslations()`, the first part of the key is the namespace.
      ...(code.includes("useTranslations()")
        ? [...code.matchAll(/\bt\(["`](\w+)\./g)].map((m) => m[1])
        : []),
    ];
    for (const namespace of used) {
      if (!(clientNamespaces as readonly (string | undefined)[]).includes(namespace)) {
        missing.push(`${file}: ${namespace}`);
      }
    }
  }
  expect(missing).toEqual([]);
});
