import { z } from "zod";
import { ContentStatus, Locale } from "./enums";
import { CursorQuery } from "./pagination";

/** Unicode writes some Bangla letters in two ways. NFC makes searches match both. */
export const contentText = (max: number) => z.string().trim().min(1).max(max).normalize("NFC");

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

/** `updatedAt` is the version being changed, so two admins cannot overwrite each other. */
export const ContentStatusChange = z.object({
  to: z.enum(["draft", "in_review", "published", "archived"]),
  updatedAt: z.iso.datetime(),
});
export type ContentStatusChange = z.infer<typeof ContentStatusChange>;

/** The list admins see for each kind of content. */
export const ManagedContentQuery = CursorQuery.extend({
  status: ContentStatusChange.shape.to.optional(),
});
export type ManagedContentQuery = z.infer<typeof ManagedContentQuery>;
