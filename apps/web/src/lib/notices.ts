import { NoticeQuery } from "@ngc/contracts";
import type { SearchParams } from "./content";

export type NoticeFilters = Partial<
  Record<"q" | "category" | "from" | "to" | "view" | "sort" | "cursor", string>
>;

const filterKeys = ["q", "category", "from", "to", "view", "sort", "cursor"] as const;

/** Keeps the valid filters from the address and ignores the rest, so old links still work. */
export function readNoticeFilters(params: SearchParams): NoticeFilters {
  const filters: NoticeFilters = {};
  for (const key of filterKeys) {
    const value = [params[key]].flat()[0]?.trim();
    if (value && NoticeQuery.shape[key].safeParse(value).success) filters[key] = value;
  }
  return filters;
}

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Published in the last seven days. */
export const isNew = (publishedAt: string, now = Date.now()) =>
  now - new Date(publishedAt).getTime() < WEEK;
