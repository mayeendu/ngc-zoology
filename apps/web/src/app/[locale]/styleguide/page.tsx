import { Button } from "@ngc/ui";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

// Admin-only once sign-in exists (spec section 03). Never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

const swatches = [
  ["Forest 900", "#0E3A2D", "Hero panels, footer, headings"],
  ["Forest 700", "#124737", "Primary buttons, links"],
  ["Moss 500", "#2F7A5C", "Hover states, tags, charts"],
  ["Mint 100", "#E4F1EA", "Selected rows, callouts"],
  ["Ivory", "#FAF8F1", "Page background"],
  ["Paper", "#FFFFFF", "Cards, dialogs, tables"],
  ["Ink", "#162C30", "Body text and icons"],
  ["Slate", "#5B6B66", "Captions, meta"],
  ["Amber", "#E4AD45", "Highlights, focus ring"],
  ["Clay", "#B4432B", "Urgent, errors"],
  ["Night", "#0F1A17", "Dark theme background"],
] as const;

export default async function StyleguidePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Styleguide");

  return (
    <div className="mx-auto max-w-[1200px] space-y-16 px-4 py-12 md:px-6">
      <header>
        <h1>{t("title")}</h1>
        <p className="mt-3 max-w-[70ch] text-muted-foreground">{t("intro")}</p>
      </header>

      <section aria-labelledby="colours">
        <h2 id="colours">{t("colours")}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {swatches.map(([name, hex, use]) => (
            <li key={name} className="overflow-hidden rounded-card border border-border bg-surface">
              <div className="h-20" style={{ backgroundColor: hex }} />
              <div className="p-3 text-sm">
                <p className="font-medium">{name}</p>
                <p className="font-mono text-muted-foreground">{hex}</p>
                <p className="mt-1 text-muted-foreground">{use}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="type" className="space-y-4">
        <h2 id="type">{t("type")}</h2>
        <p className="font-display text-[2.25rem] leading-[1.1] text-heading lg:text-[3.5rem]">
          Display · প্রাণিবিদ্যা
        </p>
        <p className="font-display text-[1.875rem] text-heading lg:text-[2.5rem]">
          H1 · Heading one
        </p>
        <p className="font-display text-[1.5rem] text-heading lg:text-[1.875rem]">
          H2 · Heading two
        </p>
        <p className="text-[1.1875rem] font-semibold text-heading lg:text-[1.375rem]">
          H3 · Card title
        </p>
        <p className="max-w-[70ch]">
          Body · Explore animal life, from the structures we study in the laboratory to the wildlife
          we observe across Bangladesh.
        </p>
        <p className="max-w-[70ch]" lang="bn">
          বডি · পরীক্ষাগারে অধ্যয়ন করা গঠন থেকে শুরু করে সারা বাংলাদেশে পর্যবেক্ষণ করা বন্যপ্রাণী পর্যন্ত।
        </p>
        <p className="text-sm text-muted-foreground">Small · Captions, meta, table cells</p>
      </section>

      <section aria-labelledby="buttons" className="space-y-4">
        <h2 id="buttons">{t("buttons")}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium (44px)</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>
    </div>
  );
}
