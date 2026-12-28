// Makes the figure that wears the jewels: node scripts/make-figure.mjs
// From one photo it writes a dark, colourless picture and one full-colour layer per jewel.
// Run it by hand after changing the photo or an outline. The results are committed.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const NAME = "bride";
const outDir = join(root, "public/scenes", NAME);
mkdirSync(outDir, { recursive: true });

// Outlines and views are in units of a 1000 x 1500 picture, whatever the size of the photo.
const W = 1000;
const H = 1500;
const S = 2; // pixels per unit
const w = W * S;
const h = H * S;

const poly = (points) => `<polygon points="${points}"/>`;
const line = (points, width) => `<polyline points="${points}" fill="none" stroke="#fff" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;

// `view` is the square the camera frames: its centre and its side. `taps` are the clickable parts: x, y, width, height.
const JEWELS = [
  {
    piece: "bridal-matha-patti",
    taps: [[330, 75, 420, 295]],
    view: { x: 540, y: 250, size: 460 },
    shape: poly("455,84 477,84 476,165 484,178 494,176 508,181 560,198 612,222 664,244 720,266 724,288 738,320 738,348 704,356 664,342 640,324 620,308 580,292 556,276 540,270 544,290 546,308 528,344 496,364 472,368 432,362 404,328 402,316 408,270 396,302 376,320 370,356 364,400 376,474 360,472 344,400 334,320 340,288 368,240 396,212 432,182 452,176 456,160") +
      // the skin inside the crescent, but not the drop hanging there
      `<circle cx="466" cy="272" r="29" fill="#000"/><ellipse cx="461" cy="268" rx="11" ry="17"/><rect x="436" y="236" width="60" height="18"/>`,
  },
  {
    piece: "bridal-nath",
    taps: [[495, 510, 150, 180], [640, 360, 100, 200]],
    view: { x: 610, y: 540, size: 330 },
    shape:
      line("552,517 568,517 588,526 604,540 612,556", 7) +
      line("514,548 506,564 502,588 505,608 514,622 536,634 556,639 580,635 600,624 614,604 618,588", 7) +
      line("503,614 513,632 531,643 553,648 576,645 596,636 611,620 621,602 626,592", 13) +
      line("644,557 666,547 687,523 703,497 717,469 727,441 733,409 738,384 745,354", 14) +
      `<circle cx="617" cy="569" r="25"/><circle cx="582" cy="672" r="13"/>${line("581,648 582,665", 12)}`,
  },
  {
    piece: "bridal-jhumka",
    taps: [[696, 352, 98, 316], [368, 544, 92, 174]],
    view: { x: 738, y: 530, size: 370 },
    veil: true,
    shape:
      poly("748,352 762,356 760,520 768,564 764,600 788,632 788,662 700,664 696,640 716,608 718,560 728,500 734,420") +
      poly("404,546 418,546 434,580 436,650 456,690 456,714 372,716 376,690 400,660 402,600"),
  },
  {
    piece: "bridal-choker",
    taps: [[310, 650, 516, 228]],
    view: { x: 568, y: 752, size: 580 },
    shape: poly("456,621 489,640 522,654 566,662 570,686 594,686 598,658 656,643 698,640 698,665 728,667 730,699 789,716 822,738 817,766 789,799 761,818 739,838 689,840 661,863 589,871 544,877 489,868 439,854 411,843 372,827 367,793 328,771 314,743 317,704 333,691 374,691 372,717 457,717"),
  },
  {
    piece: "bridal-haram",
    taps: [[168, 780, 175, 480], [545, 850, 205, 400], [240, 1230, 320, 180]],
    view: { x: 460, y: 1100, size: 700 },
    shape: poly("339,779 300,838 267,877 233,916 214,949 200,999 181,1054 175,1104 172,1166 181,1216 197,1266 222,1310 256,1349 294,1382 344,1409 417,1409 456,1384 494,1351 519,1318 524,1284 540,1274 546,1250 563,1238 572,1206 588,1198 619,1151 642,1106 667,1062 690,1034 694,1010 714,986 716,960 731,951 747,918 744,849 692,849 683,888 650,949 622,993 578,1054 550,1110 522,1149 489,1199 461,1249 433,1288 394,1310 361,1316 317,1293 283,1254 258,1216 247,1160 253,1093 261,1016 283,949 306,893 328,854 361,788"),
  },
];

const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (n, from, to) => {
  const t = clamp((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const grey = (data) => sharp(data, { raw: { width: w, height: h, channels: 1 } });
const blur = (data, sigma) => grey(data).blur(sigma).extractChannel(0).raw().toBuffer();
const drawn = (shape, softness) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%"/><g fill="#fff">${shape}</g></svg>`))
    .blur(softness).extractChannel(0).raw().toBuffer();

const photo = await sharp(join(root, "photos", `${NAME}.jpg`)).resize(w, h).removeAlpha().raw().toBuffer();
const count = w * h;

