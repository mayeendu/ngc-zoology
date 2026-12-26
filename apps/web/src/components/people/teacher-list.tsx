import type { TeacherSummary } from "@ngc/contracts";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { designationOf, pickList, pickText } from "@/lib/people";
import { Initials } from "./initials";

/** Teachers with their designation and research interests. Each interest searches for itself. */
export async function TeacherList({
  teachers,
  headingLevel: Heading = "h2",
}: {
  teachers: TeacherSummary[];
  headingLevel?: "h2" | "h3";
}) {
  const t = await getTranslations("People");
  const locale = await getLocale();
  return (
    <ul className="grid gap-x-12 border-t border-border lg:grid-cols-2">
      {teachers.map((teacher) => {
        const name = teacher.name[locale as AppLocale];
        const role = pickText(teacher.role, locale);
        const interests = pickList(teacher.interests, locale);
        return (
          <li key={teacher.slug} className="flex gap-4 border-b border-border py-6 md:gap-6">
            <Initials name={name} />
            <div className="min-w-0">
              <Heading className="break-words font-display text-xl leading-snug lg:text-2xl">
                <Link
                  href={`/teachers/${teacher.slug}`}
                  className="text-heading underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-[var(--duration-press)] hover:decoration-accent"
                >
                  {name}
                </Link>
              </Heading>
              <p className="mt-1">{designationOf(teacher, locale)}</p>
              {role && (
                <p lang={role.lang} className="text-muted-foreground">
                  {role.value}
                </p>
              )}
              {interests.value.length > 0 && (
                <ul
                  aria-label={t("interests")}
                  lang={interests.lang}
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {interests.value.map((interest) => (
                    <li key={interest}>
                      <Link
                        href={`/teachers?${new URLSearchParams({ q: interest })}`}
                        className="inline-flex min-h-8 items-center rounded-control border border-border bg-surface px-3 text-sm text-foreground no-underline transition-colors duration-[var(--duration-press)] hover:bg-soft"
                      >
                        {interest}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
