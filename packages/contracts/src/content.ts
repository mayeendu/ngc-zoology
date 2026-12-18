import { z } from "zod";
import { ContentStatus, Locale } from "./enums";

/**
 * Fields every content record stores (spec section 11):
 * status, language, owner, created and revised dates, and a revision number.
 */
export const ContentMeta = z.object({
  id: z.string(),
  status: ContentStatus,
  language: Locale,
  ownerId: z.string(),
  createdAt: z.iso.datetime(),
  revisedAt: z.iso.datetime(),
  revision: z.number().int().min(1),
});
export type ContentMeta = z.infer<typeof ContentMeta>;

/** Allowed editorial transitions: Draft → In review → Scheduled or Published → Archived. */
export const contentTransitions: Record<ContentStatus, readonly ContentStatus[]> = {
  draft: ["in_review"],
  in_review: ["draft", "scheduled", "published"],
  scheduled: ["draft", "published"],
  published: ["archived", "draft"],
  archived: ["draft"],
};

export function canTransition(from: ContentStatus, to: ContentStatus): boolean {
  return contentTransitions[from].includes(to);
}
