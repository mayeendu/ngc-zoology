import { type Bilingual, designationLabels, type Locale, type TeacherDetail } from "@ngc/contracts";
import { escapeText, toLines } from "../content/text-file";

const organization: Record<Locale, string> = {
  en: "Narsingdi Government College;Department of Zoology",
  bn: "নরসিংদী সরকারি কলেজ;প্রাণিবিদ্যা বিভাগ",
};

/** One teacher as a vCard 3.0 file, the version that phones read most reliably. */
export function toContactCard(teacher: TeacherDetail, locale: Locale, webOrigin: string): string {
  const other = locale === "bn" ? "en" : "bn";
  const read = (text: Bilingual) => text[locale] || text[other];
  const title = [designationLabels[locale][teacher.designation], read(teacher.role)];
  const name = escapeText(read(teacher.name));
  return toLines([
    "BEGIN:VCARD",
    "VERSION:3.0",
    // Names here do not split into a family name and a given name.
    `N:;${name};;;`,
    `FN:${name}`,
    `ORG:${organization[locale]}`,
    `TITLE:${escapeText(title.filter(Boolean).join(", "))}`,
    ...(teacher.email ? [`EMAIL;TYPE=WORK:${teacher.email}`] : []),
    ...(teacher.phone ? [`TEL;TYPE=WORK,VOICE:${teacher.phone}`] : []),
    `URL:${webOrigin}/${locale}/teachers/${teacher.slug}`,
    "END:VCARD",
  ]);
}
