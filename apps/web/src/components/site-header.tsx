import { Button } from "@ngc/ui";
import { Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "people", href: "/teachers" },
  { key: "academics", href: "/academics" },
  { key: "notices", href: "/notices" },
  { key: "resources", href: "/resources" },
  { key: "contact", href: "/contact" },
] as const;

export async function SiteHeader() {
  const t = await getTranslations();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex max-w-[1200px] items-center gap-2 px-4 py-2 md:gap-4 md:px-6">
        <Link
          href="/"
          className="mr-auto flex min-w-0 flex-col whitespace-nowrap leading-tight no-underline"
        >
          <span className="font-display text-base font-semibold text-heading sm:text-lg">
            {t("Site.department")}
          </span>
          <span className="text-xs text-muted-foreground sm:text-sm">{t("Site.college")}</span>
        </Link>

        <nav aria-label={t("Nav.label")} className="hidden min-[1240px]:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="whitespace-nowrap rounded-control px-2 py-2 text-sm font-medium text-foreground no-underline hover:bg-soft"
                >
                  {t(`Nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <Button variant="ghost" size="icon" aria-label={t("Nav.search")} title={t("Nav.search")}>
            <Search aria-hidden />
          </Button>
          <LocaleSwitcher />
          <ThemeToggle />
          <Button asChild className="hidden md:inline-flex">
            <Link href="/sign-in" className="no-underline">
              {t("Nav.signIn")}
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
