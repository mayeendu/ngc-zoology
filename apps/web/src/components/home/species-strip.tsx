import { getTranslations } from "next-intl/server";

// From the smallest to the largest. A teacher should confirm the names and sizes before launch.
const species = [
  { id: "paramecium", scientific: "Paramecium caudatum" },
  { id: "mormon", scientific: "Papilio polytes" },
  { id: "magpie-robin", scientific: "Copsychus saularis" },
  { id: "hilsa", scientific: "Tenualosa ilisha" },
  { id: "river-dolphin", scientific: "Platanista gangetica" },
] as const;

/** Five animals in order of size, drawn as one picture that moves from the laboratory to the field. */
export async function SpeciesStrip() {
  const t = await getTranslations("Home");

  return (
    <section
      aria-labelledby="scale-title"
      className="mx-auto max-w-[1200px] px-4 normal-nums md:px-6"
    >
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
        <h2
          id="scale-title"
          className="text-[1.875rem] leading-[1.15] lg:col-span-6 lg:text-[2.75rem] lg:leading-[1.1]"
        >
          {t("scaleTitle")}
        </h2>
        <p className="max-w-[34rem] text-muted-foreground lg:col-span-5 lg:col-start-8">
          {t("scaleBody")}
        </p>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-5 md:gap-x-0 lg:mt-12">
        {species.map(({ id, scientific }) => (
          <li key={id} className="group/plate first:col-span-2 md:first:col-span-1">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- small SVG, nothing to optimize */}
              <img
                src={`/plates/${id}.svg`}
                alt=""
                width={400}
                height={480}
                loading="lazy"
                decoding="async"
                className="aspect-[5/6] w-full rounded-card object-cover group-first/plate:aspect-[8/5] md:rounded-none md:group-first/plate:aspect-[5/6] md:group-first/plate:rounded-l-card md:group-last/plate:rounded-r-card"
              />
              <figcaption className="mt-4 md:pr-4">
                <p className="font-display text-2xl text-heading lg:text-[1.75rem]">
                  {t(`species.${id}.size`)}
                </p>
                <p className="mt-1 font-medium">{t(`species.${id}.name`)}</p>
                <p lang="la" className="text-sm italic text-muted-foreground">
                  {scientific}
                </p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