// 1. Light without colour. The backdrop is the only bluish thing in the photo, which is how it is told apart.
const light = Buffer.alloc(count);
const backdrop = Buffer.alloc(count);
for (let i = 0; i < count; i++) {
  const [r, g, b] = [photo[i * 3], photo[i * 3 + 1], photo[i * 3 + 2]];
  light[i] = 0.2 * r + 0.7 * g + 0.1 * b;
  backdrop[i] = 255 * ease(b - r, -45, 0);
}
const inner = await drawn(poly("350,150 420,80 560,70 690,170 730,300 760,420 740,650 830,740 880,1500 130,1500 130,1000 330,700 400,600 340,400"), 14);
const behind = await blur(backdrop, 5);

const base = Buffer.alloc(count * 3);
for (let i = 0; i < count; i++) {
  const x = (i % w) / w;
  const y = Math.floor(i / w) / h;
  const outside = (behind[i] / 255) * (1 - inner[i] / 255);
  const edge = ease(Math.min(x, 1 - x), 0, 0.2) * ease(y, 0, 0.03) * ease(1 - y, 0, 0.14);
  const v = (light[i] / 255) ** 1.35 * 0.5 * (1 - 0.93 * outside) * edge;
  base[i * 3] = 7 + 215 * v;
  base[i * 3 + 1] = 8 + 232 * v;
  base[i * 3 + 2] = 11 + 255 * v;
}
const basePicture = () => sharp(base, { raw: { width: w, height: h, channels: 3 } });
await basePicture().resize(1600).webp({ quality: 80 }).toFile(join(outDir, "figure.webp"));

// 2. Metalwork is full of tiny detail, skin and cloth are smooth.
const smoothLight = await blur(light, 5);
const rough = Buffer.alloc(count);
for (let i = 0; i < count; i++) rough[i] = Math.min(255, Math.abs(light[i] - smoothLight[i]) * 4);
const detail = await blur(rough, 5);

const jewels = [];
for (const { piece, view, taps, shape, veil } of JEWELS) {
  const outline = await drawn(shape, 2.2);
  const mask = Buffer.alloc(count);
  for (let i = 0; i < count; i++) {
    if (!outline[i]) continue;
    const [r, g, b] = [photo[i * 3], photo[i * 3 + 1], photo[i * 3 + 2]];
    const red = ease(r - g - Math.max(0, g - b) * 0.5, 55, 105); // the sari and the lips
    const pink = veil ? ease(b - g, -12, 8) * ease(r - g, 15, 40) : 0; // the veil showing through
    const metal = Math.max(ease(detail[i], 28, 62), ease(Math.min(r, g) - b, 45, 85));
    mask[i] = outline[i] * metal * (1 - red) * (1 - pink);
  }
  // Fills the smooth middles of pearls and stones, which are surrounded by metal.
  const near = await blur(mask, 7);
  for (let i = 0; i < count; i++) mask[i] = Math.max(mask[i], outline[i] * ease(near[i], 108, 155) * (veil ? 0 : 1));
  const soft = await blur(mask, 1);
  const glow = await blur(mask, 26);

  const layer = Buffer.alloc(count * 4);
  const lit = Buffer.from(base);
  for (let i = 0; i < count; i++) {
    const a = soft[i] / 255;
    const halo = (glow[i] / 255) * 0.16 * (1 - a);
    const alpha = a + halo;
    if (alpha < 0.004) continue;
    const l = light[i] / 255;
    const shine = [1.2, 1.07, 0.9].map((tint, c) => {
      const v = photo[i * 3 + c] / 255;
      const vivid = clamp(l + (v - l) * 1.05) * tint;
      return clamp(vivid + 0.35 * vivid * (l - 0.35)); // brighter lights, deeper darks
    });
    const warm = [1, 0.66, 0.3];
    for (let c = 0; c < 3; c++) {
      const colour = (255 * (shine[c] * a + warm[c] * halo)) / alpha;
      layer[i * 4 + c] = colour;
      lit[i * 3 + c] = base[i * 3 + c] * (1 - alpha) + colour * alpha;
    }
    layer[i * 4 + 3] = 255 * alpha;
  }

  const { info, data } = await sharp(layer, { raw: { width: w, height: h, channels: 4 } })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).webp({ quality: 84, alphaQuality: 90 }).toBuffer({ resolveWithObject: true });
  writeFileSync(join(outDir, `${piece}.webp`), data);
  const share = (n, whole) => Math.round((n / whole) * 1e5) / 1e3; // percentages
  jewels.push({
    piece,
    view,
    taps,
    box: { left: share(-info.trimOffsetLeft, w), top: share(-info.trimOffsetTop, h), width: share(info.width, w), height: share(info.height, h) },
  });

  // The same picture, framed, is the piece's product photo.
  const side = view.size * S;
  await sharp(lit, { raw: { width: w, height: h, channels: 3 } })
    .extract({ left: Math.round(Math.min(Math.max(view.x * S - side / 2, 0), w - side)), top: Math.round(Math.min(Math.max(view.y * S - side / 2, 0), h - side)), width: side, height: side })
    .jpeg({ quality: 90 }).toFile(join(root, "photos", `${piece}.jpg`));
}

writeFileSync(join(root, "src/content/figures.json"), JSON.stringify({ [NAME]: { jewels } }, null, 2) + "\n");
console.log(`Made ${NAME}: ${jewels.length} jewels.`);
