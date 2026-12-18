import { defineRouting } from "next-intl/routing";

/**
 * Every public page lives at /bn/… and /en/… (spec section 05).
 * First-time visitors get their browser's language, or Bangla if it is unknown (decision 2 default).
 */
export const routing = defineRouting({
  locales: ["bn", "en"],
  defaultLocale: "bn",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];
