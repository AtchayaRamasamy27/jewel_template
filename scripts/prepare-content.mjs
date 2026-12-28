// Runs before `dev` and `build`.
// 1. Checks the JSON content, so a typo fails here and not on the live site.
// 2. Turns every photo in /photos into small WebP files in /public/images.
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WIDTHS = [480, 960, 1600]; // keep in sync with src/lib/content.ts
const root = fileURLToPath(new URL("..", import.meta.url));
const readJson = (name) => JSON.parse(readFileSync(join(root, "src/content", name), "utf8"));

const site = readJson("site.json");
const collections = readJson("collections.json");
const products = readJson("products.json");
const errors = [];

const collectionIds = new Set(collections.map((c) => c.id));
if (!collectionIds.has(site.defaultCollection))
  errors.push(`site.json: unknown defaultCollection "${site.defaultCollection}"`);

for (const c of collections)
  for (const key of ["bg", "glow", "accent", "ink"])
    if (!/^#[0-9a-f]{6}$/i.test(c.colors?.[key] ?? ""))
      errors.push(`collection "${c.id}": colour "${key}" must look like #1f1303`);

const seen = new Set();
for (const p of products) {
  if (!p.id || !p.name || !p.type) errors.push(`product "${p.id ?? p.name}": id, name and type are required`);
  if (seen.has(p.id)) errors.push(`product "${p.id}": id is used twice`);
  seen.add(p.id);
  if (!collectionIds.has(p.collection)) errors.push(`product "${p.id}": unknown collection "${p.collection}"`);
  if (p.price !== null && typeof p.price !== "number")
    errors.push(`product "${p.id}": price must be a number, or null for "Price on request"`);
}

const photos = new Set([...products.map((p) => p.photo), ...collections.map((c) => c.cover)]);
for (const photo of photos)
  if (!photo || !existsSync(join(root, "photos", photo))) errors.push(`missing photo: photos/${photo}`);

if (errors.length) {
  console.error("Content problems:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

const outDir = join(root, "public/images");
mkdirSync(outDir, { recursive: true });
let made = 0;
for (const photo of photos) {
  const source = join(root, "photos", photo);
  for (const width of WIDTHS) {
    const target = join(outDir, `${parse(photo).name}-${width}.webp`);
    if (existsSync(target) && statSync(target).mtimeMs >= statSync(source).mtimeMs) continue;
    await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(target);
    made++;
  }
}
console.log(`Content OK: ${products.length} products, ${collections.length} collections, ${made} images generated.`);
