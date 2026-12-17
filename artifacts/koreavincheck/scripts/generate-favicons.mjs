/**
 * Generates every favicon asset from public/favicon.svg — the exact same Taegeuk mark as the site logo
 * (src/components/kvd/sprite.tsx), so the tab icon, Apple touch icon and logo never drift apart.
 *
 *   favicon-16x16.png, favicon-32x32.png, favicon-48x48.png  (transparent)
 *   favicon.png          512x512 (transparent, for manifests / OG fallbacks)
 *   apple-touch-icon.png 180x180 (opaque — iOS fills transparency with black)
 *   favicon.ico          16 + 32 + 48 (PNG-compressed entries)
 *
 * All outputs are tiny and cache-friendly.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const svgPath = path.join(publicDir, "favicon.svg");

if (!fs.existsSync(svgPath)) {
  console.warn("generate-favicons: public/favicon.svg not found, skipping");
  process.exit(0);
}

const svg = fs.readFileSync(svgPath);
const png = { compressionLevel: 9, adaptiveFiltering: true, palette: false };

/** Rasterize the SVG crisply at any size (high density, then Lanczos downscale). */
function render(size, { background } = {}) {
  let img = sharp(svg, { density: Math.max(72, Math.round((size / 40) * 72 * 4)) }).resize(size, size, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
    kernel: "lanczos3",
  });
  if (background) img = img.flatten({ background });
  return img.png(png).toBuffer();
}

const write = (file, buf) => {
  fs.writeFileSync(path.join(publicDir, file), buf);
  console.log(`Wrote ${file} (${buf.length} bytes)`);
};

const icons = {};
for (const size of [16, 32, 48]) {
  icons[size] = await render(size);
  write(`favicon-${size}x${size}.png`, icons[size]);
}

write("favicon.png", await render(512));

// Apple touch icon: opaque white tile, mark at ~82% so iOS corner rounding never clips it.
const appleInner = await render(148);
write(
  "apple-touch-icon.png",
  await sharp({ create: { width: 180, height: 180, channels: 4, background: "#ffffff" } })
    .composite([{ input: appleInner, left: 16, top: 16 }])
    .png(png)
    .toBuffer(),
);

// favicon.ico — ICONDIR + ICONDIRENTRY[] + PNG payloads.
const sizes = [16, 32, 48];
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
const entries = [];
let offset = 6 + 16 * sizes.length;
for (const size of sizes) {
  const data = icons[size];
  const e = Buffer.alloc(16);
  e.writeUInt8(size, 0);
  e.writeUInt8(size, 1);
  e.writeUInt8(0, 2);
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(data.length, 8);
  e.writeUInt32LE(offset, 12);
  entries.push(e);
  offset += data.length;
}
write("favicon.ico", Buffer.concat([header, ...entries, ...sizes.map((s) => icons[s])]));
