import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const paths = [
  "",
  "/photo-credits",
  "/sign-in",
  "/forgot-password",
  "/reset-password",
  "/styleguide",
  "/page-that-does-not-exist",
];

/** Automated WCAG 2.2 A and AA rules. Screen-reader checks are still done by hand. */
async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const summary = violations.map(({ id, help, nodes }) => ({
    id,
    help,
    elements: nodes.map((node) => node.html.slice(0, 160)),
  }));
  expect(summary).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    for (const locale of ["bn", "en"]) {
      for (const path of paths) {
        test(`/${locale}${path}`, async ({ page }) => {
          await page.goto(`/${locale}${path}`);
          await expect(page.locator("h1")).toBeVisible();
          await expectNoViolations(page);

          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
          );
          expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
        });
      }
    }

    test("open mobile menu", async ({ page }, { project }) => {
      test.skip(project.name !== "phone", "The menu button only shows on small screens");
      await page.goto("/en");
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
      await expectNoViolations(page);
    });

    test("open confirmation dialog", async ({ page }) => {
      await page.goto("/en/styleguide");
      await page.getByRole("button", { name: "Delete notice" }).click();
      await expect(page.getByRole("alertdialog")).toBeVisible();
      await expectNoViolations(page);
    });
  });
}
