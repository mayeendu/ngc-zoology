import type { Bilingual } from "@ngc/contracts";
import { cn } from "@ngc/ui";
import { getLocale, getTranslations } from "next-intl/server";
import { pickText } from "@/lib/people";

type Person = { place: Bilingual; hours: Bilingual; email: string | null; phone: string | null };

/** Where and when to find someone. Shows only what the person agreed to publish. */
export async function ContactFacts({ person, className }: { person: Person; className?: string }) {
  const t = await getTranslations("People");
  const locale = await getLocale();
  const { email, phone } = person;
  const facts = [
    ...(["place", "hours"] as const).map((key) => {
      const text = pickText(person[key], locale);
      return { key, value: text && <span lang={text.lang}>{text.value}</span> };
    }),
    {
      key: "email" as const,
      value: email && (
        <a href={`mailto:${email}`} className="break-all underline">
          {email}
        </a>
      ),
    },
    {
      key: "phone" as const,
      value: phone && (
        <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="underline">
          {phone}
        </a>
      ),
    },
  ].filter((fact) => fact.value);
  if (facts.length === 0) return null;

  return (
    <dl className={cn("space-y-3", className)}>
      {facts.map(({ key, value }) => (
        <div key={key}>
          <dt className="text-sm text-muted-foreground">{t(key)}</dt>
          <dd className="break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
