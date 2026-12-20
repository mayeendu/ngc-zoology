import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

const MAX_KB = 150; // Spec section 09: compressed JavaScript on first load of public pages.

for (const path of ["/bn", "/en"]) {
  test(`${path} loads at most ${MAX_KB} KB of JavaScript`, async ({ request }, { project }) => {
    test.skip(project.name !== "phone", "The same files load on every screen size");

    const html = await (await request.get(path)).text();
    const scripts = [...html.matchAll(/<script\b[^>]*>/g)]
      .map(([tag]) => tag)
      .filter((tag) => !/\snomodule/i.test(tag)) // Only for very old browsers.
      .flatMap((tag) => /\ssrc="([^"]+)"/.exec(tag)?.[1] ?? []);
    expect(scripts.length).toBeGreaterThan(0);

    let bytes = 0;
    for (const src of new Set(scripts)) {
      const response = await request.get(src);
      expect(response.ok()).toBe(true);
      bytes += gzipSync(await response.body()).length;
    }
    const kb = Math.round(bytes / 1024);
    console.warn(`${path}: ${kb} KB of JavaScript`);
    expect(kb).toBeLessThanOrEqual(MAX_KB);
  });
}
