// Builds optimised AVIF/WebP sample images from originals kept OUTSIDE the repo (../stock/orig).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const STOCK = path.resolve(root, "../stock");
const cand = JSON.parse(fs.readFileSync(path.join(STOCK, "cand.json"), "utf8"));
// slug: [candidate index, aspect w/h, crop position]
export const MAP = {
  "col-gold": [34, 4 / 5, "centre"], "col-diamond": [23, 4 / 5, "centre"], "col-platinum": [31, 4 / 5, "centre"],
  "col-precious": [116, 4 / 5, "centre"], "col-bridal": [1, 4 / 5, "centre"], "col-traditional": [10, 4 / 5, "centre"],
  "col-contemporary": [74, 4 / 5, "centre"], "col-everyday": [192, 4 / 5, "centre"], "col-mens": [86, 4 / 5, "centre"],
  "col-gifting": [183, 4 / 5, "centre"],
  "sig-royal-bridal": [0, 4 / 5, "centre"], "sig-hyderabadi": [197, 4 / 5, "centre"], "sig-diamond": [22, 4 / 5, "centre"],
  "sig-everyday": [98, 4 / 5, "centre"], "sig-contemporary": [240, 4 / 5, "centre"], "sig-celebration": [195, 4 / 5, "centre"],
  "na-01": [196, 1, "centre"], "na-02": [185, 1, "centre"], "na-03": [200, 1, "north"], "na-04": [3, 1, "centre"],
  "na-05": [233, 1, "centre"], "na-06": [251, 1, "centre"],
};
const out = path.join(root, "media/img");
fs.mkdirSync(out, { recursive: true });
const manifest = {};
const credits = [];
const strip = (s) => (s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
for (const [slug, [idx, ar, pos]] of Object.entries(MAP)) {
  const src = path.join(STOCK, "orig", `c${String(idx).padStart(3, "0")}.jpg`);
  const meta = await sharp(src).metadata();
  // largest crop of the requested aspect
  let cw = meta.width, ch = Math.round(cw / ar);
  if (ch > meta.height) { ch = meta.height; cw = Math.round(ch * ar); }
  const widths = [400, 720, 1440].map((w) => Math.min(w, cw)).filter((w, i, a) => a.indexOf(w) === i);
  for (const w of widths) {
    const h = Math.round(w / ar);
    if (fs.existsSync(path.join(out, `${slug}-${w}.webp`)) && fs.existsSync(path.join(out, `${slug}-${w}.avif`))) continue;
    const base = sharp(src).resize(w, h, { fit: "cover", position: pos }).modulate({ saturation: 1.02 });
    await base.clone().avif({ quality: 52, effort: 6 }).toFile(path.join(out, `${slug}-${w}.avif`));
    await base.clone().webp({ quality: 74, effort: 6 }).toFile(path.join(out, `${slug}-${w}.webp`));
  }
  manifest[slug] = { widths, ar };
  const c = cand[idx];
  credits.push({ slug, title: c.title.replace(/^File:/, ""), page: c.page, license: c.lic, author: strip(c.artist) || "Unknown", credit: strip(c.credit) });
}
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest));
fs.writeFileSync(path.join(root, "media/credits.json"), JSON.stringify(credits, null, 1));
console.log("images", Object.keys(manifest).length);
