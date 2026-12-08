// Hero slideshow images. Originals (Pexels License) stay OUTSIDE the repo: ../stock3/orig and ../stock2/orig.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "media/hero"); fs.mkdirSync(out, { recursive: true });
// focus = horizontal centre (0..1) of the portrait (phone) crop
export const SLIDES = [
  { n: 1, id: 6522302, src: "../stock3/orig/p6522302-big.jpg", title: "Gold Wedding Rings", author: "Romeo Delos Santos", fx: 0.5, label: "Bridal Jewellery" },
  { n: 2, id: 5043048, src: "../stock2/orig/p5043048.jpg", title: "Gold and Silver Necklace with Stones", author: "Shaantanu Bhatt", fx: 0.5, label: "Bridal Jewellery" },
  { n: 3, id: 5442447, src: "../stock2/orig/p5442447.jpg", title: "Diamonds On Dark Surface", author: "Glorious", fx: 0.62, label: "Diamond Jewellery" },
  { n: 4, id: 37485309, src: "../stock2/orig/p37485309.jpg", title: "Intricate Gold Bangles on Dark Background", author: "Kunal Lakhotia", fx: 0.5, label: "Gold Jewellery" },
];
const D = [1280, 1920, 2400], M = [450, 750, 900];
const ratio = 3 / 4;
for (const s of SLIDES) {
  const src = path.resolve(root, s.src), meta = await sharp(src).metadata();
  for (const w of D) {
    if (fs.existsSync(path.join(out, `h${s.n}-${w}.avif`)) && fs.existsSync(path.join(out, `h${s.n}-${w}.webp`))) continue;
    const ww = Math.min(w, meta.width), h = Math.round((ww * meta.height) / meta.width), b = sharp(src).resize(ww, h);
    await b.clone().avif({ quality: 46, effort: 5 }).toFile(path.join(out, `h${s.n}-${w}.avif`));
    await b.clone().webp({ quality: 72, effort: 5 }).toFile(path.join(out, `h${s.n}-${w}.webp`));
  }
  const cw = Math.round(meta.height * ratio), left = Math.max(0, Math.min(meta.width - cw, Math.round(s.fx * meta.width - cw / 2)));
  const crop = sharp(src).extract({ left, top: 0, width: cw, height: meta.height });
  for (const w of M) {
    const b = crop.clone().resize(w, Math.round(w / ratio));
    await b.clone().avif({ quality: 42, effort: 5 }).toFile(path.join(out, `m${s.n}-${w}.avif`));
    await b.clone().webp({ quality: 70, effort: 5 }).toFile(path.join(out, `m${s.n}-${w}.webp`));
  }
}
fs.writeFileSync(path.join(out, "credits.json"), JSON.stringify(SLIDES.map((s) => ({ n: s.n, id: s.id, title: s.title, author: s.author, page: `https://www.pexels.com/photo/${s.id}/`, label: s.label })), null, 1));
console.log("hero images done");
