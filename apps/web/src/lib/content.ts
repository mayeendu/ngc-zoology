/** Content that admins review and publish. The same word is used in every address. */
export type ContentSection = "notices" | "events" | "teachers" | "staff";

export type SearchParams = Record<string, string | string[] | undefined>;

/** Turns filters into `?…`, or an empty string when there are none. */
export function toQueryString(filters: Record<string, string | undefined>): string {
  const set = Object.entries(filters).filter((f): f is [string, string] => Boolean(f[1]));
  return set.length > 0 ? `?${new URLSearchParams(set)}` : "";
}

/** A day such as 2026-05-01 as a moment in Bangladesh, ready for date formatting. */
export const dayToDate = (day: string, time = "00:00") => new Date(`${day}T${time}:00+06:00`);

/** Data for search engines (schema.org). `<` is escaped so that text cannot end the script tag. */
export const jsonLd = (data: object) =>
  JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
