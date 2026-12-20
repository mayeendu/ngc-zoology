import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type Crumb = { label: string; href: string };

/** The path to this page. Home is added automatically; `current` is the page itself. */
export async function Breadcrumbs({
  parents = [],
  current,
}: {
  parents?: Crumb[];
  current: string;
}) {
  const t = await getTranslations("Nav");

  return (
    <nav aria-label={t("breadcrumbs")}>
      <ol className="flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
        {[{ label: t("home"), href: "/" }, ...parents].map(({ label, href }) => (
          <li key={href} className="flex items-center gap-1">
            <Link href={href} className="inline-flex min-h-11 items-center">
              {label}
            </Link>
            <ChevronRight aria-hidden className="size-4" />
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
