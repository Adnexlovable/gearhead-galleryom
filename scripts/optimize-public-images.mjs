// One-off image build. Run from the repo root:
//   NODE_PATH=/tmp/imgtools/node_modules node scripts/optimize-public-images.mjs
// sharp is not an app dependency; install it beside the repo when regenerating.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire("/tmp/imgtools/package.json");
const sharp = require("sharp");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = path.join(root, "public/images");
const optDir = path.join(imagesDir, "opt");
const heroDir = path.join(imagesDir, "hero");
const conceptDir = path.join(imagesDir, "concepts");
const brandDir = path.join(root, "public/brand");

const concepts = [
  ["desert", "https://d2ol7oe51mr4n9.cloudfront.net/user_3KtZITH2XBnLOogmIhMqcChJhCe/0530ccd4-2eb8-4d34-98b7-c890ccb70c38.png"],
  ["showroom", "https://d2ol7oe51mr4n9.cloudfront.net/user_3KtZITH2XBnLOogmIhMqcChJhCe/6a7fbbad-e215-4d63-a8c3-550220dcd0c3.jpg"],
  ["display", "https://d2ol7oe51mr4n9.cloudfront.net/user_3KtZITH2XBnLOogmIhMqcChJhCe/143af584-f2db-4030-9dee-dea755f2bcac.jpg"],
  ["interior", "https://d2ol7oe51mr4n9.cloudfront.net/user_3KtZITH2XBnLOogmIhMqcChJhCe/f92c9489-55d1-4c7d-9819-a7294ce8a7cd.jpg"],
  ["terrain", "https://d2ol7oe51mr4n9.cloudfront.net/user_3KtZITH2XBnLOogmIhMqcChJhCe/6a42db62-b4c4-4df2-b2e1-d82e50c20cb4.png"],
];

async function writeEncoded(pipeline, file, format) {
  const encoded =
    format === "avif"
      ? pipeline.avif({ quality: 48, effort: 1 })
      : format === "webp"
        ? pipeline.webp({ quality: 74, effort: 4 })
        : pipeline.jpeg({ quality: 76, mozjpeg: true });
  await encoded.toFile(file);
}

async function variantsFor(file, stem) {
  const input = sharp(file, { failOn: "none" });
  const meta = await input.metadata();
  const srcW = meta.width ?? 1200;
  const widths = [...new Set([320, 640, 1200].filter((w) => w < srcW).concat(Math.min(srcW, 1200)))].sort(
    (a, b) => a - b,
  );
  for (const width of widths) {
    await writeEncoded(
      sharp(file, { failOn: "none" }).rotate().resize({ width, withoutEnlargement: true }),
      path.join(optDir, `${stem}-${width}.webp`),
      "webp",
    );
  }
  const largest = widths[widths.length - 1];
  await writeEncoded(
    sharp(file, { failOn: "none" }).rotate().resize({ width: largest, withoutEnlargement: true }),
    path.join(optDir, `${stem}-${largest}.avif`),
    "avif",
  );
  await writeEncoded(
    sharp(file, { failOn: "none" }).rotate().resize({ width: Math.min(srcW, 1600), withoutEnlargement: true }),
    path.join(optDir, `${stem}.webp`),
    "webp",
  );
  return widths;
}

async function hero(name, source, width) {
  const file = path.join(root, source);
  for (const format of ["webp", "avif", "jpeg"]) {
    const ext = format === "jpeg" ? "jpg" : format;
    await writeEncoded(
      sharp(file, { failOn: "none" }).rotate().resize({ width, withoutEnlargement: true }),
      path.join(heroDir, `${name}.${ext}`),
      format,
    );
  }
}

async function downloadConcepts() {
  for (const [name, url] of concepts) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not download ${name}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    for (const format of ["webp", "avif", "jpeg"]) {
      const ext = format === "jpeg" ? "jpg" : format;
      await writeEncoded(
        sharp(buffer, { failOn: "none" }).rotate().resize({ width: 1600, withoutEnlargement: true }),
        path.join(conceptDir, `${name}.${ext}`),
        format,
      );
    }
  }
}

async function logos() {
  await writeEncoded(
    sharp(path.join(root, "src/assets/gearhead-header-logo.png")).resize({ width: 900, withoutEnlargement: true }),
    path.join(brandDir, "header-logo.webp"),
    "webp",
  );
  await writeEncoded(
    sharp(path.join(root, "src/assets/gearhead-footer-logo.png")).resize({ width: 640, withoutEnlargement: true }),
    path.join(brandDir, "footer-logo.webp"),
    "webp",
  );
}

async function favicon() {
  const response = await fetch(
    "https://d2ol7oe51mr4n9.cloudfront.net/user_3KtZITH2XBnLOogmIhMqcChJhCe/7a9feae0-8f03-4152-b52c-8f109c2253b1.png",
  );
  if (!response.ok) throw new Error("Could not download favicon");
  const buffer = Buffer.from(await response.arrayBuffer());
  await sharp(buffer).png({ compressionLevel: 9 }).toFile(path.join(root, "public/favicon.png"));
  await sharp(buffer)
    .resize(180, 180, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toFile(path.join(root, "public/apple-touch-icon.png"));
  await sharp(buffer)
    .resize(512, 512, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toFile(path.join(root, "public/icon-512.png"));
}

async function compressShareCard() {
  const source = path.join(root, "public/og-preview.png");
  const original = await readFile(source);
  const next = await sharp(original).png({ compressionLevel: 9, effort: 10 }).toBuffer();
  if (next.length < original.length) await writeFile(source, next);
  console.log("og-preview", original.length, "->", Math.min(original.length, next.length));
}

const files = (await readdir(imagesDir)).filter((name) => /\.(jpe?g|png)$/i.test(name));
await mkdir(optDir, { recursive: true });
await mkdir(heroDir, { recursive: true });
await mkdir(conceptDir, { recursive: true });
await mkdir(brandDir, { recursive: true });

const map = {};
for (const name of files) {
  const stem = name.replace(/\.(jpe?g|png)$/i, "");
  map[stem] = await variantsFor(path.join(imagesDir, name), stem);
  console.log("opt", stem, map[stem].join(","));
}

await hero("cover-mobile", "src/assets/home-hero-916-v2.jpg", 1080);
await hero("cover-desktop", "src/assets/home-hero-169-flag.jpg", 1920);
await downloadConcepts();
await logos();
await favicon();
await compressShareCard();

const lines = [
  "// Generated by scripts/optimize-public-images.mjs. Do not edit by hand.",
  "export const imageVariantWidths: Record<string, number[]> = " + JSON.stringify(map, null, 2) + ";",
  "",
];
await writeFile(path.join(root, "src/lib/image-variants.generated.ts"), lines.join("\n"));
console.log("done", Object.keys(map).length, "catalogue images");
