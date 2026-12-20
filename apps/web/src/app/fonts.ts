import { Fraunces, Inter, Noto_Sans_Bengali, Noto_Serif_Bengali } from "next/font/google";

// next/font downloads these at build time and serves them from this site (self-hosted, no layout shift).

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

// Bangla fonts are not preloaded, so English pages never download them.
// "optional" stops the page moving while it loads: no stand-in font can match the size of every
// device's own Bangla font. If a font is late, that visit uses the device's font and the next
// visit uses this one from the browser's cache.
export const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto-sans-bengali",
  display: "optional",
  preload: false,
});

export const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto-serif-bengali",
  display: "optional",
  preload: false,
});

export function fontVariables(locale: string): string {
  const latin = [inter.variable, fraunces.variable];
  return (
    locale === "bn" ? [...latin, notoSansBengali.variable, notoSerifBengali.variable] : latin
  ).join(" ");
}
