// The single serverless function: renders every HTML page and serves the public + admin JSON APIs.
import crypto from "node:crypto";
import { getContent, saveContent, readJSON, writeJSON, writeBuf, readBuf, readStream, listPrefix, delPaths, leadIndex, leadIndexPut, leadIndexRemove } from "../lib/store.mjs";
import { attemptLogin, makeSession, readSession, cookieSet, cookieClear, can, ROLES } from "../lib/auth.mjs";
import { renderPage, sitemap } from "../lib/render.mjs";
import { STAGES, WA, waLink, SITE } from "../lib/seed.mjs";
const PROD = () => process.env.VERCEL_ENV === "production" || process.env.VERCEL === "1";
const send = (res, status, body, headers = {}) => { res.statusCode = status; for (const [k, v] of Object.entries(headers)) res.setHeader(k, v); res.end(body); };
const json = (res, status, o, h = {}) => send(res, status, JSON.stringify(o), { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...h });
const ipOf = (req) => String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "0").split(",")[0].trim();
const s = (v, n = 200) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
const nowIST = () => new Date(Date.now() + 5.5 * 3600e3);
const rid = (n = 5) => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const b = crypto.randomBytes(n); return [...b].map((x) => A[x % A.length]).join(""); };
const newId = (pre) => `${pre}-${nowIST().toISOString().slice(2, 10).replace(/-/g, "")}-${rid()}`;
async function body(req) {
  if (req.body !== undefined && req.body !== null && typeof req.body !== "string" && !Buffer.isBuffer(req.body)) return req.body;
  let raw = req.body;
  if (raw === undefined || raw === null) { const ch = []; let n = 0; for await (const c of req) { n += c.length; if (n > 4.6e6) throw Object.assign(new Error("too_large"), { status: 413 }); ch.push(c); } raw = Buffer.concat(ch); }
  const t = Buffer.isBuffer(raw) ? raw.toString("utf8") : String(raw);
  if (!t) return {};
  try { return JSON.parse(t); } catch { throw Object.assign(new Error("bad_json"), { status: 400 }); }
}
function sameOrigin(req) {
  if (req.headers["x-requested-with"] !== "jh") return false;
  const o = req.headers.origin; if (!o) return true; // same-origin fetch GETs may omit Origin; SameSite=Strict + custom header still required
  try { return new URL(o).host === req.headers.host || new URL(o).host === req.headers["x-forwarded-host"]; } catch { return false; }
}
// --- simple per-instance rate limit ---
const RL = new Map();
function limited(key, max, winMs) { const now = Date.now(); const a = (RL.get(key) || []).filter((t) => now - t < winMs); a.push(now); RL.set(key, a); if (RL.size > 5000) RL.clear(); return a.length > max; }
// --- uploads ---
const IMG = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
function decodeFile(f, maxBytes) {
  if (!f || typeof f.data !== "string") return null;
  const ext = IMG[f.type]; if (!ext) throw Object.assign(new Error("bad_file_type"), { status: 400 });
  const buf = Buffer.from(f.data.replace(/^data:[^,]+,/, ""), "base64");
  if (!buf.length || buf.length > maxBytes) throw Object.assign(new Error("file_too_large"), { status: 413 });
  const sig = buf.subarray(0, 12).toString("hex");
  const ok = (ext === "jpg" && sig.startsWith("ffd8")) || (ext === "png" && sig.startsWith("89504e47")) || (ext === "webp" && sig.startsWith("52494646") && buf.subarray(8, 12).toString() === "WEBP") || (ext === "gif" && sig.startsWith("4749463")) ;
  if (!ok) throw Object.assign(new Error("bad_file"), { status: 400 });
  return { buf, ext, type: f.type };
}
// --- public form handling ---
const PHONE = /^[+]?[0-9 ]{10,16}$/;
const KINDS = { quote: ["JQ", "Website – Quotation form", 3], booking: ["JB", "Website – Showroom booking", 0], contact: ["JC", "Website – Contact form", 0], feedback: ["JF", "Website – Feedback form", 1] };
async function submit(kind, req, res) {
  const ip = ipOf(req);
  if (!sameOrigin(req)) return json(res, 403, { error: "forbidden" });
  if (limited("f:" + ip, 8, 10 * 60e3)) return json(res, 429, { error: "Too many requests. Please try again in a few minutes or contact us on WhatsApp." });
  const b = await body(req);
  if (s(b.website)) return json(res, 200, { ok: true, id: "OK" }); // honeypot: pretend success
  if (!(Number(b.el) >= 2500)) return json(res, 400, { error: "Please take a moment to complete the form, then submit again." });
  const [pre, source, maxFiles] = KINDS[kind];
  const name = s(b.name, 80), phone = s(b.phone, 16);
  if (name.length < 2) return json(res, 400, { error: "Please enter your name.", field: "name" });
  if (kind !== "feedback" && !PHONE.test(phone)) return json(res, 400, { error: "Please enter a valid mobile number.", field: "phone" });
  const id = newId(pre), at = new Date().toISOString();
  const files = [];
  for (const f of (Array.isArray(b.files) ? b.files : []).slice(0, maxFiles)) {
    const d = decodeFile(f, 2.5e6); if (!d) continue;
    const p = `uploads/${id}/${files.length + 1}-${rid(6).toLowerCase()}.${d.ext}`;
    await writeBuf(p, d.buf, d.type); files.push(p);
  }
  if (kind === "feedback") {
    const text = s(b.text, 1500);
    if (text.length < 10) return json(res, 400, { error: "Please write a little more about your experience.", field: "text" });
    if (b.consent !== "yes" && b.consent !== true) return json(res, 400, { error: "Please tick the consent box so we may publish your feedback.", field: "consent" });
    await writeJSON(`feedback/${id}.json`, { id, at, name, contact: s(b.contact, 120), kind: s(b.kind, 40), text, consent: true, consentAt: at, photo: files[0] || "", status: "pending" });
    await leadIndexPut("feedback/", { id, at, name, contact: s(b.contact, 120), kind: s(b.kind, 40), text, consent: true, consentAt: at, photo: files[0] || "", status: "pending" }).catch((x) => console.error("[lead-index] feedback append failed", x?.message || x));
    return json(res, 200, { ok: true, id });
  }
  const f = { name, phone, whatsapp: s(b.whatsapp, 16), email: s(b.email, 120), category: s(b.category, 40), design: s(b.design, 40), budget: s(b.budget, 60), occasion: s(b.occasion, 40), date: s(b.date, 10), time: s(b.time, 40), type: s(b.type, 60), req: s(b.req || b.message, 1500), page: s(b.page, 200) };
  if (kind === "quote" && !f.category) return json(res, 400, { error: "Please choose a jewellery category.", field: "category" });
  if (kind === "booking" && (!f.date || !f.time)) return json(res, 400, { error: "Please choose a preferred date and time.", field: "date" });
  if (kind === "contact" && f.req.length < 5) return json(res, 400, { error: "Please enter your message.", field: "message" });
  const lead = { id, kind, source, createdAt: at, stage: STAGES[0], ...f, files, assigned: "", followUp: "", final: "", notes: [], quotes: [], history: [{ at, by: "website", stage: STAGES[0] }] };
  await writeJSON(`leads/${id}.json`, lead);
  await leadIndexPut("leads/", lead).catch((x) => console.error("[lead-index] append failed", x?.message || x));
  const C = await getContent();
  const lines = kind === "booking" ? WA.showroom(name, f.date, f.time, `${f.type}${f.req ? " – " + f.req : ""}`) + `\n\nReference: ${id}`
    : kind === "quote" ? `Hello Jauhari Jewellery, I have submitted a quotation request on your website.\n\nReference: ${id}\nName: ${name}\nCategory: ${C.collections.find((c) => c.key === f.category)?.name || f.category}${f.design ? "\nDesign ID: " + f.design : ""}${f.budget ? "\nBudget: " + f.budget : ""}${f.occasion ? "\nOccasion: " + f.occasion : ""}\n\nKindly share the latest price, weight, purity, making charges and availability.`
    : `Hello Jauhari Jewellery, I sent a message on your website (Reference: ${id}).\n\n${f.req}`;
  return json(res, 200, { ok: true, id, wa: waLink(C.settings.whatsapp, lines) });
}
// --- admin helpers ---
const SECTIONS = { hero: "content", collections: "content", signature: "content", products: "content", gallery: "content", offers: "content", goldRates: "content", testimonials: "testimonials", settings: "settings" };
async function allLeads() { return (await leadIndex("leads/")).filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }

