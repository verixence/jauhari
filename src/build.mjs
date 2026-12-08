import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as esbuild from "esbuild";
import sharp from "sharp";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
process.chdir(root);
const { SITE } = await import("./content.mjs");
const { buildPages } = await import("./pages.mjs");
fs.rmSync("assets", { recursive: true, force: true });
fs.mkdirSync("assets/fonts", { recursive: true });
fs.copyFileSync("node_modules/@fontsource/italiana/files/italiana-latin-400-normal.woff2", "assets/fonts/italiana-400.woff2");
fs.copyFileSync("node_modules/@fontsource-variable/urbanist/files/urbanist-latin-wght-normal.woff2", "assets/fonts/urbanist-wght.woff2");
await esbuild.build({ entryPoints: { site: "src/js/site.js" }, bundle: true, splitting: true, format: "esm", minify: true, target: ["es2020", "safari15"], outdir: "assets/js", chunkNames: "c-[hash]", legalComments: "none", logLevel: "warning" });
await esbuild.build({ entryPoints: { site: "src/css/site.css" }, bundle: true, minify: true, outdir: "assets/css", external: ["/assets/*"], logLevel: "warning", target: ["safari15", "chrome100"] });
const V = crypto.createHash("md5").update(fs.readFileSync("assets/js/site.js")).update(fs.readFileSync("assets/css/site.css")).digest("hex").slice(0, 8);
for (const [file, html] of buildPages()) fs.writeFileSync(file, html.replaceAll("__V__", V));
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
// brand mark (original): faceted gem outline in rose gold on onyx
const mark = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${s}" height="${s}"><rect width="40" height="40" rx="8" fill="#0b0a0d"/><path d="M8 15 14 7h12l6 8-12 18Z" fill="none" stroke="#e3a48f" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 15h24M14 7l6 26 6-26M17 15l3-8 3 8" fill="none" stroke="#e3a48f" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
fs.writeFileSync("favicon.svg", mark(40));
await sharp(Buffer.from(mark(180))).png().toFile("apple-touch-icon.png");
if (fs.existsSync("media/hero/ring-1200.webp")) {
  const ring = await sharp("media/hero/ring-1200.webp").resize(620, 620).png().toBuffer();
  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx="72%" cy="45%" r="70%"><stop offset="0" stop-color="#2a2030"/><stop offset=".45" stop-color="#141218"/><stop offset="1" stop-color="#08070a"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/>
<text x="70" y="250" font-family="Georgia,serif" font-size="78" letter-spacing="18" fill="#f5f0eb">JAUHARI</text>
<text x="74" y="300" font-family="Arial,sans-serif" font-size="20" letter-spacing="7" fill="#e3a48f">CRAFTED JUST FOR YOU</text>
<rect x="74" y="340" width="60" height="1.5" fill="#e3a48f"/>
<text x="74" y="400" font-family="Georgia,serif" font-size="34" fill="#f4cfc2">Gold · Diamond · Bridal Jewellery</text>
<text x="74" y="446" font-family="Georgia,serif" font-size="34" fill="#f4cfc2">Tolichowki, Hyderabad</text></svg>`;
  await sharp(Buffer.from(bg)).composite([{ input: ring, left: 560, top: 5 }]).jpeg({ quality: 84, mozjpeg: true }).toFile("og-image.jpg");
}
console.log("built v", V);
