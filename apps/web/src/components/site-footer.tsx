import { getTranslations } from "next-intl/server";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  return (
    <footer className="mt-24 bg-hero-panel text-hero-panel-foreground">
      <div className="mx-auto max-w-[1200px] px-4 py-10 text-sm md:px-6">
        <p>{t("rights", { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
