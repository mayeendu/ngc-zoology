import { buttonVariants } from "@ngc/ui";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavBar } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

/**
 * Two rows on wide screens: the names, then the nine main links. Only the links stay in view
 * while scrolling. On smaller screens there is one row, with the links in the menu.
 */
export async function SiteHeader() {
  const t = await getTranslations();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background wide:static">
        <div className="mx-auto flex max-w-[1200px] items-center gap-1 px-4 py-2 md:gap-3 md:px-6 wide:py-3">
          <Link href="/" className="mr-auto flex min-w-0 flex-col leading-tight no-underline">
            <span className="font-display text-lg text-heading md:text-xl wide:text-[1.625rem]">
              {t("Site.department")}
            </span>
            <span className="text-sm text-muted-foreground wide:text-base">
              {t("Site.college")}
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
            <LocaleSwitcher />
            {/* On phones, the theme and sign-in controls are in the menu. */}
            <div className="hidden items-center gap-2 md:flex">
              <ThemeToggle />
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: "secondary", className: "no-underline" })}
              >
                {t("Nav.signIn")}
              </Link>
            </div>
            <MobileMenu />
          </div>
        </div>
      </header>

      <nav
        aria-label={t("Nav.label")}
        className="sticky top-0 z-40 hidden border-b border-border bg-background wide:block"
      >
        <div className="mx-auto max-w-[1200px] px-6">
          <NavBar />
        </div>
      </nav>
    </>
  );
}
