"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { type FocusEvent, useEffect, useId, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { isCurrentSection, type NavItem, navItems } from "./nav-items";

/** The nine main links in the header bar, for wide screens. */
export function NavBar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <ul className="-mx-3 flex justify-between">
      {navItems.map((item) => {
        const current = isCurrentSection(pathname, item.href);
        const className = `flex h-14 items-center gap-1 whitespace-nowrap border-b-[3px] px-3 pt-[3px] text-base font-medium no-underline transition-colors duration-[var(--duration-press)] hover:border-border focus-visible:-outline-offset-4 ${current ? "border-accent text-heading hover:border-accent" : "border-transparent text-foreground"}`;
        return (
          <li key={item.key} className="relative">
            {item.links ? (
              <NavMenu item={item} current={current} className={className} />
            ) : (
              <Link
                href={item.href}
                aria-current={current ? (pathname === item.href ? "page" : "true") : undefined}
                className={className}
              >
                {t(item.key)}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Opens on click, never on hover. Closes on Escape, on a click outside and when focus leaves. */
function NavMenu({
  item,
  current,
  className,
}: {
  item: NavItem;
  current: boolean;
  className: string;
}) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onBlur = (event: FocusEvent) => {
    // Without a next element, the click handler above decides.
    if (event.relatedTarget && !box.current?.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    <div ref={box} onBlur={onBlur}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-current={current ? "true" : undefined}
        onClick={() => setOpen(!open)}
        className={className}
      >
        {t(item.key)}
        <ChevronDown aria-hidden className={`size-4 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        id={id}
        hidden={!open}
        className="absolute right-0 top-full z-50 min-w-56 rounded-b-card border border-border bg-background py-2 shadow-raised"
      >
        {item.links?.map(({ key, href }) => (
          <li key={key}>
            <Link
              href={href}
              onClick={() => setOpen(false)}
              aria-current={pathname === href ? "page" : undefined}
              className="flex min-h-12 items-center px-5 text-base text-foreground no-underline hover:bg-soft focus-visible:-outline-offset-4"
            >
              {t(key)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The same links as a plain list, for the menu on phones and tablets. Nothing is folded away. */
export function NavList({ onNavigate }: { onNavigate: () => void }) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const row = "flex min-h-12 items-center rounded-control px-3 text-[1.125rem] no-underline";

  return (
    <ul>
      {navItems.map((item) => {
        const current = isCurrentSection(pathname, item.href);
        return (
          <li key={item.key}>
            {item.links ? (
              <>
                <p className={`${row} font-medium`}>{t(item.key)}</p>
                <ul className="mb-2 ml-3 border-l-2 border-border pl-2">
                  {item.links.map(({ key, href }) => (
                    <li key={key}>
                      <Link
                        href={href}
                        onClick={onNavigate}
                        aria-current={pathname === href ? "page" : undefined}
                        className={`${row} ${pathname === href ? "bg-soft text-soft-foreground" : "text-foreground hover:bg-soft"}`}
                      >
                        {t(key)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={current ? (pathname === item.href ? "page" : "true") : undefined}
                className={`${row} font-medium ${current ? "bg-soft text-soft-foreground" : "text-foreground hover:bg-soft"}`}
              >
                {t(item.key)}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
