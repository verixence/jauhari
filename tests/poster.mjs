// Renders the WebGL ring to a transparent still → hero poster (lite / no-WebGL / pre-load fallback) + OG image source.
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
const base = process.argv[2] || "http://localhost:4788";
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 1.4 });
await p.goto(base + "/?poster=1", { waitUntil: "load" });
await p.waitForFunction(() => window.__posterReady === true, null, { timeout: 90000 });
await p.waitForTimeout(800);
const buf = await p.locator("[data-gl]").screenshot({ omitBackground: true });
await b.close();
fs.mkdirSync("media/hero", { recursive: true });
const trimmed = await sharp(buf).trim({ threshold: 2 }).toBuffer({ resolveWithObject: true });
const { width: w, height: h } = trimmed.info, S = Math.round(Math.max(w, h) * 1.12);
const sq = await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: trimmed.data, left: Math.round((S - w) / 2), top: Math.round((S - h) / 2) }]).png().toBuffer();
for (const s of [720, 1200]) {
  await sharp(sq).resize(s, s).avif({ quality: 60, effort: 5 }).toFile(`media/hero/ring-${s}.avif`);
  await sharp(sq).resize(s, s).webp({ quality: 82, alphaQuality: 90 }).toFile(`media/hero/ring-${s}.webp`);
}
console.log("poster", w, h, "->", S);
