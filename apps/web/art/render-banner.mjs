// Builds the homepage banner, a collage of the animal photos in art/photos.
// Run "node art/render-banner.mjs" after changing this file or a photo.
// It saves every size in advance: resizing on request made the first visitors wait for the picture.
// Photographers and licenses are in src/components/photo-credits.ts.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const FOREST = "#16382b";
const GAP = 6;

// The part of each photo to show: center x, center y and height, as parts of the photo.
const focus = {
  tiger: [0.58, 0.48, 0.78],
  kingfisher: [0.5, 0.5, 1],
  frog: [0.48, 0.5, 0.92],
  butterfly: [0.45, 0.45, 0.85],
  turtle: [0.57, 0.46, 0.75],
  owlet: [0.44, 0.52, 0.8],
  spider: [0.52, 0.47, 0.9],
  macaque: [0.47, 0.52, 0.95],
  gharial: [0.42, 0.6, 0.8],
  "magpie-robin": [0.48, 0.5, 1],
};

// Rows of photos with their relative widths. The text sits on the plain left side on desktop.
const scenes = {
  desktop: {
    width: 1600,
    height: 838,
    left: 800,
    pixels: 1.6,
    sizes: [1600, 2560],
    fallback: 1600,
    rows: [
      [300, { frog: 240, tiger: 334, kingfisher: 214 }],
      [239, { butterfly: 180, turtle: 304, owlet: 144, spider: 154 }],
      [287, { macaque: 200, gharial: 298, "magpie-robin": 290 }],
    ],
  },
  phone: {
    width: 1200,
    height: 960,
    left: 0,
    pixels: 1.1,
    sizes: [750, 1080, 1320],
    fallback: 1080,
    rows: [
      [330, { tiger: 500, kingfisher: 334, frog: 354 }],
      [284, { turtle: 420, owlet: 214, butterfly: 254, spider: 294 }],
      [334, { macaque: 330, gharial: 464, "magpie-robin": 394 }],
    ],
  },
};

const source = (name) =>
  `data:image/jpeg;base64,${readFileSync(new URL(`photos/${name}.jpg`, import.meta.url)).toString("base64")}`;

function page({ width, height, left, rows }) {
  let y = 0;
  const tiles = rows.flatMap(([rowHeight, photos]) => {
    const names = Object.keys(photos);
    const total = Object.values(photos).reduce((a, b) => a + b);
    const scale = (width - left - GAP * (names.length - 1)) / total;
    let x = left;
    const row = names.map((name) => {
      const tile = { name, x, y, width: photos[name] * scale, height: rowHeight };
      x += tile.width + GAP;
      return tile;
    });
    y += rowHeight + GAP;
    return row;
  });
  return `<body style="margin:0;background:${FOREST};width:${width}px;height:${height}px;position:relative;overflow:hidden">${tiles
    .map(
      (t) =>
        `<div style="position:absolute;overflow:hidden;left:${t.x}px;top:${t.y}px;width:${t.width}px;height:${t.height}px"><img data-focus="${focus[t.name]}" src="${source(t.name)}" style="position:absolute"></div>`,
    )
    .join("")}</body>`;
}

/** Scales and places each photo so its focus area fills the tile. Runs in the browser. */
function placePhotos() {
  for (const img of document.images) {
    const [cx, cy, part] = img.dataset.focus.split(",").map(Number);
    const { clientWidth: w, clientHeight: h } = img.parentElement;
    const ratio = img.naturalWidth / img.naturalHeight;
    const height = Math.max(h / part, w / ratio);
    const width = height * ratio;
    const place = (size, center, box) => Math.min(0, Math.max(box - size, box / 2 - center * size));
    img.style.height = `${height}px`;
    img.style.width = `${width}px`;
    img.style.left = `${place(width, cx, w)}px`;
    img.style.top = `${place(height, cy, h)}px`;
  }
}

const browser = await chromium.launch({ channel: "chrome" });
for (const [name, scene] of Object.entries(scenes)) {
  const tab = await browser.newPage({
    viewport: { width: scene.width, height: scene.height },
    deviceScaleFactor: scene.pixels,
  });
  await tab.setContent(page(scene), { waitUntil: "load" });
  await tab.evaluate(placePhotos);
  const picture = await tab.screenshot({ type: "png" });
  const save = (width, format, options) =>
    sharp(picture)
      .resize({ width })
      [format](options)
      .toFile(
        fileURLToPath(new URL(`../src/assets/hero-${name}-${width}.${format}`, import.meta.url)),
      );
  for (const width of scene.sizes)
    await save(width, "avif", { quality: 48, effort: 6, chromaSubsampling: "4:2:0" });
  // For old browsers without AVIF.
  await save(scene.fallback, "webp", { quality: 75 });
}
await browser.close();
