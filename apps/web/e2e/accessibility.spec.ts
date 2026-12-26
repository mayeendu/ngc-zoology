import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const paths = [
  "",
  "/photo-credits",
  "/notices",
  "/notices?view=archive&q=exam",
  "/events",
  "/events?view=past",
  "/teachers",
  "/teachers?q=fish",
  "/staff",
  "/contact",
  "/about",
  "/academics/routine",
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

    test("open news list in the header", async ({ page }, { project }) => {
      test.skip(project.name !== "desktop", "Phones show these links in the menu");
      await page.goto("/en");
      const menu = page.getByRole("navigation", { name: "Main navigation" });
      const button = menu.getByRole("button", { name: "News & Events" });
      const link = menu.getByRole("link", { name: "Exam notices" });
      await expect(link).toBeHidden();
      await button.press("Enter");
      await expect(link).toBeVisible();
      await expectNoViolations(page);
      await page.keyboard.press("Escape");
      await expect(link).toBeHidden();
      await expect(button).toBeFocused();
    });

    test("open confirmation dialog", async ({ page }) => {
      await page.goto("/en/styleguide");
      await page.getByRole("button", { name: "Delete notice" }).click();
      await expect(page.getByRole("alertdialog")).toBeVisible();
      await expectNoViolations(page);
    });
  });
}
