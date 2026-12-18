import type { RequestHandler } from "express";

/**
 * Private by default: every API response is `no-store` unless a route opts in to
 * public caching with `publicCache()` (spec section 11).
 */
export const noStoreByDefault: RequestHandler = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};

/** Lets the CDN cache a public list briefly and serve a stale copy while it refreshes. */
export const publicCache =
  (maxAgeSeconds = 60, staleSeconds = 300): RequestHandler =>
  (_req, res, next) => {
    res.set(
      "Cache-Control",
      `public, max-age=0, s-maxage=${maxAgeSeconds}, stale-while-revalidate=${staleSeconds}`,
    );
    next();
  };
