import { z } from "zod";

export const PAGE_LIMIT_DEFAULT = 20;
export const PAGE_LIMIT_MAX = 100;

/** Query for cursor-based pagination (spec section 11): `?cursor=…&limit=…`. */
export const CursorQuery = z.object({
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(PAGE_LIMIT_MAX).default(PAGE_LIMIT_DEFAULT),
});
export type CursorQuery = z.infer<typeof CursorQuery>;

/** `meta` returned with every paginated list. `nextCursor` is null on the last page. */
export const PageMeta = z.object({
  nextCursor: z.string().nullable(),
  limit: z.number().int(),
});
export type PageMeta = z.infer<typeof PageMeta>;
