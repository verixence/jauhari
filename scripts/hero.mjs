// Hero slideshow images. Originals (Pexels License) stay OUTSIDE the repo: ../stock3/orig and ../stock2/orig.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "media/hero"); fs.mkdirSync(out, { recursive: true });
// focus = horizontal centre (0..1) of the portrait (phone) crop
export const SLIDES = [
  { n: 1, id: 6522302, src: "../stock3/orig/p6522302-big.jpg", title: "Gold Wedding Rings", author: "Romeo Delos Santos", fx: 0.5, fy: 0.5, label: "Bridal Jewellery" },
  { n: 2, id: 31459472, src: "../stock3/orig/p31459472.jpg", title: "Elegant Silver Jewelry Set on Black Background", author: "Quang Viet Nguyen", fx: 0.5, fy: 0.4, label: "Diamond Jewellery" },
  { n: 3, id: 7093174, src: "../stock3/orig/p7093174.jpg", title: "Diamond Silver Necklace and Earrings in Black Box", author: "Kagiso Mokalake", fx: 0.5, fy: 0.55, label: "Gifting Collections" },
  { n: 4, id: 8656236, src: "../stock3/orig/p8656236.jpg", title: "Diamond Jewelry Displayed with Mirrors", author: "The Glorious Studio", fx: 0.55, fy: 0.5, label: "Bridal Jewellery" },
];
const D = [1280, 1920, 2400], M = [450, 750, 900];
const ratio = 3 / 4;
const box = (meta, ar, fx, fy) => { let w = meta.width, h = Math.round(w / ar); if (h > meta.height) { h = meta.height; w = Math.round(h * ar); } const left = Math.max(0, Math.min(meta.width - w, Math.round(fx * meta.width - w / 2))), top = Math.max(0, Math.min(meta.height - h, Math.round(fy * meta.height - h / 2))); return { left, top, width: w, height: h }; };
for (const s of SLIDES) {
  const src = path.resolve(root, s.src), meta0 = await sharp(src).metadata();
  // desktop: keep landscape sources whole; pre-crop portrait/square sources to 3:2 around the subject
  const dbox = meta0.width / meta0.height >= 1.45 ? null : box(meta0, 3 / 2, s.fx, s.fy);
  const meta = dbox ? { width: dbox.width, height: dbox.height } : meta0;
  const dsrc = () => (dbox ? sharp(src).extract(dbox) : sharp(src));
  for (const w of D) {
    if (s.n === 1 && fs.existsSync(path.join(out, `h${s.n}-${w}.avif`))) continue;
    const ww = Math.min(w, meta.width), h = Math.round((ww * meta.height) / meta.width), b = dsrc().resize(ww, h);
    await b.clone().avif({ quality: 46, effort: 5 }).toFile(path.join(out, `h${s.n}-${w}.avif`));
    await b.clone().webp({ quality: 72, effort: 5 }).toFile(path.join(out, `h${s.n}-${w}.webp`));
  }
  const crop = sharp(src).extract(box(meta0, ratio, s.fx, s.fy));
  for (const w of M) {
    const b = crop.clone().resize(w, Math.round(w / ratio));
    await b.clone().avif({ quality: 42, effort: 5 }).toFile(path.join(out, `m${s.n}-${w}.avif`));
    await b.clone().webp({ quality: 70, effort: 5 }).toFile(path.join(out, `m${s.n}-${w}.webp`));
  }
}
fs.writeFileSync(path.join(out, "credits.json"), JSON.stringify(SLIDES.map((s) => ({ n: s.n, id: s.id, title: s.title, author: s.author, page: `https://www.pexels.com/photo/${s.id}/`, label: s.label })), null, 1));
console.log("hero images done");
