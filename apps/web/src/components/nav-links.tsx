"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { isCurrentSection, navItems } from "./nav-items";

type Props = { className: string; linkClassName: string; onNavigate?: () => void };

/** The main navigation links, shared by the header bar and the mobile menu. */
export function NavLinks({ className, linkClassName, onNavigate }: Props) {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <ul className={className}>
      {navItems.map(({ key, href }) => {
        const current = isCurrentSection(pathname, href);
        return (
          <li key={key}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={current ? (pathname === href ? "page" : "true") : undefined}
              className={`rounded-control font-medium no-underline hover:bg-soft ${current ? "bg-soft text-soft-foreground" : "text-foreground"} ${linkClassName}`}
            >
              {t(key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
