type NavKey =
  | "home"
  | "about"
  | "people"
  | "academics"
  | "research"
  | "publications"
  | "students"
  | "news"
  | "contact"
  | "notices"
  | "examNotices"
  | "events";

type NavLink = { key: NavKey; href: string };
/** An item with `links` opens a short list instead of a page. */
export type NavItem = NavLink & { links?: readonly NavLink[] };

export const navItems: readonly NavItem[] = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "people", href: "/teachers" },
  { key: "academics", href: "/academics" },
  { key: "research", href: "/research" },
  { key: "publications", href: "/publications" },
  { key: "students", href: "/students" },
  {
    key: "news",
    href: "/notices",
    links: [
      { key: "notices", href: "/notices" },
      { key: "examNotices", href: "/notices?category=exam" },
      { key: "events", href: "/events" },
    ],
  },
  { key: "contact", href: "/contact" },
];

/** Pages with their own address that belong to a menu item. */
const sectionOf: Record<string, string> = {
  staff: "/teachers",
  events: "/notices",
  resources: "/students",
};

/** True for the item's own page and the pages under it. Home only matches itself. */
export function isCurrentSection(pathname: string, href: string): boolean {
  const first = pathname.split("/")[1] ?? "";
  const section = sectionOf[first] ?? `/${first}`;
  return section === href;
}
