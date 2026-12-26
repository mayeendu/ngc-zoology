/**
 * Texts that components running in the browser need. Every public page carries them, so keep the
 * list short: components that run on the server can use any text without adding it here.
 * The admin layout sends all texts to the admin pages.
 */
export const clientNamespaces = [
  "Nav",
  "Language",
  "Theme",
  "Share",
  "Auth",
  "Dashboard",
  "Toast",
] as const;
