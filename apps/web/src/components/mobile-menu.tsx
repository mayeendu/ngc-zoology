"use client";

import { buttonVariants } from "@ngc/ui";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

const iconButton = buttonVariants({ variant: "ghost", size: "icon" });

/**
 * Navigation for screens too narrow for the header links. The native modal dialog keeps
 * keyboard focus inside, closes on Escape and returns focus to the menu button.
 */
export function MobileMenu() {
  const t = useTranslations();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  // The header shows its own links from this width (see site-header.tsx).
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1240px)");
    const onChange = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="min-[1240px]:hidden">
      <button
        type="button"
        className={iconButton}
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={t("Nav.openMenu")}
        title={t("Nav.openMenu")}
      >
        <Menu aria-hidden />
      </button>

      <dialog
        ref={dialog}
        aria-label={t("Nav.menu")}
        // The content fills the dialog, so a click on the dialog itself is on the backdrop.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(20rem,calc(100vw-3rem))] max-w-none overflow-y-auto overscroll-contain bg-background text-foreground transition-transform duration-[var(--duration-overlay)] backdrop:bg-black/50 starting:open:translate-x-full"
      >
        <div className="flex min-h-full flex-col gap-4 p-4">
          <div className="flex items-center justify-between">
            <p className="pl-3 font-display text-lg font-semibold text-heading">{t("Nav.menu")}</p>
            <button
              type="button"
              className={iconButton}
              onClick={close}
              aria-label={t("Nav.closeMenu")}
              title={t("Nav.closeMenu")}
            >
              <X aria-hidden />
            </button>
          </div>

          <nav aria-label={t("Nav.label")}>
            <NavLinks
              className="space-y-1"
              linkClassName="flex min-h-12 items-center px-3 text-base"
              onNavigate={close}
            />
          </nav>

          <div className="mt-auto space-y-4 border-t border-border pt-4 md:hidden">
            <div className="flex items-center justify-between pl-3 text-sm">
              <span aria-hidden>{t("Theme.label")}</span>
              <ThemeToggle />
            </div>
            <Link
              href="/sign-in"
              onClick={close}
              className={buttonVariants({ size: "lg", className: "w-full no-underline" })}
            >
              {t("Nav.signIn")}
            </Link>
          </div>
        </div>
      </dialog>
    </div>
  );
}
