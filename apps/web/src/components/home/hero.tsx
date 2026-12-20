import { buttonVariants } from "@ngc/ui";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getImageProps } from "next/image";
import desktopImage from "@/assets/hero-desktop.jpg";
import phoneImage from "@/assets/hero-phone.jpg";
import { Link } from "@/i18n/navigation";

// Below this width the picture sits under the text; above it, beside the text.
const WIDE = "(min-width: 1240px)";

/** A collage of real animals. art/render-banner.mjs builds it; photo-credits.ts credits it. */
export async function Hero() {
  const t = await getTranslations("Home");
  // getImageProps gives responsive pictures without sending the Image component to browsers.
  const { props: wide } = getImageProps({ src: desktopImage, alt: "", sizes: "100vw" });
  const { props: narrow } = getImageProps({
    src: phoneImage,
    alt: t("heroImageAlt"),
    sizes: "100vw",
    loading: "eager",
    fetchPriority: "high",
  });

  return (
    <section className="relative isolate overflow-hidden bg-hero-panel text-hero-panel-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-col px-4 pb-8 pt-10 md:px-6 md:pt-14 wide:min-h-[min(max(46rem,47vw),calc(100svh-4rem))] wide:justify-center wide:pb-32 wide:pt-12">
        {/* Widths use em and rem: "ch" changes when a font loads, which moves the page. */}
        {/* The message has one sentence per line. */}
        <h1 className="whitespace-pre-line text-[2.25rem] font-medium leading-[1.1] text-hero-panel-foreground sm:text-[2.5rem] md:text-[3.5rem] lg:text-[3.75rem] lg:leading-[1.06] [&:lang(bn)]:leading-[1.22] lg:[&:lang(en)]:tracking-[-0.02em]">
          {t("heroTitle")}
        </h1>
        <p className="mt-5 max-w-[29rem] text-lg leading-relaxed">{t("heroBody")}</p>
        <p className="mt-4 font-display text-xl text-accent lg:text-2xl">{t("heroTagline")}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/about"
            className={buttonVariants({
              variant: "accent",
              size: "lg",
              className: "no-underline",
            })}
          >
            {t("exploreDepartment")}
          </Link>
          <Link
            href="/academics"
            className={buttonVariants({
              variant: "onDark",
              size: "lg",
              className: "no-underline",
            })}
          >
            {t("discoverAcademics")}
            <ArrowRight aria-hidden className="size-5" />
          </Link>
        </div>
      </div>

      <figure className="relative -z-10 wide:absolute wide:inset-0">
        <picture>
          <source media={WIDE} srcSet={wide.srcSet} sizes={wide.sizes} />
          {/* eslint-disable-next-line @next/next/no-img-element -- built by getImageProps above */}
          <img
            {...narrow}
            alt={narrow.alt}
            className="hero-image aspect-[5/4] h-auto w-full object-cover object-top md:aspect-[4/3] wide:aspect-auto wide:h-full wide:object-[100%_30%]"
          />
        </picture>
      </figure>
    </section>
  );
}
