import {
  type Bilingual,
  designationLabels,
  type Locale,
  type TeacherSummary,
} from "@ngc/contracts";

type Picked<T> = { value: T; lang: Locale | undefined };

const other = (locale: string): Locale => (locale === "bn" ? "en" : "bn");

/**
 * The text in the visitor's language, or else in the other one. `lang` is set only for the other
 * language, so that screen readers and fonts treat it correctly. Null when nothing is written.
 */
export function pickText(text: Bilingual, locale: string): Picked<string> | null {
  const own = text[locale as Locale];
  if (own) return { value: own, lang: undefined };
  const lang = other(locale);
  return text[lang] ? { value: text[lang], lang } : null;
}

export function pickList(list: { bn: string[]; en: string[] }, locale: string): Picked<string[]> {
  const own = list[locale as Locale];
  if (own.length > 0) return { value: own, lang: undefined };
  const lang = other(locale);
  return { value: list[lang], lang: list[lang].length > 0 ? lang : undefined };
}

export const designationOf = (teacher: Pick<TeacherSummary, "designation">, locale: string) =>
  designationLabels[locale as Locale][teacher.designation];

const honorific =
  /^(dr|prof|professor|md|mohammad|mr|mrs|ms|mst|ড|ডঃ|ডা|মো|মোঃ|মোছা|মোছাঃ|মোসা|মোসাঃ|প্রফেসর|অধ্যাপক)\.?$/i;

/** One or two letters to show in place of a photo, without titles such as "Dr." */
export function initials(name: string): string {
  const words = name.split(/[\s.]+/).filter(Boolean);
  const main = words.filter((word) => !honorific.test(word));
  const [first, ...rest] = main.length > 0 ? main : words;
  const last = rest.at(-1);
  // The first letter only. Vowel signs and joined letters are too wide for a small circle.
  return [first, last]
    .map((word) => [...(word ?? "")][0]?.toUpperCase() ?? "")
    .join(" ")
    .trim();
}

/** Splits a reference around its DOI, so that the DOI can be a link. */
export function splitDoi(reference: string): { before: string; doi: string; after: string } | null {
  const match = /(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?(10\.\d{4,9}\/[^\s"<>]+)/i.exec(
    reference,
  );
  if (!match?.[1]) return null;
  const doi = match[1].replace(/[.,;)\]]+$/, "");
  const end = match.index + match[0].length - (match[1].length - doi.length);
  return { before: reference.slice(0, match.index), doi, after: reference.slice(end) };
}
