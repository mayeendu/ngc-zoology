import { z } from "zod";
import { ContentMeta, contentText as text } from "./content";
import { Locale } from "./enums";
import { CursorQuery } from "./pagination";

/** The office has not confirmed the categories yet (content checklist, section G). */
export const NoticeCategory = z.enum(["general", "academic", "exam", "admission", "event"]);
export type NoticeCategory = z.infer<typeof NoticeCategory>;

const noticeFields = z.object({
  language: Locale,
  title: text(200),
  body: text(20_000),
  category: NoticeCategory,
  /** Who issues the notice, such as the head of the department. */
  issuedBy: text(120),
  effectiveOn: z.iso.date().nullable(),
  /** After this day the notice moves to the archive. */
  deadline: z.iso.date().nullable(),
  urgent: z.boolean(),
  pinned: z.boolean(),
});

/** What an admin writes. Dates are whole days in Bangladesh. */
export const NoticeInput = noticeFields.refine(
  (n) => !n.effectiveOn || !n.deadline || n.deadline >= n.effectiveOn,
  { path: ["deadline"], message: "The deadline is before the effective date" },
);
export type NoticeInput = z.infer<typeof NoticeInput>;

export const CORRECTION_NOTE_MAX = 300;

/** `updatedAt` is the version being edited, so two admins cannot overwrite each other. */
export const NoticeUpdate = z.object({
  notice: NoticeInput,
  updatedAt: z.iso.datetime(),
  /** Required when the text or dates of a published notice change. Visitors can read it. */
  correctionNote: z.string().trim().max(CORRECTION_NOTE_MAX).optional(),
});
export type NoticeUpdate = z.infer<typeof NoticeUpdate>;

export const NoticeCorrection = z.object({
  at: z.iso.datetime(),
  /** Null when the notice was withdrawn, edited and published again. */
  note: z.string().nullable(),
  /** What visitors could read before the correction. */
  previous: z.object({
    title: z.string(),
    body: z.string(),
    issuedBy: z.string(),
    effectiveOn: z.string().nullable(),
    deadline: z.string().nullable(),
  }),
});
export type NoticeCorrection = z.infer<typeof NoticeCorrection>;

export const NoticeSummary = z.object({
  slug: z.string(),
  language: Locale,
  title: z.string(),
  category: NoticeCategory,
  issuedBy: z.string(),
  effectiveOn: z.string().nullable(),
  deadline: z.string().nullable(),
  urgent: z.boolean(),
  pinned: z.boolean(),
  publishedAt: z.iso.datetime(),
  revisedAt: z.iso.datetime(),
  revision: z.number().int(),
});
export type NoticeSummary = z.infer<typeof NoticeSummary>;

export const NoticeDetail = NoticeSummary.extend({
  body: z.string(),
  archived: z.boolean(),
  corrections: z.array(NoticeCorrection),
});
export type NoticeDetail = z.infer<typeof NoticeDetail>;

/** A notice as admins see it. */
export const ManagedNotice = ContentMeta.extend({
  ...noticeFields.shape,
  slug: z.string(),
  updatedAt: z.iso.datetime(),
  publishedAt: z.iso.datetime().nullable(),
});
export type ManagedNotice = z.infer<typeof ManagedNotice>;

export const NoticeQuery = CursorQuery.extend({
  q: z.string().trim().max(100).normalize("NFC").optional(),
  category: NoticeCategory.optional(),
  /** Days in Bangladesh, compared with the day of publishing. */
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  view: z.enum(["current", "archive"]).default("current"),
  sort: z.enum(["newest", "oldest"]).default("newest"),
});
export type NoticeQuery = z.infer<typeof NoticeQuery>;
