export const navItems = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "people", href: "/teachers" },
  { key: "academics", href: "/academics" },
  { key: "notices", href: "/notices" },
  { key: "resources", href: "/resources" },
  { key: "contact", href: "/contact" },
] as const;

/** True for the item's own page and the pages under it. Home only matches itself. */
export function isCurrentSection(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}
