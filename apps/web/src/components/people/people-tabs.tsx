import { getTranslations } from "next-intl/server";
import { TabLinks } from "@/components/tab-links";

export async function PeopleTabs({ current }: { current: "teachers" | "staff" }) {
  const t = await getTranslations("People");
  return (
    <TabLinks
      label={t("tabsLabel")}
      items={(["teachers", "staff"] as const).map((tab) => ({
        label: t(`${tab}.title`),
        href: `/${tab}`,
        current: tab === current,
      }))}
    />
  );
}
