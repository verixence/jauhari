// Builds optimised AVIF/WebP sample images from originals kept OUTSIDE the repo (../stock2/orig, Pexels License).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const STOCK = path.resolve(root, "../stock2");
const MAP = JSON.parse(fs.readFileSync(path.join(STOCK, "map.json"), "utf8"));
const out = path.join(root, "media/img");
fs.mkdirSync(out, { recursive: true });
const manifest = {}, credits = [];
for (const [slug, [id, title, author, ar]] of Object.entries(MAP)) {
  const src = path.join(STOCK, "orig", `p${id}.jpg`);
  const meta = await sharp(src).metadata();
  let cw = meta.width, ch = Math.round(cw / ar);
  if (ch > meta.height) { ch = meta.height; cw = Math.round(ch * ar); }
  const widths = (ar > 1.5 ? [800, 1600, 2200] : [400, 720, 1200]).map((w) => Math.min(w, cw)).filter((w, i, a) => a.indexOf(w) === i);
  for (const w of widths) {
    const h = Math.round(w / ar);
    if (fs.existsSync(path.join(out, `${slug}-${w}.webp`)) && fs.existsSync(path.join(out, `${slug}-${w}.avif`))) continue;
    const base = sharp(src).resize(w, h, { fit: "cover", position: sharp.strategy.attention });
    await base.clone().avif({ quality: 50, effort: 4 }).toFile(path.join(out, `${slug}-${w}.avif`));
    await base.clone().webp({ quality: 74, effort: 5 }).toFile(path.join(out, `${slug}-${w}.webp`));
  }
  manifest[slug] = { widths, ar };
  credits.push({ slug, id, title, author, page: `https://www.pexels.com/photo/${id}/` });
}
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest));
fs.writeFileSync(path.join(root, "media/credits.json"), JSON.stringify(credits, null, 1));
console.log("images", Object.keys(manifest).length);
