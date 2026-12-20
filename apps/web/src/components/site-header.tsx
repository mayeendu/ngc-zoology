import { Button } from "@ngc/ui";
import { Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export async function SiteHeader() {
  const t = await getTranslations();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex max-w-[1200px] items-center gap-1 px-4 py-2 md:gap-4 md:px-6">
        <Link
          href="/"
          className="mr-auto flex min-w-0 flex-col whitespace-nowrap leading-tight no-underline"
        >
          <span className="font-display text-[0.9375rem] font-semibold text-heading sm:text-base md:text-lg">
            {t("Site.department")}
          </span>
          <span className="text-xs text-muted-foreground md:text-sm">{t("Site.college")}</span>
        </Link>

        {/* Below this width, the links are in the mobile menu. */}
        <nav aria-label={t("Nav.label")} className="hidden min-[1240px]:block">
          <NavLinks
            className="flex items-center gap-1"
            linkClassName="whitespace-nowrap px-2 py-2 text-sm"
          />
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 md:gap-1">
          <Button variant="ghost" size="icon" aria-label={t("Nav.search")} title={t("Nav.search")}>
            <Search aria-hidden />
          </Button>
          <LocaleSwitcher />
          {/* On phones, the theme and sign-in controls are in the mobile menu. */}
          <div className="hidden items-center gap-1 md:flex">
            <ThemeToggle />
            <Button asChild>
              <Link href="/sign-in" className="no-underline">
                {t("Nav.signIn")}
              </Link>
            </Button>
          </div>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
