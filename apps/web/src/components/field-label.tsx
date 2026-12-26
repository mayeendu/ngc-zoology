import { getTranslations } from "next-intl/server";

type Props = {
  /** Names in both languages. The page language decides which one is large. */
  bangla: string;
  english: string;
  scientific: string;
  /** Leave out the exact place of threatened species. */
  place?: string;
  date?: string;
  photographer: string;
  className?: string;
};

/**
 * The label under every animal photo, like the label on a museum specimen: names, where and when
 * it was photographed, and by whom. Use it inside a <figure>.
 */
export async function FieldLabel({
  bangla,
  english,
  scientific,
  place,
  date,
  photographer,
  className = "",
}: Props) {
  const t = await getTranslations("FieldLabel");
  const found = [place, date].filter(Boolean).join(", ");

  return (
    <figcaption
      className={`border-l-4 border-accent pl-4 text-[0.9375rem] leading-normal ${className}`}
    >
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span lang="bn" className="font-display text-xl text-heading">
          {bangla}
        </span>
        <span lang="en" className="font-semibold">
          {english}
        </span>
      </p>
      <p lang="la">{scientific}</p>
      {found && (
        <p lang="en" className="mt-1 text-muted-foreground">
          {found}
        </p>
      )}
      <p className="text-muted-foreground">
        {t("photo")}: <span lang="en">{photographer}</span>
      </p>
    </figcaption>
  );
}
