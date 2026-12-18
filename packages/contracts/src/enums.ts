import { z } from "zod";

/** The three account roles (spec section 01). Staff are directory entries, not accounts. */
export const Role = z.enum(["student", "teacher", "admin"]);
export type Role = z.infer<typeof Role>;

/** Account life cycle (role matrix: pending → active, or rejected; any account can be deactivated). */
export const AccountStatus = z.enum(["pending", "active", "rejected", "deactivated"]);
export type AccountStatus = z.infer<typeof AccountStatus>;

/** Editorial workflow shared by all content (spec section 12). */
export const ContentStatus = z.enum(["draft", "in_review", "scheduled", "published", "archived"]);
export type ContentStatus = z.infer<typeof ContentStatus>;

/** Supported content and interface languages. */
export const Locale = z.enum(["bn", "en"]);
export type Locale = z.infer<typeof Locale>;

/** Who a notice or resource is visible to. */
export const Visibility = z.enum(["public", "students", "cohort", "course"]);
export type Visibility = z.infer<typeof Visibility>;
