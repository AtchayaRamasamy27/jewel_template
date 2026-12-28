// Runs before `dev` and `build`.
// 1. Checks the JSON content, so a mistake fails here and not on the live site.
// 2. Turns the photos into small WebP files in /public/images.
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WIDTHS = [480, 960, 1600]; // keep in sync with src/lib/content.ts
const root = fileURLToPath(new URL("..", import.meta.url));
const contentPath = (name) => join(root, "src/content", name);
const readJson = (name) => JSON.parse(readFileSync(contentPath(name), "utf8"));

const site = readJson("site.json");
const collections = readJson("collections.json");
const products = readJson("products.json");
const errors = [];

// WCAG contrast ratio between two hex colours. 4.5 is the minimum for text.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const collectionIds = new Set(collections.map((c) => c.id));
if (!collectionIds.has(site.defaultCollection))
  errors.push(`site.json: unknown defaultCollection "${site.defaultCollection}"`);

const figures = readJson("figures.json");
for (const c of collections)
  if (c.figure && !figures[c.figure]) errors.push(`collection "${c.id}": there is no figure called "${c.figure}" in figures.json`);
for (const c of collections)
  if (c.walk && !existsSync(join(root, "public/scenes", c.walk, "backdrop.webp")))
    errors.push(`collection "${c.id}": there is no scene called "${c.walk}" in public/scenes`);

