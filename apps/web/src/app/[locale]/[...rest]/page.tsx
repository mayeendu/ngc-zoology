import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Link } from "@/i18n/navigation";
import { upcomingTitle } from "@/lib/upcoming";

type Props = { params: Promise<{ locale: string; rest: string[] }> };

const meanwhile = [
  { key: "notices", href: "/notices" },
  { key: "people", href: "/teachers" },
  { key: "contact", href: "/contact" },
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, rest } = await params;
  const title = upcomingTitle(rest.join("/"));
  if (!title) return {};
  const t = await getTranslations({ locale });
  return { title: t(title), robots: { index: false } };
}

/** Pages in the menu that are not built yet. Any other unknown address gets the 404 page. */
export default async function CatchAllPage({ params }: Props) {
  const { locale, rest } = await params;
  setRequestLocale(locale);
  const title = upcomingTitle(rest.join("/"));
  if (!title) notFound();
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs current={t(title)} />
      <h1>{t(title)}</h1>
      <p className="mt-6 max-w-[36rem] text-lg">{t("Upcoming.body")}</p>
      <h2 className="mt-12 text-2xl">{t("Upcoming.meanwhile")}</h2>
      <ul className="mt-2">
        {meanwhile.map(({ key, href }) => (
          <li key={key}>
            <Link href={href} className="inline-flex min-h-11 items-center underline">
              {t(`Nav.${key}`)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
