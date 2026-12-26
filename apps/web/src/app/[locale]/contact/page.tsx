import { ENQUIRY_RETENTION_DAYS, OfficeDetails } from "@ngc/contracts";
import { cn } from "@ngc/ui";
import { MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { EnquiryForm } from "@/components/contact/enquiry-form";
import { ContactFacts } from "@/components/people/contact-facts";
import { loadPublic } from "@/lib/api";
import { pickText } from "@/lib/people";
import type en from "../../../../messages/en.json";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contact" });
  return {
    title: t("title"),
    description: t("intro"),
    alternates: {
      canonical: `/${locale}/contact`,
      languages: { bn: "/bn/contact", en: "/en/contact", "x-default": "/bn/contact" },
    },
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");
  const format = await getFormatter();
  // The page stays pre-built. Changes appear about a minute after saving.
  const result = await loadPublic("/contact", OfficeDetails, 60);
  const office = result.ok ? result.data : null;
  const directions = office && pickText(office.directions, locale);
  // Nothing is shown until the department has confirmed something.
  const hasDetails =
    office &&
    (directions ||
      office.email ||
      office.phone ||
      office.mapUrl ||
      pickText(office.address, locale) ||
      pickText(office.hours, locale));

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
      <Breadcrumbs current={t("title")} />
      <h1>{t("title")}</h1>
      <p className="mt-3 max-w-[42rem] text-muted-foreground">{t("intro")}</p>

      <div
        className={cn(
          "mt-10 grid items-start gap-10 lg:gap-16",
          hasDetails ? "lg:grid-cols-[1fr_22rem]" : "max-w-[46rem]",
        )}
      >
        {hasDetails && (
          <section
            aria-labelledby="office-title"
            className="rounded-card border border-border bg-surface p-6 lg:order-last"
          >
            <h2 id="office-title" className="mb-4 text-2xl">
              {t("office")}
            </h2>
            <ContactFacts
              person={{ ...office, place: office.address }}
              className="whitespace-pre-line"
            />
            {directions && (
              <>
                <h3 className="mt-4 text-sm font-normal text-muted-foreground">
                  {t("directions")}
                </h3>
                <p lang={directions.lang} className="whitespace-pre-line break-words">
                  {directions.value}
                </p>
              </>
            )}
            {office.mapUrl && (
              <a
                href={office.mapUrl}
                className="mt-4 inline-flex min-h-11 items-center gap-2 underline"
              >
                <MapPin aria-hidden className="size-5" />
                {t("openMap")}
              </a>
            )}
          </section>
        )}
        <section aria-labelledby="message-title" className="min-w-0">
          <h2 id="message-title" className="mb-6">
            {t("messageTitle")}
          </h2>
          <EnquiryForm
            locale={locale}
            texts={{
              ...(t.raw("form") as typeof en.Contact.form),
              privacy: t("form.privacy", { days: format.number(ENQUIRY_RETENTION_DAYS) }),
            }}
          />
        </section>
      </div>
    </div>
  );
}