for (const c of collections)
  for (const mode of ["dark", "light"]) {
    const palette = c[mode] ?? {};
    const bad = ["bg", "glow", "accent", "ink"].filter((k) => !/^#[0-9a-f]{6}$/i.test(palette[k] ?? ""));
    if (bad.length) {
      errors.push(`collection "${c.id}" ${mode}: ${bad.join(", ")} must look like #1f1303`);
      continue;
    }
    for (const text of ["accent", "ink"])
      for (const surface of ["bg", "glow"]) {
        const ratio = contrast(palette[text], palette[surface]);
        if (ratio < 4.5)
          errors.push(`collection "${c.id}" ${mode}: "${text}" is hard to read on "${surface}" (contrast ${ratio.toFixed(1)}, needs 4.5)`);
      }
  }

const seen = new Set();
for (const p of products) {
  if (!p.id || !p.name || !p.type) errors.push(`product "${p.id ?? p.name}": id, name and type are required`);
  if (seen.has(p.id)) errors.push(`product "${p.id}": id is used twice`);
  seen.add(p.id);
  if (!collectionIds.has(p.collection)) errors.push(`product "${p.id}": unknown collection "${p.collection}"`);
  if (p.price !== null && typeof p.price !== "number")
    errors.push(`product "${p.id}": price must be a number, or null for "Price on request"`);
  if (p.frame && !["x", "y", "size"].every((k) => p.frame[k] >= 0 && p.frame[k] <= 1))
    errors.push(`product "${p.id}": frame x, y and size must be between 0 and 1`);
}
for (const photo of new Set([...products.map((p) => p.photo), ...collections.map((c) => c.cover)]))
  if (!photo || !existsSync(join(root, "photos", photo))) errors.push(`missing photo: photos/${photo}`);

if (errors.length) {
  console.error("Content problems:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

const outDir = join(root, "public/images");
mkdirSync(outDir, { recursive: true });
const modified = (path) => (existsSync(path) ? statSync(path).mtimeMs : 0);

/** Square crop around the piece: x and y are its centre, size is a share of the photo's shorter side. */
async function squareCrop(source, { x = 0.5, y = 0.5, size = 1 } = {}) {
  const { width, height } = (await sharp(source).metadata()).autoOrient;
  const side = Math.max(1, Math.round(Math.min(width, height) * size));
  const place = (centre, length) => Math.round(Math.min(Math.max(centre * length - side / 2, 0), length - side));
  return { left: place(x, width), top: place(y, height), width: side, height: side };
}

let made = 0;
async function render(name, photo, settingsFile, frame) {
  const source = join(root, "photos", photo);
  const newest = Math.max(modified(source), modified(contentPath(settingsFile)));
  const stale = WIDTHS.filter((w) => modified(join(outDir, `${name}-${w}.webp`)) < newest);
  if (!stale.length) return;
  const image = sharp(source).autoOrient();
  if (frame !== null) image.extract(await squareCrop(source, frame));
  await Promise.all(stale.map((width) =>
    image.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(outDir, `${name}-${width}.webp`))));
  made += stale.length;
}
/** Finds the solid shapes in an alpha channel and clears the specks, such as glints on the table. */
async function clearSpecks(data, size) {
  const small = 240;
  const step = size / small;
  const solid = (x, y) => data[(Math.floor(y * step) * size + Math.floor(x * step)) * 4 + 3] > 90;
  const shape = new Int32Array(small * small);
  const areas = [0];
  for (let start = 0; start < shape.length; start++) {
    if (shape[start] || !solid(start % small, Math.floor(start / small))) continue;
    const id = areas.push(0) - 1;
    const queue = [start];
    shape[start] = id;
    while (queue.length) {
      const at = queue.pop();
      areas[id]++;
      const x = at % small;
      const y = Math.floor(at / small);
      for (let ny = Math.max(0, y - 1); ny <= Math.min(small - 1, y + 1); ny++)
        for (let nx = Math.max(0, x - 1); nx <= Math.min(small - 1, x + 1); nx++) {
          const next = ny * small + nx;
          if (!shape[next] && solid(nx, ny)) {
            shape[next] = id;
            queue.push(next);
          }
        }
    }
  }
  const keepFrom = Math.max(...areas) * 0.08;
  const keep = Buffer.from(shape.map((id) => (id && areas[id] >= keepFrom ? 255 : 0)));
  // Blurring and boosting grows the kept shapes a little, so their soft edges survive.
  const mask = await sharp(keep, { raw: { width: small, height: small, channels: 1 } })
    .blur(2).linear(5, 0).resize(size, size).extractChannel(0).raw().toBuffer();
  for (let i = 0; i < mask.length; i++) data[i * 4 + 3] = (data[i * 4 + 3] * mask[i]) / 255;
}

/**
 * Cuts the piece out for the walk. A photo that is already transparent is used as it is.
 * Otherwise metal and stones are kept because they are bright or colourful, and the dark background is neither.
 */
async function renderCutout(p) {
  const source = join(root, "photos", p.photo);
  const newest = Math.max(modified(source), modified(contentPath("products.json")), modified(fileURLToPath(import.meta.url)));
  const target = (width) => join(outDir, `cut-${p.id}-${width}.webp`);
  if ([480, 960].every((w) => modified(target(w)) >= newest)) return;
  const { data, info } = await sharp(source).autoOrient().extract(await squareCrop(source, p.frame))
    .resize(960).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const size = info.width;
  if ((await sharp(source).stats()).isOpaque) {
    for (let i = 0; i < data.length; i += 4) {
      const high = Math.max(data[i], data[i + 1], data[i + 2]) / 255;
      const low = Math.min(data[i], data[i + 1], data[i + 2]) / 255;
      const t = Math.min(1, Math.max(0, (high * 0.6 + (high - low) * 0.8 - 0.17) / 0.25));
      data[i + 3] = 255 * t * t * (3 - 2 * t);
    }
    await clearSpecks(data, size);
    // Pieces that run out of the photo fade away instead of ending in a straight cut.
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / 4) % size;
      const y = Math.floor(i / 4 / size);
      data[i + 3] *= Math.min(1, Math.min(x, y, size - 1 - x, size - 1 - y) / (size * 0.16));
    }
  }
  await Promise.all([480, 960].map((w) => sharp(data, { raw: info }).resize(w).webp({ quality: 80 }).toFile(target(w))));
  made += 2;
}
for (const c of collections) await render(`cover-${c.id}`, c.cover, "collections.json", null);
for (const p of products) await render(p.id, p.photo, "products.json", p.frame);
await Promise.all(products.map(renderCutout));
console.log(`Content OK: ${products.length} products, ${collections.length} collections, ${made} images generated.`);
