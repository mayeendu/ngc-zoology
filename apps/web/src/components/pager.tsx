import { buttonVariants } from "@ngc/ui";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** Links to the first and next page of a list. Shows nothing when there is only one page. */
export async function Pager({
  firstHref,
  nextHref,
}: {
  firstHref: string | false | null | undefined;
  nextHref: string | false | null | undefined;
}) {
  const t = await getTranslations("Pager");
  if (!firstHref && !nextHref) return null;
  const className = buttonVariants({ variant: "secondary", className: "no-underline" });
  return (
    <nav aria-label={t("label")} className="mt-6 flex flex-wrap gap-3">
      {firstHref && (
        <Link href={firstHref} className={className}>
          {t("first")}
        </Link>
      )}
      {nextHref && (
        <Link href={nextHref} className={className}>
          {t("next")}
        </Link>
      )}
    </nav>
  );
}
