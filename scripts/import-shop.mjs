// npm run import -- path/to/shop-content.json
// Publishes a file downloaded from the Customise page: photos go to /photos, the rest to /src/content.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run import -- path/to/shop-content.json");
  process.exit(1);
}
const root = fileURLToPath(new URL("..", import.meta.url));
const { site, collections, products } = JSON.parse(readFileSync(file, "utf8"));
if (!site || !Array.isArray(collections) || !Array.isArray(products)) {
  console.error("This is not a file from the Customise page.");
  process.exit(1);
}

let photos = 0;
/** Writes an uploaded photo to /photos and returns its file name. */
const savePhoto = (name, upload) => {
  const match = /^data:image\/(webp|png|jpeg);base64,(.+)$/.exec(upload);
  if (!match || !/^[a-z0-9-]+$/.test(name)) throw new Error(`Unexpected photo data for "${name}"`);
  const fileName = `${name}.${match[1] === "jpeg" ? "jpg" : match[1]}`;
  writeFileSync(join(root, "photos", fileName), Buffer.from(match[2], "base64"));
  photos++;
  return fileName;
};
const publish = (item, photoKey, name) => {
  const { upload, ...rest } = item;
  return upload ? { ...rest, [photoKey]: savePhoto(name, upload) } : rest;
};

const write = (name, data) => writeFileSync(join(root, "src/content", name), JSON.stringify(data, null, 2) + "\n");
write("site.json", site);
write("collections.json", collections.map((c) => publish(c, "cover", `cover-${c.id}`)));
write("products.json", products.map((p) => publish(p, "photo", p.id)));
console.log(`Imported ${products.length} products, ${collections.length} collections and ${photos} new photos.`);
