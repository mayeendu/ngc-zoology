import { z } from "zod";
import { ContentMeta, ContentStatusChange, contentText } from "./content";
import type { Locale } from "./enums";

const optionalText = (max: number) => contentText(max).or(z.literal("")).default("");

/** The same text in both languages. An empty text has not been translated yet. */
export const bilingual = (max: number) =>
  z.object({ bn: optionalText(max), en: optionalText(max) });
export type Bilingual = { bn: string; en: string };

const needsOne = (max: number) =>
  bilingual(max).refine((text) => text.bn || text.en, {
    path: ["bn"],
    message: "Write this in at least one language",
  });

const tags = z.array(contentText(60)).max(6);
/** One entry per line in the admin form. */
const lines = (count: number, max: number) => z.array(contentText(max)).max(count);

/** Highest first: teachers are listed in this order. */
export const Designation = z.enum([
  "professor",
  "associate_professor",
  "assistant_professor",
  "lecturer",
  "other",
]);
export type Designation = z.infer<typeof Designation>;

/** Used by the website and by the contact files that the API makes. */
export const designationLabels: Record<Locale, Record<Designation, string>> = {
  en: {
    professor: "Professor",
    associate_professor: "Associate Professor",
    assistant_professor: "Assistant Professor",
    lecturer: "Lecturer",
    other: "Teacher",
  },
  bn: {
    professor: "অধ্যাপক",
    associate_professor: "সহযোগী অধ্যাপক",
    assistant_professor: "সহকারী অধ্যাপক",
    lecturer: "প্রভাষক",
    other: "শিক্ষক",
  },
};

/** Bangladeshi mobile numbers, with or without the country code. */
const isMobile = (phone: string) => /^(00)?(88)?01[3-9]/.test(phone.replace(/\D/g, ""));

/** An office line. Personal mobile numbers are never published (spec section 12). */
export const OfficePhone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s()-]{5,30}$/)
  .refine((phone) => !isMobile(phone), "Mobile numbers are not published");

/** A secure link to one website, so a profile cannot link somewhere unexpected. */
export const linkTo = (host: string) =>
  z.url({ protocol: /^https$/, hostname: new RegExp(`(^|\\.)${host}$`) }).max(300);

const sharedFields = {
  name: z.object({ bn: contentText(120), en: contentText(120) }),
  place: bilingual(200),
  hours: bilingual(200),
  email: z.email().max(200).nullable(),
  phone: OfficePhone.nullable(),
};

/** Only admins see these. */
const adminFields = {
  /** Smaller numbers come first. Null uses the normal order. */
  position: z.number().int().min(1).max(999).nullable(),
  /** The person agreed to publish this version. Nothing is published without it. */
  approved: z.boolean(),
};

const teacherFields = {
  ...sharedFields,
  designation: Designation,
  /** An extra role, such as Head of Department. */
  role: bilingual(120),
  bio: needsOne(3000),
  interests: z.object({ bn: tags, en: tags }),
  courses: lines(20, 200),
  education: lines(10, 300),
  /** Full references. A DOI inside becomes a link. */
  publications: lines(40, 600),
  scholarUrl: linkTo("scholar\\.google\\.com").nullable(),
  orcidUrl: linkTo("orcid\\.org").nullable(),
  researchGateUrl: linkTo("researchgate\\.net").nullable(),
};

const staffFields = {
  ...sharedFields,
  post: needsOne(120),
  responsibility: needsOne(200),
  /** What students can come to this person for. */
  help: needsOne(600),
};

export const TeacherInput = z.object({
  ...teacherFields,
  ...adminFields,
  /** Shown on the home page. */
  featured: z.boolean(),
});
export type TeacherInput = z.infer<typeof TeacherInput>;

export const StaffInput = z.object({ ...staffFields, ...adminFields });
export type StaffInput = z.infer<typeof StaffInput>;

const UpdatedAt = z.iso.datetime();
export const TeacherUpdate = z.object({ person: TeacherInput, updatedAt: UpdatedAt });
export const StaffUpdate = z.object({ person: StaffInput, updatedAt: UpdatedAt });

/** People who leave are withdrawn, not kept in an archive. */
export const PersonStatusChange = ContentStatusChange.extend({
  to: ContentStatusChange.shape.to.exclude(["archived"]),
});
export type PersonStatusChange = z.infer<typeof PersonStatusChange>;

export const TeacherDetail = z.object({ slug: z.string(), ...teacherFields });
export type TeacherDetail = z.infer<typeof TeacherDetail>;

export const TeacherSummary = TeacherDetail.pick({
  slug: true,
  name: true,
  designation: true,
  role: true,
  interests: true,
});
export type TeacherSummary = z.infer<typeof TeacherSummary>;

export const StaffMember = z.object({ slug: z.string(), ...staffFields });
export type StaffMember = z.infer<typeof StaffMember>;

const managedFields = {
  ...ContentMeta.omit({ language: true }).shape,
  slug: z.string(),
  updatedAt: UpdatedAt,
};
export const ManagedTeacher = z.object({ ...managedFields, ...TeacherInput.shape });
export type ManagedTeacher = z.infer<typeof ManagedTeacher>;
export const ManagedStaff = z.object({ ...managedFields, ...StaffInput.shape });
export type ManagedStaff = z.infer<typeof ManagedStaff>;

export const TeacherQuery = z.object({
  /** Part of a name or a research interest. */
  q: z.string().trim().max(100).normalize("NFC").optional(),
  featured: z.literal("true").optional(),
});
export type TeacherQuery = z.infer<typeof TeacherQuery>;
