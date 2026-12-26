import { z } from "zod";
import { contentText } from "./content";
import { Locale } from "./enums";
import { CursorQuery } from "./pagination";
import { bilingual, linkTo, OfficePhone } from "./person";

const Timestamp = z.iso.datetime();

/** The department office, as confirmed by the department. Anything empty is not shown. */
export const OfficeDetails = z.object({
  address: bilingual(300),
  /** How to find the office from the college gate, in words. */
  directions: bilingual(1000),
  hours: bilingual(300),
  email: z.email().max(200).nullable(),
  phone: OfficePhone.nullable(),
  /** The map pin, on Google Maps or OpenStreetMap. */
  mapUrl: linkTo("(google\\.com|maps\\.app\\.goo\\.gl|openstreetmap\\.org)").nullable(),
});
export type OfficeDetails = z.infer<typeof OfficeDetails>;

/** `updatedAt` is null until the details are saved for the first time. */
export const ManagedOffice = OfficeDetails.extend({ updatedAt: Timestamp.nullable() });
export type ManagedOffice = z.infer<typeof ManagedOffice>;
export const OfficeUpdate = z.object({
  office: OfficeDetails,
  updatedAt: ManagedOffice.shape.updatedAt,
});
export type OfficeUpdate = z.infer<typeof OfficeUpdate>;

/** Closed enquiries are deleted after this many days (decision 9, default). */
export const ENQUIRY_RETENTION_DAYS = 90;

export const EnquiryInput = z.object({
  name: contentText(120),
  email: z.email().max(200),
  subject: contentText(150),
  message: contentText(4000),
  /** The language of the page, so the office can answer in it. */
  language: Locale,
});
export type EnquiryInput = z.infer<typeof EnquiryInput>;

/** `homepage` is hidden from people. Only automatic form fillers write something in it. */
export const EnquiryRequest = EnquiryInput.extend({ homepage: z.string().max(500).default("") });

export const EnquiryReceipt = z.object({ reference: z.string() });
export type EnquiryReceipt = z.infer<typeof EnquiryReceipt>;

export const EnquiryStatus = z.enum(["open", "closed"]);
export type EnquiryStatus = z.infer<typeof EnquiryStatus>;

export const ManagedEnquiry = EnquiryInput.extend({
  id: z.string(),
  reference: z.string(),
  status: EnquiryStatus,
  /** The admin who answers. */
  assigneeId: z.string().nullable(),
  /** What the office answered. The visitor does not see it here. */
  response: z.string(),
  createdAt: Timestamp,
  updatedAt: Timestamp,
  /** Null while the enquiry is open. */
  deleteAt: Timestamp.nullable(),
});
export type ManagedEnquiry = z.infer<typeof ManagedEnquiry>;

export const EnquiryQuery = CursorQuery.extend({
  status: EnquiryStatus.default("open"),
  /** Part of a reference number, name, email or subject. */
  q: z.string().trim().max(100).normalize("NFC").optional(),
});
export type EnquiryQuery = z.infer<typeof EnquiryQuery>;

export const EnquiryUpdate = z.object({
  assigneeId: z
    .string()
    .regex(/^[0-9a-f]{24}$/)
    .nullable(),
  response: contentText(4000).or(z.literal("")),
  status: EnquiryStatus,
  updatedAt: Timestamp,
});
export type EnquiryUpdate = z.infer<typeof EnquiryUpdate>;

/** An admin who can be asked to answer an enquiry. */
export const Assignee = z.object({ id: z.string(), name: z.string() });
export type Assignee = z.infer<typeof Assignee>;
