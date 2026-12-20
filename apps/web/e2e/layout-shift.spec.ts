import { expect, test } from "@playwright/test";

const MAX_SHIFT = 0.05;

// Phones and computers have different Bangla fonts, or none. These sizes stand in for them.
const deviceFontSizes = [60, 100, 150];

for (const path of ["/bn", "/bn/sign-in", "/en"]) {
  for (const size of deviceFontSizes) {
    test(`${path} stays still while fonts load (device font at ${size}%)`, async ({ page }) => {
      await page.route("**/*.css", async (route) => {
        const response = await route.fetch();
        const deviceFont = `
          @font-face { font-family: "Device Bangla"; src: local("Nirmala UI"), local("Noto Sans Bengali"); size-adjust: ${size}%; }
          html:lang(bn) {
            --font-sans-family: var(--font-inter), var(--font-noto-sans-bengali), "Device Bangla";
            --font-display-family: var(--font-fraunces), var(--font-noto-serif-bengali), "Device Bangla";
          }`;
        await route.fulfill({ response, body: (await response.text()) + deviceFont });
      });
      // A slow connection: the text is already on screen when the fonts arrive.
      await page.route("**/*.woff2", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        await route.continue();
      });
      await page.addInitScript(() => {
        const state = window as unknown as { layoutShift: number };
        state.layoutShift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            state.layoutShift += (entry as unknown as { value: number }).value;
          }
        }).observe({ type: "layout-shift", buffered: true });
      });

      await page.goto(path, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      );
      const shift = await page.evaluate(
        () => (window as unknown as { layoutShift: number }).layoutShift,
      );
      console.log(`${path} at ${size}%: layout shift ${shift.toFixed(3)}`);
      expect(shift).toBeLessThanOrEqual(MAX_SHIFT);
    });
  }
}
