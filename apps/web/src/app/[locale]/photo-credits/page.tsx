import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { collageLicense, photoCredits } from "@/components/photo-credits";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PhotoCredits" });
  return {
    title: t("title"),
    alternates: {
      canonical: `/${locale}/photo-credits`,
      languages: {
        bn: "/bn/photo-credits",
        en: "/en/photo-credits",
        "x-default": "/bn/photo-credits",
      },
    },
  };
}

export default async function PhotoCreditsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("PhotoCredits");

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs current={t("title")} />
      <h1>{t("title")}</h1>
      <p className="mt-3 max-w-[42rem] text-muted-foreground">
        {t.rich("intro", {
          license: () => (
            <a href={collageLicense.url} className="underline" lang="en">
              {collageLicense.name}
            </a>
          ),
        })}
      </p>
      <ul className="mt-10 grid gap-x-10 md:grid-cols-2">
        {photoCredits.map(({ id, scientific, title, source, photographer, license }) => (
          <li key={id} className="border-t border-border py-5">
            <h2 className="text-lg">
              {t(`animals.${id}`)}{" "}
              <i lang="la" className="text-base font-normal text-muted-foreground">
                {scientific}
              </i>
            </h2>
            <p className="mt-1 break-words" lang="en">
              <a href={source} className="underline">
                {title}
              </a>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("photographer")}: <span lang="en">{photographer}</span>. {t("license")}:{" "}
              <a href={license.url} className="underline" lang="en">
                {license.name}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
