import localFont from "next/font/local";

// Tiro Bangla for headings and scientific names, Hind Siliguri for everything else.
// art/build-fonts.mjs copies the files here, so the site and the build never call Google.
// Each family is split in two, so English pages never download the Bangla letters.
// next/font reads these calls while building: write every value in full, without shared constants.

export const hindLatin = localFont({
  src: [
    { path: "../assets/fonts/hind-siliguri-latin-400-normal.woff2", weight: "400" },
    { path: "../assets/fonts/hind-siliguri-latin-500-normal.woff2", weight: "500" },
    { path: "../assets/fonts/hind-siliguri-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-hind-latin",
  display: "swap",
  adjustFontFallback: "Arial",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-200B, U+200E-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

export const tiroLatin = localFont({
  // The weight range stops browsers drawing a false bold.
  src: [{ path: "../assets/fonts/tiro-bangla-latin-400-normal.woff2", weight: "400 700" }],
  variable: "--font-tiro-latin",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-200B, U+200E-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

// Only for scientific names, so it is not preloaded.
export const tiroItalic = localFont({
  src: [
    {
      path: "../assets/fonts/tiro-bangla-latin-400-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-tiro-italic",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-200B, U+200E-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

// "optional" stops the page moving while it loads: no stand-in font can match the size of every
// device's own Bangla font. If a font is late, that visit uses the device's font and the next
// visit uses this one from the browser's cache.
export const hindBangla = localFont({
  src: [
    { path: "../assets/fonts/hind-siliguri-bengali-400-normal.woff2", weight: "400 500" },
    { path: "../assets/fonts/hind-siliguri-bengali-600-normal.woff2", weight: "600 700" },
  ],
  variable: "--font-hind-bangla",
  display: "optional",
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0, U+1CD2, U+1CD5-1CD6, U+1CD8, U+1CE1, U+1CEA, U+1CED, U+1CF2, U+1CF5-1CF7, U+200C-200D, U+20B9, U+25CC, U+A8F1",
    },
  ],
});

export const tiroBangla = localFont({
  src: [{ path: "../assets/fonts/tiro-bangla-bengali-400-normal.woff2", weight: "400 700" }],
  variable: "--font-tiro-bangla",
  display: "optional",
  preload: false,
  adjustFontFallback: "Times New Roman",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0, U+1CD2, U+1CD5-1CD6, U+1CD8, U+1CE1, U+1CEA, U+1CED, U+1CF2, U+1CF5-1CF7, U+200C-200D, U+20B9, U+25CC, U+A8F1",
    },
  ],
});

// Every page gets all the names, because English pages also show a few Bangla words. The browser
// downloads a file only when the page has letters from it.
export const fontVariables = [hindLatin, tiroLatin, tiroItalic, hindBangla, tiroBangla]
  .map((font) => font.variable)
  .join(" ");
