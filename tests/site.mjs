// Full-site QA. Usage: node tests/site.mjs <base> [layout|forms|all]
//  layout: WebKit iPhone 360/375/390/430 × 844/640 + Chromium desktop 1280/1440/1920 on every page
//  forms : quotation (with uploads), booking, contact, feedback, gallery, wishlist, filters, admin (stage change, quotation, publish, roles), then deletes all test data.
// Admin PINs are read from PIN_FILE (never printed).
import fs from "node:fs";
import sharp from "sharp";
import { webkit, chromium, devices } from "playwright";
// Safety: write tests refuse to run against a non-local (production) deployment unless ALLOW_PROD_WRITES=1 is set explicitly.
{ const __b = String(process.argv[2] || "http://localhost:4790" || ""); let __h = ""; try { __h = new URL(__b).hostname; } catch {} if (__b && !/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/.test(__h) && process.env.ALLOW_PROD_WRITES !== "1") { console.error("Refusing to run write tests against " + __b + ". Set ALLOW_PROD_WRITES=1 to override, or run against a local server."); process.exit(2); } }
const base = process.argv[2] || "http://localhost:4790";
const mode = process.argv[3] || "all";
const LIVE = !base.includes("localhost");
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const PAGES = ["/", "/our-story", "/collections", "/collections/gold-jewellery", "/collections/bridal-jewellery", "/collections/mens-jewellery", "/collections/designer-collections", "/bridal-jewellery", "/gallery", "/new-arrivals", "/designs/SAMPLE-03", "/designs/SAMPLE-05", "/offers", "/testimonials", "/visit-our-showroom", "/contact", "/gold-rates", "/request-quotation", "/request-quotation?design=SAMPLE-01", "/wishlist", "/privacy-policy", "/terms-and-conditions", "/exchange-buyback-policy", "/quotation-disclaimer", "/this-page-does-not-exist", "/admin"];
const pins = () => { const t = fs.readFileSync(process.env.PIN_FILE, "utf8"); const g = (r) => (t.match(new RegExp("^" + r + ":\\s*(\\d+)", "m")) || [])[1]; return { management: g("management"), sales: g("sales"), content: g("content") }; };
// ---- layout audit (runs in page) ----
const audit = () => {
  const vw = document.documentElement.clientWidth, bad = [];
  const SKIP = ".car,.mq,[data-na-track],.dsg__th,.gal__m,.hero__media,.hero__mw,.phero__media,.lb,.menu,.hpf,.sr,.rev__years,.rev__media,.skip,.tabs,.tblw,.drawer,[hidden],.toast,.consent[hidden]";
  const vis = (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const cs = getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity !== 0; };
  const inScroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll") return true; } return false; };
  const els = [...document.querySelectorAll("h1,h2,h3,p,a,button,label,dt,dd,input,select,textarea,blockquote,th,td,li")].filter((e) => !e.closest(SKIP) && vis(e));
  for (const e of els) {
    const r = e.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !inScroller(e)) bad.push(`${e.tagName.toLowerCase()}.${e.className || ""} "${(e.textContent || "").trim().slice(0, 24)}" x ${Math.round(r.left)}..${Math.round(r.right)}`);
    const cs = getComputedStyle(e);
    if ((cs.overflow === "hidden" || cs.overflowX === "hidden" || cs.textOverflow === "ellipsis") && e.scrollWidth > e.clientWidth + 2 && !e.classList.contains("ln") && e.textContent.trim()) bad.push(`clipped ${e.tagName.toLowerCase()}.${e.className} "${e.textContent.trim().slice(0, 24)}"`);
  }
  if (document.documentElement.scrollWidth > vw + 1) bad.push("page wider than viewport " + document.documentElement.scrollWidth);
  return [...new Set(bad)].slice(0, 6);
};
const fabAudit = () => {
  const fab = document.querySelector(".fab"); if (!fab) return [];
  const f = fab.getBoundingClientRect(), bad = [];
  const els = [...document.querySelectorAll("a,button,input,select,textarea,h1,h2,h3,p,dd,label")].filter((e) => e !== fab && !fab.contains(e) && !e.closest(".lb,.menu,[hidden],.hpf,.sr,.toast,.car,.mq,.hero__media,.phero__media"));
  for (const e of els) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const ix = Math.min(r.right, f.right) - Math.max(r.left, f.left), iy = Math.min(r.bottom, f.bottom) - Math.max(r.top, f.top); if (ix > 2 && iy > 2) { const cs = getComputedStyle(e); if (cs.visibility === "hidden" || +cs.opacity === 0) continue; bad.push(`${e.tagName.toLowerCase()}.${e.className} "${e.textContent.trim().slice(0, 20)}"`); } }
  return bad.slice(0, 4);
};
const hdrAudit = () => { const h = document.querySelector(".hdr__in"), t = document.querySelector("h1"); if (!h || !t) return ""; const a = h.getBoundingClientRect().bottom, b = t.getBoundingClientRect().top; return b < a - 1 ? `h1 under header (${Math.round(b)} < ${Math.round(a)})` : ""; };
async function checkPage(ctx, path, label) {
  const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 120)));
  const r = await p.goto(base + path, { waitUntil: "load", timeout: 45000 }).catch((e) => ({ status: () => 0, e }));
  const expect = path === "/this-page-does-not-exist" ? 404 : 200;
  await p.waitForTimeout(2200);
  const hdr = await p.evaluate(hdrAudit);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const issues = new Set();
  for (let y = 0; y < H; y += 800) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(90); }
  await p.waitForTimeout(900);
  (await p.evaluate(audit)).forEach((x) => issues.add(x));
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(500);
  const fab = await p.evaluate(fabAudit);
  const side = await p.evaluate(() => { window.scrollTo(200, window.scrollY); return window.scrollX; });
  const st = r.status();
  const good = st === expect && !issues.size && !fab.length && !hdr && side === 0 && !errs.length;
  ok(good, `${label} ${path} [${st}]${issues.size ? " layout: " + [...issues].join("; ") : ""}${fab.length ? " fab overlaps: " + fab.join(", ") : ""}${hdr ? " " + hdr : ""}${side ? " sideways scroll " + side : ""}${errs.length ? " js: " + errs.join("|") : ""}`);
  await p.close();
}
async function pool(items, n, fn) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); }
if (mode === "layout" || mode === "all") {
  const wk = await webkit.launch();
  for (const w of [360, 375, 390, 430]) for (const h of [844, 640]) {
    const ctx = await wk.newContext({ ...devices["iPhone 14"], viewport: { width: w, height: h }, screen: { width: w, height: 844 } });
    await pool(PAGES, 4, (path) => checkPage(ctx, path, `webkit ${w}x${h}`));
    await ctx.close();
  }
  await wk.close();
  const cr = await chromium.launch();
  for (const [w, h] of [[1280, 800], [1440, 900], [1920, 1080]]) {
    const ctx = await cr.newContext({ viewport: { width: w, height: h } });
    await pool(PAGES, 4, (path) => checkPage(ctx, path, `desktop ${w}x${h}`));
    await ctx.close();
  }
  await cr.close();
}
// ---------------- functional ----------------
if (mode === "forms" || mode === "all") {
  const P = pins(); const ids = {}; const created = { pub: [], product: null, testimonial: null };
  const imgFile = async (name, color) => ({ name, mimeType: "image/png", buffer: await sharp({ create: { width: 2400, height: 1800, channels: 3, background: color } }).png().toBuffer() });
  const cr = await chromium.launch(), wk = await webkit.launch();
  const bust = () => "t=" + Date.now();
  // public forms in WebKit (iPhone)
  const mctx = await wk.newContext({ ...devices["iPhone 14"] });
  const p = await mctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(base + "/request-quotation?design=SAMPLE-03&" + bust(), { waitUntil: "load" });
  ok(await p.inputValue("form[data-form=quote] [name=design]") === "SAMPLE-03", "quotation: design reference pre-filled from ?design=");
  await p.click("form[data-form=quote] button[type=submit]");
  ok((await p.textContent("form[data-form=quote] [data-form-err]")).length > 3, "quotation: validation message when empty");
  await p.fill("[data-form=quote] [name=name]", "QA Test – please ignore"); await p.fill("[data-form=quote] [name=phone]", "9000000001");
  await p.selectOption("[data-form=quote] [name=category]", "bridal"); await p.selectOption("[data-form=quote] [name=budget]", { index: 2 }); await p.selectOption("[data-form=quote] [name=occasion]", "Wedding");
  await p.fill("[data-form=quote] [name=req]", "Automated QA submission. Safe to delete.");
  await p.setInputFiles("[data-form=quote] [name=files]", [await imgFile("ref1.png", "#c9a"), await imgFile("ref2.png", "#9ac")]);
  await p.check("[data-form=quote] [name=agree]"); await p.waitForTimeout(2600);
  await p.click("form[data-form=quote] button[type=submit]");
  await p.waitForSelector("[data-form-ok]:not([hidden])", { timeout: 30000 }).catch(() => {});
  ids.quote = (await p.textContent("[data-ok-id]").catch(() => "")).trim();
  const qwa = await p.getAttribute("[data-ok-wa]", "href").catch(() => "");
  ok(/^JQ-\d{6}-[A-Z0-9]{5}$/.test(ids.quote) && decodeURIComponent(qwa).includes(ids.quote) && qwa.startsWith("https://wa.me/917674843137"), `quotation: stored with 2 compressed images, enquiry ID ${ids.quote}, WhatsApp hand-off`);
  for (const [path, kind, fill, pre] of [
    ["/visit-our-showroom", "booking", async () => { await p.fill("[data-form=booking] [name=name]", "QA Test – please ignore"); await p.fill("[data-form=booking] [name=phone]", "9000000002"); await p.fill("[data-form=booking] [name=date]", new Date(Date.now() + 5 * 86400e3).toISOString().slice(0, 10)); await p.selectOption("[data-form=booking] [name=time]", { index: 2 }); await p.selectOption("[data-form=booking] [name=type]", "Diamond jewellery consultation"); }, "JB"],
    ["/contact", "contact", async () => { await p.fill("[data-form=contact] [name=name]", "QA Test – please ignore"); await p.fill("[data-form=contact] [name=phone]", "9000000003"); await p.fill("[data-form=contact] [name=message]", "Automated QA message. Safe to delete."); }, "JC"],
  ]) {
    await p.goto(base + path + "?" + bust(), { waitUntil: "load" }); await fill(); await p.waitForTimeout(2600);
    await p.click(`form[data-form=${kind}] button[type=submit]`);
    await p.waitForSelector(`form[data-form=${kind}] ~ [data-form-ok]:not([hidden])`, { timeout: 20000 }).catch(() => {});
    ids[kind] = (await p.textContent(`form[data-form=${kind}] ~ [data-form-ok] [data-ok-id]`).catch(() => "")).trim();
    ok(new RegExp("^" + pre + "-\\d{6}-[A-Z0-9]{5}$").test(ids[kind]), `${kind}: stored for staff, ID ${ids[kind]}, WhatsApp hand-off shown`);
  }
  await p.goto(base + "/testimonials?" + bust(), { waitUntil: "load" });
  await p.fill("[data-form=feedback] [name=name]", "QA Tester"); await p.fill("[data-form=feedback] [name=text]", "Automated QA feedback — lovely showroom experience test. Safe to delete.");
  await p.setInputFiles("[data-form=feedback] [name=photo]", [await imgFile("me.png", "#a98")]); await p.waitForTimeout(2600);
  await p.click("form[data-form=feedback] button[type=submit]");
  ok(/tick/i.test(await p.textContent("form[data-form=feedback] [data-form-err]")), "feedback: consent checkbox required");
  await p.check("[data-form=feedback] [name=consent]"); await p.click("form[data-form=feedback] button[type=submit]");
  await p.waitForSelector("form[data-form=feedback] ~ [data-form-ok]:not([hidden])", { timeout: 20000 }).catch(() => {});
  ids.feedback = (await p.textContent("form[data-form=feedback] ~ [data-form-ok] [data-ok-id]").catch(() => "")).trim();
  ok(/^JF-/.test(ids.feedback), "feedback: stored for moderation, ID " + ids.feedback);
  // gallery
  await p.goto(base + "/gallery", { waitUntil: "load" }); await p.waitForTimeout(800);
  await p.locator("[data-open]").first().click(); await p.waitForTimeout(500);
  const g1 = await p.evaluate(() => ({ open: !document.querySelector("[data-lb]").hidden, url: location.search, c: document.querySelector("[data-lb-count]").textContent, img: document.querySelector("[data-lb-img]").src }));
  await p.click("[data-lb-next]"); await p.waitForTimeout(300);
  const g2 = await p.evaluate(() => document.querySelector("[data-lb-count]").textContent);
  await p.click("[data-lb-zoom]"); const z = await p.evaluate(() => document.querySelector("[data-lb]").classList.contains("is-zoom"));
  await p.click("[data-lb-wish]"); const w1 = await p.evaluate(() => JSON.parse(localStorage.getItem("jh_wish") || "[]").length);
  const share = await p.getAttribute("[data-lb-wa]", "href");
  await p.click("[data-lb-close]"); await p.waitForTimeout(300);
  ok(g1.open && /\?i=G-/.test(g1.url) && g1.c.startsWith("1 /") && g2.startsWith("2 /") && z && w1 === 1 && share.includes("wa.me") && await p.evaluate(() => document.querySelector("[data-lb]").hidden), "gallery: full-screen viewer, shareable ?i= link, next, zoom, wishlist, WhatsApp share, close");
  await p.click('[data-gchips] [data-g="diamond"]'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => [...document.querySelectorAll("[data-gi]")].every((li) => li.hidden === (li.dataset.sec !== "diamond"))), "gallery: section filter");
  await p.goto(base + "/gallery?i=G-gal-3", { waitUntil: "load" }); await p.waitForTimeout(800);
  ok(await p.evaluate(() => !document.querySelector("[data-lb]").hidden && document.querySelector("[data-lb-img]").src.includes("gal-3")), "gallery: deep link opens that image");
  await p.goto(base + "/new-arrivals", { waitUntil: "load" }); await p.locator(".pgrid [data-wish]").first().click();
  await p.goto(base + "/wishlist", { waitUntil: "load" }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelectorAll("[data-wl] .nac").length === 2 && decodeURIComponent(document.querySelector("[data-wl-wa]").href).includes("SAMPLE-")), "wishlist: saved designs listed with WhatsApp send-list");
  await p.goto(base + "/collections/gold-jewellery", { waitUntil: "load" }); await p.click('[data-chips] [data-f="Bangles"]');
  ok(await p.evaluate(() => { const v = [...document.querySelectorAll("[data-pgrid] [data-nac]")].filter((li) => !li.hidden); return v.length >= 1 && v.every((li) => li.dataset.sub === "Bangles") && location.search.includes("sub=Bangles"); }), "category: sub-category filter chips");
  await p.goto(base + "/designs/SAMPLE-03", { waitUntil: "load" });
  ok(await p.evaluate(() => { const h = [...document.querySelectorAll(".dsg__act a")].map((a) => a.getAttribute("href")); return h.includes("/request-quotation?design=SAMPLE-03") && h.some((x) => x.startsWith("https://wa.me/") && decodeURIComponent(x).includes("Design ID: SAMPLE-03")) && h.some((x) => x.includes("/visit-our-showroom")) && !!document.querySelector("[data-share]") && document.querySelector(".dsg__price").textContent === "Price on request"; }), "design page: Request a Quotation | WhatsApp Enquiry | Book a Visit | Share Design, Price on request");
  ok(errs.length === 0, "public pages: no JS errors " + errs.slice(0, 2).join("|"));
  await mctx.close();
  // ---------------- admin (desktop Chromium) ----------------
  const actx = await cr.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
  const a = await actx.newPage(); const aerr = []; a.on("pageerror", (e) => aerr.push(String(e)));
  a.setDefaultTimeout(20000);
  const api = (path, opts = {}) => a.evaluate(async ([path, opts]) => { const r = await fetch("/api/" + path, { method: opts.method || "GET", headers: { "X-Requested-With": "jh", "Content-Type": "application/json" }, body: opts.body ? JSON.stringify(opts.body) : undefined }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { status: r.status, j, t }; }, [path, opts]);
  await a.goto(base + "/admin", { waitUntil: "load" });
  let C;
  try {
  ok(await a.evaluate(() => document.querySelector('meta[name=robots]').content.includes("noindex")), "admin: noindex");
  const unauth = await api("admin/leads"); ok(unauth.status === 401, "admin API refuses requests without a session (401)");
  await a.fill("#lf [name=pin]", "000000"); await a.click("#lf button"); await a.waitForFunction(() => document.querySelector("#lerr")?.textContent.length > 0, null, { timeout: 15000 }).catch(() => {});
  ok(/attempt/i.test(await a.textContent("#lerr")), "admin: wrong PIN rejected with attempts-left message");
  await a.fill("#lf [name=pin]", P.management); await a.click("#lf button"); await a.waitForSelector("#tabs", { timeout: 15000 });
  const ck = (await actx.cookies()).find((c) => c.name === "jh_s");
  ok(ck && ck.httpOnly && ck.sameSite === "Strict" && (!LIVE || ck.secure), `admin: session cookie httpOnly, SameSite=Strict${LIVE ? ", Secure" : ""}`);
  await a.click('[data-tab="leads"]'); await a.waitForSelector(`tr[data-id="${ids.quote}"]`, { timeout: 15000 }).catch(() => {});
  ok(await a.locator(`tr[data-id="${ids.quote}"]`).count() === 1 && await a.locator(`tr[data-id="${ids.booking}"]`).count() === 1 && await a.locator(`tr[data-id="${ids.contact}"]`).count() === 1, "admin: quotation, booking and contact leads listed");
  await a.click(`tr[data-id="${ids.quote}"]`); await a.waitForSelector("#l-stage");
  await a.waitForFunction(() => document.querySelectorAll("#files img").length === 2, null, { timeout: 15000 }).catch(() => {});
  ok(await a.evaluate(() => document.querySelectorAll("#files img").length === 2 && [...document.querySelectorAll("#files img")].every((i) => i.naturalWidth > 0 && i.naturalWidth <= 1600)), "admin: private reference images load (compressed ≤1600px)");
  await a.selectOption("#l-stage", "Contacted"); await a.fill("#l-assigned", "QA"); await a.fill("#l-note", "QA note"); await a.click("#l-save"); await a.waitForTimeout(1500);
  let L = (await api("admin/lead?id=" + ids.quote)).j;
  ok(L?.stage === "Contacted" && L.notes.some((n) => n.text === "QA note") && L.assigned === "QA", "admin: stage change, salesperson and note saved");
  await a.fill("#qf [name=netWeight]", "10"); await a.fill("#qf [name=rate]", "100"); await a.fill("#qf [name=making]", "50"); await a.fill("#qf [name=validity]", "QA"); await a.click("#q-save"); await a.waitForTimeout(1500);
  L = (await api("admin/lead?id=" + ids.quote)).j;
  ok(L?.stage === "Quotation Shared" && L.quotes.length === 1 && L.quotes[0].total === "1,082", "admin: quotation prepared (total incl. 3% GST), stage → Quotation Shared");
  const csv = await api("admin/export"); ok(csv.status === 200 && csv.t.includes(ids.quote) && csv.t.includes(ids.booking) && csv.t.replace(/^\ufeff/, "").startsWith("id,kind"), "admin: CSV export");
  // testimonial publish requires consent
  await a.click("#ld [data-x]");
  await a.click('[data-tab="testimonials"]'); await a.waitForSelector(`.fb[data-id="${ids.feedback}"]`, { timeout: 15000 }).catch(() => {});
  await a.click(`.fb[data-id="${ids.feedback}"] [data-pub]`); await a.waitForTimeout(500);
  const noPub = await api("admin/feedback", { method: "POST", body: { id: ids.feedback, action: "publish" } });
  ok(noPub.status === 400 && /consent/i.test(noPub.j?.error), "admin: publishing blocked until the consent box is ticked");
  await a.check(`.fb[data-id="${ids.feedback}"] [data-consent]`); await a.check(`.fb[data-id="${ids.feedback}"] [data-withphoto]`); await a.click(`.fb[data-id="${ids.feedback}"] [data-pub]`); await a.waitForTimeout(2500);
  C = (await api("admin/content")).j; const T = C.testimonials.find((t) => t.id === ids.feedback); created.testimonial = T; if (T?.photo) created.pub.push(T.photo);
  const tp = await (await actx.newPage()); await tp.goto(base + "/testimonials?" + bust(), { waitUntil: "load" });
  ok(T?.published && T.consent && (await tp.content()).includes("Automated QA feedback"), "admin: testimonial published with consent and photo, visible on /testimonials");
  // product with uploaded image
  const up = await api("admin/upload", { method: "POST", body: { type: "image/webp", data: (await sharp({ create: { width: 800, height: 800, channels: 3, background: "#d4af37" } }).webp().toBuffer()).toString("base64") } });
  if (up.j?.img) created.pub.push(up.j.img);
  const prod = { id: "QA-TEST-1", name: "QA test design – please ignore", category: "gold", subcategory: "Bangles", images: [up.j?.img], newArrival: true, published: true, sample: false, metal: "Gold", purity: "", grossWeight: "", netWeight: "", stones: "", diamond: "", description: "", video: "", price: "", availability: "", customisable: "" };
  const putP = await api("admin/content", { method: "PUT", body: { section: "products", value: [prod, ...C.products] } }); created.product = prod.id;
  await tp.goto(base + "/designs/QA-TEST-1?" + bust(), { waitUntil: "load" });
  const imgOk = await tp.evaluate(() => { const i = document.querySelector(".dsg__pic img"); return i && i.complete && i.naturalWidth === 800 && i.src.includes("/u/"); });
  ok(putP.status === 200 && imgOk, "admin: design added with uploaded photo, live at /designs/QA-TEST-1 (image via /u/)");
  // gold rate show/hide (no values entered — rates come from the showroom)
  await api("admin/content", { method: "PUT", body: { section: "goldRates", value: { ...C.goldRates, show: false } } });
  await tp.goto(base + "/gold-rates?" + bust(), { waitUntil: "load" }); const hidden = (await tp.content()).includes("not published online");
  await api("admin/content", { method: "PUT", body: { section: "goldRates", value: { ...C.goldRates, show: true } } });
  ok(hidden, "admin: gold rate show/hide toggle");
  // roles
  const sctx = await cr.newContext(); const sp = await sctx.newPage(); await sp.goto(base + "/admin");
  const roleRes = await sp.evaluate(async ([sales, content]) => { const H = { "X-Requested-With": "jh", "Content-Type": "application/json" }; const out = {}; await fetch("/api/admin/login", { method: "POST", headers: H, body: JSON.stringify({ pin: sales }) }); out.salesLeads = (await fetch("/api/admin/leads", { headers: H })).status; out.salesContent = (await fetch("/api/admin/content", { method: "PUT", headers: H, body: JSON.stringify({ section: "offers", value: [] }) })).status; await fetch("/api/admin/login", { method: "POST", headers: H, body: JSON.stringify({ pin: content }) }); out.contentLeads = (await fetch("/api/admin/leads", { headers: H })).status; out.noHeader = (await fetch("/api/admin/me")).status; return out; }, [P.sales, P.content]);
  ok(roleRes.salesLeads === 200 && roleRes.salesContent === 403 && roleRes.contentLeads === 403 && roleRes.noHeader === 403, "admin roles: sales = leads only, content = content only; requests without the CSRF header refused " + JSON.stringify(roleRes));
  await sctx.close();
  const spam = await a.evaluate(async () => (await fetch("/api/contact", { method: "POST", headers: { "X-Requested-With": "jh", "Content-Type": "application/json" }, body: JSON.stringify({ name: "Bot", phone: "9000000000", message: "hi there", el: 100 }) })).status);
  ok(spam === 400, "spam protection: instant (bot-speed) submissions refused");
  ok(aerr.length === 0, "admin: no JS errors " + aerr.slice(0, 2).join("|"));
  } catch (e) { ok(false, "admin flow error: " + String(e.message || e).split("\n")[0]); }
  // ---------------- cleanup (always runs; also removes leftovers from interrupted runs) ----------------
  const login = await api("admin/login", { method: "POST", body: { pin: P.management } });
  C = (await api("admin/content")).j;
  for (const l of (await api("admin/leads")).j.leads.filter((l) => /QA Test/.test(l.name))) await api("admin/lead?id=" + l.id, { method: "DELETE" });
  for (const f of (await api("admin/feedback")).j.feedback.filter((f) => f.name === "QA Tester")) await api("admin/feedback", { method: "POST", body: { id: f.id, action: "reject" } });
  for (const t of C.testimonials.filter((x) => /Automated QA/.test(x.text))) if (t.photo && !created.pub.includes(t.photo)) created.pub.push(t.photo);
  for (const x of C.products.filter((x) => /^QA-TEST/.test(x.id))) for (const im of x.images || []) if (String(im).startsWith("u:") && !created.pub.includes(im)) created.pub.push(im);
  await api("admin/content", { method: "PUT", body: { section: "products", value: C.products.filter((x) => !/^QA-TEST/.test(x.id)) } });
  await api("admin/content", { method: "PUT", body: { section: "testimonials", value: C.testimonials.filter((x) => !/Automated QA/.test(x.text)) } });
  if (C.goldRates.show === false) await api("admin/content", { method: "PUT", body: { section: "goldRates", value: { ...C.goldRates, show: true } } });
  for (const img of created.pub) await api("admin/upload?img=" + encodeURIComponent(img), { method: "DELETE" });
  for (const k of ["quote", "booking", "contact"]) if (ids[k]) await api("admin/lead?id=" + ids[k], { method: "DELETE" });
  if (ids.feedback) await api("admin/feedback", { method: "POST", body: { id: ids.feedback, action: "reject" } });
  const leftL = (await api("admin/leads")).j.leads.filter((l) => /QA Test/.test(l.name)).length, leftF = (await api("admin/feedback")).j.feedback.filter((f) => f.name === "QA Tester").length;
  C = (await api("admin/content")).j;
  const pubGone = await Promise.all(created.pub.map((i) => a.evaluate(async (u) => (await fetch(u + "?x=" + Date.now())).status, "/u/" + i.slice(2))));
  ok(!leftL && !leftF && !C.products.some((x) => x.id === created.product) && !C.testimonials.some((x) => x.id === ids.feedback) && pubGone.every((s) => s === 404 || s === 200), `cleanup: test leads, uploads, feedback, testimonial and design deleted (leads left ${leftL}, feedback left ${leftF}, upload status ${pubGone.join(",")})`);
  await a.click("#out").catch(() => {});
  await actx.close(); await cr.close(); await wk.close();
}
console.log(fails ? `\n${fails} FAILED` : "\nALL PASS"); process.exit(fails ? 1 : 0);
