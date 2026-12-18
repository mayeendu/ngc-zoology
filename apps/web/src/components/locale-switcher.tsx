"use client";

import { buttonVariants } from "@ngc/ui";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

/** Switches between বাংলা and English on the same page. */
export function LocaleSwitcher() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "bn" ? "en" : "bn";

  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      lang={other}
      aria-label={t("switchToLabel")}
      className={buttonVariants({ variant: "ghost", size: "md", className: "px-2 sm:px-4" })}
    >
      {t("switchTo")}
    </Link>
  );
}