const csvCell = (v) => { let t = String(v ?? ""); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const ist = (iso) => (iso ? new Date(new Date(iso).getTime() + 5.5 * 3600e3).toISOString().replace("T", " ").slice(0, 16) + " IST" : "");
async function admin(r, req, res, url) {
  const secure = PROD() || req.headers["x-forwarded-proto"] === "https";
  if (r === "admin/login") {
    if (req.method !== "POST" || !sameOrigin(req)) return json(res, 403, { error: "forbidden" });
    const b = await body(req);
    const out = await attemptLogin(s(b.pin, 20), ipOf(req));
    if (!out.ok) return json(res, out.status, { error: out.error, left: out.left, retryAfter: out.retryAfter });
    return json(res, 200, { ok: true, role: out.role, perms: ROLES[out.role] }, { "Set-Cookie": cookieSet(makeSession(out.role), secure) });
  }
  if (r === "admin/logout") return json(res, 200, { ok: true }, { "Set-Cookie": cookieClear(secure) });
  const ses = readSession(req);
  if (!ses) return json(res, 401, { error: "auth" });
  if (!sameOrigin(req)) return json(res, 403, { error: "forbidden" });
  const need = (perm) => { if (!can(ses.role, perm)) { json(res, 403, { error: "Your role cannot do this." }); return false; } return true; };
  const q = Object.fromEntries(url.searchParams);
  switch (r) {
    case "admin/me": return json(res, 200, { role: ses.role, perms: ROLES[ses.role], stages: STAGES });
    case "admin/content": {
      if (req.method === "GET") return json(res, 200, await getContent({ fresh: true }));
      if (req.method !== "PUT") break;
      const b = await body(req); const perm = SECTIONS[b.section];
      if (!perm) return json(res, 400, { error: "unknown section" });
      if (!need(perm)) return;
      const C = structuredClone(await getContent({ fresh: true }));
      let v = b.value;
      if (b.section === "goldRates") { const o = C.goldRates; v = { k24: s(v.k24, 12).replace(/[^\d.]/g, ""), k22: s(v.k22, 12).replace(/[^\d.]/g, ""), k18: s(v.k18, 12).replace(/[^\d.]/g, ""), show: !!v.show }; v.updatedAt = v.k24 !== o.k24 || v.k22 !== o.k22 || v.k18 !== o.k18 ? (v.k24 || v.k22 || v.k18 ? new Date().toISOString() : "") : o.updatedAt; }
      if (b.section === "testimonials" && Array.isArray(v)) v = v.map((t) => ({ ...t, published: !!(t.published && t.consent) }));
      if (["collections", "products", "gallery", "offers", "testimonials", "signature"].includes(b.section) && !Array.isArray(v)) return json(res, 400, { error: "expected a list" });
      if (b.section === "offers") v = v.map((o) => ({ ...o, slug: s(o.slug || o.title, 80).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || rid(6).toLowerCase() }));
      if (b.section === "products") { const ids = new Set(); for (const p of v) { p.id = s(p.id, 40).replace(/[^A-Za-z0-9_-]/g, "-") || "JD-" + rid(5); if (ids.has(p.id)) return json(res, 400, { error: "Duplicate design ID: " + p.id }); ids.add(p.id); if (!p.createdAt) p.createdAt = new Date().toISOString(); } }
      if (JSON.stringify(v).length > 900e3) return json(res, 413, { error: "too large" });
      C[b.section] = v;
      return json(res, 200, { ok: true, content: await saveContent(C) });
    }
    case "admin/upload": {
      if (req.method === "DELETE") { if (!can(ses.role, "content") && !can(ses.role, "testimonials")) return json(res, 403, { error: "forbidden" }); const n = s(q.img, 80).replace(/^u:/, ""); if (!/^[a-z0-9]{6,40}\.(webp|jpg|png|gif)$/.test(n)) return json(res, 400, { error: "bad name" }); await delPaths(["pub/" + n]); return json(res, 200, { ok: true }); }
      if (req.method !== "POST") break;
      if (!can(ses.role, "content") && !can(ses.role, "testimonials")) return json(res, 403, { error: "Your role cannot do this." });
      const b = await body(req); const d = decodeFile(b, 4e6);
      if (!d) return json(res, 400, { error: "no file" });
      const name = `${Date.now().toString(36)}${rid(8).toLowerCase()}.${d.ext}`;
      await writeBuf("pub/" + name, d.buf, d.type);
      return json(res, 200, { ok: true, img: "u:" + name, url: "/u/" + name });
    }
    case "admin/leads": if (!need("leads")) return; return json(res, 200, { leads: await allLeads() });
    case "admin/lead": {
      if (!need("leads")) return;
      const id = s(q.id || "", 40); if (!/^J[QBCF]-\d{6}-[A-Z0-9]{5}$/.test(id)) return json(res, 400, { error: "bad id" });
      const p = `leads/${id}.json`; const L = await readJSON(p, { fresh: true }); if (!L) return json(res, 404, { error: "not found" });
      if (req.method === "GET") return json(res, 200, L);
      if (req.method === "DELETE") { if (!need("delete")) return; await delPaths([p, ...(L.files || [])]); await leadIndexRemove("leads/", id); return json(res, 200, { ok: true }); }
      if (req.method !== "PATCH") break;
      const b = await body(req), at = new Date().toISOString(), by = ses.role;
      if (b.stage && b.stage !== L.stage) { if (!STAGES.includes(b.stage)) return json(res, 400, { error: "bad stage" }); L.stage = b.stage; L.history.push({ at, by, stage: b.stage }); }
      for (const k of ["assigned", "followUp", "final", "designs"]) if (k in b) L[k] = s(b[k], 200);
      if (b.note) L.notes.push({ at, by, text: s(b.note, 2000) });
      if (b.quote && typeof b.quote === "object") { const qq = {}; for (const k of ["purity", "netWeight", "rate", "stone", "making", "other", "gst", "total", "validity", "terms", "design"]) qq[k] = s(b.quote[k], k === "terms" ? 1500 : 80); L.quotes.push({ at, by, ...qq }); L.history.push({ at, by, event: "Quotation prepared" }); }
      L.updatedAt = at;
      await writeJSON(p, L);
      await leadIndexPut("leads/", L);
      return json(res, 200, L);
    }
    case "admin/file": {
      const p = s(q.p, 200);
      if (!/^uploads\/J[QBCF]-\d{6}-[A-Z0-9]{5}\/[\w.-]+$/.test(p)) return json(res, 400, { error: "bad path" });
      if (!can(ses.role, p.includes("/JF-") ? "testimonials" : "leads")) return json(res, 403, { error: "forbidden" });
      const f = await readBuf(p, { fresh: true }); if (!f) return json(res, 404, { error: "not found" });
      return send(res, 200, f.buf, { "Content-Type": f.type, "Cache-Control": "private, no-store", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff" });
    }
    case "admin/export": {
      if (!need("leads")) return;
      const cols = ["id", "kind", "source", "createdAt", "stage", "name", "phone", "whatsapp", "email", "category", "design", "budget", "occasion", "date", "time", "type", "req", "assigned", "followUp", "final", "notes", "quotes", "files"];
      const rows = (await allLeads()).map((L) => cols.map((c) => csvCell(c === "createdAt" ? ist(L.createdAt) : c === "notes" ? L.notes.map((n) => `[${ist(n.at)}] ${n.text}`).join(" | ") : c === "quotes" ? L.quotes.length : c === "files" ? (L.files || []).length : L[c])).join(","));
      return send(res, 200, "\ufeff" + [cols.join(","), ...rows].join("\r\n"), { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="jauhari-leads-${nowIST().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" });
    }
    case "admin/feedback": {
      if (!need("testimonials")) return;
      if (req.method === "GET") { const list = (await leadIndex("feedback/")).filter(Boolean).sort((a, b) => b.at.localeCompare(a.at)); return json(res, 200, { feedback: list }); }
      const b = await body(req); const id = s(b.id, 40); if (!/^JF-\d{6}-[A-Z0-9]{5}$/.test(id)) return json(res, 400, { error: "bad id" });
      const F = await readJSON(`feedback/${id}.json`, { fresh: true }); if (!F) return json(res, 404, { error: "not found" });
      if (b.action === "reject") { await delPaths([`feedback/${id}.json`, ...(F.photo ? [F.photo] : [])]); await leadIndexRemove("feedback/", id); return json(res, 200, { ok: true }); }
      if (b.action !== "publish") break;
      if (!F.consent || b.consentChecked !== true) return json(res, 400, { error: "Publishing needs the customer’s consent — tick the consent checkbox first." });
      let photo = "";
      if (F.photo && b.withPhoto) { const f = await readBuf(F.photo, { fresh: true }); if (f) { const n = `${Date.now().toString(36)}${rid(8).toLowerCase()}.${F.photo.split(".").pop()}`; await writeBuf("pub/" + n, f.buf, f.type); photo = "u:" + n; } }
      const C = structuredClone(await getContent({ fresh: true }));
      C.testimonials = [{ id, name: s(b.name || F.name, 80), text: s(b.text || F.text, 1500), kind: F.kind, photo, video: "", consent: true, consentAt: F.consentAt, published: true, at: new Date().toISOString() }, ...C.testimonials.filter((t) => t.id !== id)];
      await saveContent(C);
      F.status = "published"; await writeJSON(`feedback/${id}.json`, F); await leadIndexPut("feedback/", F);
      return json(res, 200, { ok: true });
    }
    case "admin/backup": {
      if (!need("backup")) return;
      const data = await snapshot();
      return send(res, 200, JSON.stringify(data, null, 1), { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="jauhari-backup-${nowIST().toISOString().slice(0, 10)}.json"`, "Cache-Control": "no-store" });
    }
  }
  return json(res, 404, { error: "not found" });
}
async function snapshot() {

  return { at: new Date().toISOString(), content: await getContent({ fresh: true }), leads: await allLeads(), feedback: (await leadIndex("feedback/")).filter(Boolean), note: "Uploaded files stay in Blob storage under uploads/ and pub/." };
}
// --- main ---
export default async function handler(req, res) {
  const url = new URL(req.url, "http://x");
  const r = String(url.searchParams.get("r") || "").replace(/^\/+|\/+$/g, "");
  try {
    if (r === "page") {
      if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "");
      let p = "/" + String(url.searchParams.get("p") || "").replace(/^\/+/, "");
      if (p.length > 1 && p.endsWith("/")) return send(res, 308, "", { Location: p.replace(/\/+$/, "") + (url.search.replace(/[?&](r|p)=[^&]*/g, "").replace(/^&/, "?") || "") });
      const q = Object.fromEntries([...url.searchParams].filter(([k]) => k !== "r" && k !== "p").map(([k, v]) => [k, String(v).slice(0, 80)]));
      const preview = q.preview === "1" ? readSession(req) : null;
      const out = renderPage(await getContent(), p, q, { admin: preview });
      return send(res, out.status, req.method === "HEAD" ? "" : out.html, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": preview ? "private, no-store" : out.status === 200 ? "public, max-age=0, s-maxage=60, stale-while-revalidate=86400" : "public, max-age=0, s-maxage=30" , ...(preview ? {} : { "CDN-Cache-Control": out.status === 200 ? "public, s-maxage=60, stale-while-revalidate=86400" : "public, s-maxage=30" }) });
    }
    if (r === "sitemap") return send(res, 200, sitemap(await getContent()), { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" });
    if (r === "u") {
      const f = String(url.searchParams.get("f") || "");
      if (!/^[a-z0-9]{6,40}\.(webp|jpg|png|gif)$/.test(f)) return send(res, 404, "Not found");
      const b = await readStream("pub/" + f); if (!b) return send(res, 404, "Not found", { "Cache-Control": "public, s-maxage=60" });
      res.statusCode = 200; res.setHeader("Content-Type", b.type); res.setHeader("Cache-Control", "public, max-age=31536000, immutable"); res.setHeader("X-Content-Type-Options", "nosniff");
      for await (const c of b.stream) res.write(c); return res.end();
    }
    if (r === "health") return json(res, 200, { ok: true, store: process.env.STORE === "fs" ? "fs" : process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "missing", admin: !!process.env.ADMIN_PINS && !!process.env.SESSION_SECRET });
    if (r === "cron-backup") {
      const tok = String(req.headers.authorization || "");
      if (!process.env.CRON_SECRET || tok !== `Bearer ${process.env.CRON_SECRET}`) return json(res, 401, { error: "auth" });
      const data = await snapshot(); const d = nowIST().toISOString().slice(0, 10);
      await writeJSON(`backups/${d}.json`, data);
      const old = (await listPrefix("backups/")).map((b) => b.pathname).sort().slice(0, -14); await delPaths(old);
      return json(res, 200, { ok: true, saved: `backups/${d}.json`, removed: old.length });
    }
    if (KINDS[r]) { if (req.method !== "POST") return json(res, 405, { error: "method" }); return await submit(r, req, res); }
    if (r.startsWith("admin/")) return await admin(r, req, res, url);
    return json(res, 404, { error: "not found" });
  } catch (e) {
    console.error("api error", r, e?.message);
    if (!res.headersSent) return json(res, e.status || 500, { error: e.status ? e.message : "Something went wrong. Please try again or contact us on WhatsApp." });
  }
}
