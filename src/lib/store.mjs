// Storage adapter: private Vercel Blob in production; local filesystem (.data/) when STORE=fs (local dev & tests).
import fs from "node:fs";
import path from "node:path";
import { put, get, list, del } from "@vercel/blob";
import { defaults } from "./seed.mjs";
const FS = process.env.STORE === "fs";
const ROOT = path.resolve(process.env.STORE_DIR || ".data");
const streamToBuf = async (s) => { const ch = []; for await (const c of s) ch.push(Buffer.from(c)); return Buffer.concat(ch); };
export async function readBuf(p, { fresh = false } = {}) {
  if (FS) { const f = path.join(ROOT, p); return fs.existsSync(f) ? { buf: fs.readFileSync(f), type: guess(p) } : null; }
  const r = await get(p, { access: "private", useCache: !fresh }).catch((e) => { if (/not.?found|404/i.test(String(e?.message || e))) return null; throw e; });
  if (!r || r.statusCode !== 200) return null;
  return { buf: await streamToBuf(r.stream), type: r.blob?.contentType || guess(p) };
}
export async function readStream(p) {
  if (FS) { const f = path.join(ROOT, p); return fs.existsSync(f) ? { stream: fs.createReadStream(f), type: guess(p), size: fs.statSync(f).size } : null; }
  const r = await get(p, { access: "private" }).catch(() => null);
  if (!r || r.statusCode !== 200) return null;
  return { stream: r.stream, type: r.blob?.contentType || guess(p), size: r.blob?.size };
}
export async function readJSON(p, opts) { const r = await readBuf(p, opts); return r ? JSON.parse(r.buf.toString("utf8")) : null; }
export async function writeBuf(p, buf, type) {
  if (FS) { const f = path.join(ROOT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); return; }
  await put(p, buf, { access: "private", allowOverwrite: true, addRandomSuffix: false, contentType: type, cacheControlMaxAge: 60 });
}
export const writeJSON = (p, o) => writeBuf(p, Buffer.from(JSON.stringify(o)), "application/json");
export async function listPrefix(prefix) {
  if (FS) {
    const d = path.join(ROOT, prefix), out = [];
    const walk = (dir) => { if (!fs.existsSync(dir)) return; for (const n of fs.readdirSync(dir)) { const f = path.join(dir, n); if (fs.statSync(f).isDirectory()) walk(f); else out.push({ pathname: path.relative(ROOT, f).split(path.sep).join("/"), size: fs.statSync(f).size, uploadedAt: fs.statSync(f).mtime }); } };
    walk(d.endsWith("/") ? d : path.dirname(d)); return out.filter((b) => b.pathname.startsWith(prefix));
  }
  const out = []; let cursor;
  do { const r = await list({ prefix, cursor, limit: 1000 }); out.push(...r.blobs); cursor = r.hasMore ? r.cursor : null; } while (cursor);
  return out;
}
export async function delPaths(paths) {
  if (!paths.length) return;
  if (FS) { for (const p of paths) fs.rmSync(path.join(ROOT, p), { force: true }); return; }
  const all = await listPrefix(""); const want = new Set(paths);
  const urls = all.filter((b) => want.has(b.pathname)).map((b) => b.url);
  if (urls.length) await del(urls);
}
function guess(p) { const e = p.split(".").pop().toLowerCase(); return { json: "application/json", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", pdf: "application/pdf", mp4: "video/mp4" }[e] || "application/octet-stream"; }
// ---- site content (single JSON document) ----
let cache = null, cacheAt = 0;
const merge = (d, c) => { const out = { ...d, ...c }; for (const k of ["settings", "hero", "goldRates"]) out[k] = { ...d[k], ...(c?.[k] || {}) }; out.settings.confirmed = { ...d.settings.confirmed, ...(c?.settings?.confirmed || {}) }; out.settings.app = { ...d.settings.app, ...(c?.settings?.app || {}) }; out.settings.analytics = { ...d.settings.analytics, ...(c?.settings?.analytics || {}) }; out.hero.bar = { ...d.hero.bar, ...(c?.hero?.bar || {}) }; return out; };
export async function getContent({ fresh = false } = {}) {
  if (!fresh && cache && Date.now() - cacheAt < 15000) return cache;
  let c = null;
  try { c = await readJSON("content/site.json", { fresh }); } catch (e) { console.error("content read failed", e?.message); if (cache) return cache; }
  cache = merge(defaults(), c || {}); cacheAt = Date.now();
  return cache;
}
export async function saveContent(c) {
  c.updatedAt = new Date().toISOString();
  await writeJSON("content/site.json", c);
  cache = c; cacheAt = Date.now();
  return c;
}
