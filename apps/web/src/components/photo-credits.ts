const BY_SA_4 = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };
const BY_SA_2_5 = { name: "CC BY-SA 2.5", url: "https://creativecommons.org/licenses/by-sa/2.5/" };
const BY_4 = { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" };

const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}.jpg`;

/** The collage includes "share alike" photos, so it has the same license. */
export const collageLicense = BY_SA_4;

/** Photos in the homepage banner. The licenses require these credits: keep them up to date. */
export const photoCredits = [
  {
    id: "tiger",
    scientific: "Panthera tigris",
    title: "Tiger 1 (India)",
    photographer: "Fitindia",
    license: BY_SA_4,
  },
  {
    id: "kingfisher",
    scientific: "Alcedo atthis",
    title: "Common Kingfisher Alcedo atthis",
    photographer: "Andreas Trepte",
    license: BY_SA_2_5,
  },
  {
    id: "magpie-robin",
    scientific: "Copsychus saularis",
    title: "Oriental magpie-robin (Copsychus saularis ceylonensis) male",
    photographer: "Charles J. Sharp",
    license: BY_SA_4,
  },
  {
    id: "owlet",
    scientific: "Athene brama",
    title: "Spotted Owlet, Hooghly, West Bengal, India",
    photographer: "Atudu",
    license: BY_SA_4,
  },
  {
    id: "frog",
    scientific: "Polypedates bengalensis",
    title: "Polypedates bengalensis closeup",
    photographer: "Kingshuk Mondal",
    license: BY_4,
  },
  {
    id: "gharial",
    scientific: "Gavialis gangeticus",
    title: "Gharial (Gavialis gangeticus) female head",
    photographer: "Charles J. Sharp",
    license: BY_SA_4,
  },
  {
    id: "turtle",
    scientific: "Chelonia mydas",
    title: "Green sea turtle (Chelonia mydas) Moorea",
    photographer: "Charles J. Sharp",
    license: BY_SA_4,
  },
  {
    id: "macaque",
    scientific: "Macaca mulatta",
    title: "Rhesus macaque (Macaca mulatta mulatta), male, Gokarna",
    photographer: "Charles J. Sharp",
    license: BY_SA_4,
  },
  {
    id: "butterfly",
    scientific: "Papilio polytes",
    title: "Papilio polytes in Sundarbans National Park May 2025 by Tisha Mukherjee 01",
    photographer: "Tisha Mukherjee",
    license: BY_SA_4,
  },
  {
    id: "spider",
    scientific: "Nephila pilipes",
    title: "Golden orb-weavers (Nephila pilipes) female and male Double Haven",
    photographer: "Charles J. Sharp",
    license: BY_SA_4,
  },
].map((photo) => ({ ...photo, source: commons(photo.title) }));
