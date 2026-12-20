/**
 * Where to go after sign-in. Only paths on this site are allowed, so a crafted link
 * cannot send someone to another website after they sign in.
 */
export function safeNextPath(next: string | null, origin: string, fallback: string): string {
  if (!next?.startsWith("/")) return fallback;
  try {
    const url = new URL(next, origin);
    return url.origin === origin ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
