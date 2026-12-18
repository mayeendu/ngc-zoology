import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Redirects "/" and unprefixed paths to /bn or /en based on the visitor's saved choice or browser language.
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next.js internals and files with an extension (images, fonts, icons).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
