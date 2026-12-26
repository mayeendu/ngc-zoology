import "server-only";
import type { Me } from "@ngc/contracts";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { getMe } from "./session";

/**
 * For admin pages: sends signed-out visitors to the sign-in page and shows everyone else
 * "not found". The API checks the role again for every request.
 */
export async function requireAdmin(locale: string, path: string): Promise<Me | "unavailable"> {
  const me = await getMe();
  if (me === null) {
    return redirect({
      href: { pathname: "/sign-in", query: { next: `/${locale}${path}` } },
      locale,
    });
  }
  if (me !== "unavailable" && (me.role !== "admin" || me.status !== "active")) notFound();
  return me;
}
