// Copies the fonts this site uses, with only the letters it needs.
// Run "node art/build-fonts.mjs" after changing this file or updating the font packages.
// The license (SIL Open Font License) allows changed copies; it is saved beside the fonts.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import subsetFont from "subset-font";

const root = new URL("../", import.meta.url);
const files = {
  "tiro-bangla": ["latin-400-normal", "latin-400-italic", "bengali-400-normal"],
  "hind-siliguri": [
    "latin-400-normal",
    "latin-500-normal",
    "latin-600-normal",
    "bengali-400-normal",
    "bengali-600-normal",
  ],
};

// The same characters as "unicode-range" in src/app/fonts.ts.
const code = readFileSync(new URL("src/app/fonts.ts", root), "utf8");
const letters = (first) =>
  code
    .match(new RegExp(`"(U\\+${first}[^"]*)"`))[1]
    .split(", ")
    .map((range) => range.slice(2).split("-"))
    .map((range) => range.map((hex) => parseInt(hex, 16)))
    .flatMap(([from, to = from]) => Array.from({ length: to - from + 1 }, (_, i) => from + i))
    .map((point) => String.fromCodePoint(point))
    .join("");
const text = { latin: letters("0000"), bengali: letters("0951") };

for (const [family, styles] of Object.entries(files)) {
  const folder = `node_modules/@fontsource/${family}`;
  for (const style of styles) {
    const name = `${family}-${style}.woff2`;
    const source = readFileSync(new URL(`${folder}/files/${name}`, root));
    const font = await subsetFont(source, text[style.split("-")[0]], { targetFormat: "woff2" });
    writeFileSync(new URL(`src/assets/fonts/${name}`, root), font);
  }
  copyFileSync(
    new URL(`${folder}/LICENSE`, root),
    new URL(`src/assets/fonts/${family}-LICENSE.txt`, root),
  );
}
