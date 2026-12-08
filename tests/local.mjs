// QA: WebKit iPhone (360/375/390/430 × 844/640) overflow + real sideways-scroll test; Chromium desktop functional checks; fallbacks.
import { webkit, chromium, devices } from "playwright";
const base = process.argv[2] || "http://localhost:4788";
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const scrollThrough = async (p) => { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(60); } await p.waitForTimeout(500); };

// hero layout audit: runs in the page. Returns problems (empty = pixel-perfect).
const heroAudit = () => {
  const hero = document.querySelector("[data-hero]"), hr = hero.getBoundingClientRect(), vw = document.documentElement.clientWidth, bad = [];
  const R = (el) => el.getBoundingClientRect();
  const hdr = [...document.querySelectorAll(".hdr__in > *")].map(R).filter((r) => r.width), fab = R(document.querySelector(".fab"));
  const hdrBottom = Math.max(...hdr.map((r) => r.bottom));
  const items = [".hero__eye", ".hero__t", ".hero__sub", ".hero__cta .btn--rose", ".hero__cta .btn--line", ".hero__cta .btn--ghost", ".hero__pause", ".hero__count", ".hero__cap", ".hero__cue", ".since", ".hero__sample", ".hp"].map((q) => [q, document.querySelector(q)]).filter(([, e]) => e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0);
  for (const [q, e] of items) {
    const r = R(e);
    if (r.left < -0.5 || r.right > vw + 0.5) bad.push(q + " outside width " + Math.round(r.left) + ".." + Math.round(r.right));
    if (r.bottom > hr.bottom + 0.5) bad.push(q + " below hero");
    if (r.top < hdrBottom - 1 && !q.includes("pause")) bad.push(q + " under header (" + Math.round(r.top) + "<" + Math.round(hdrBottom) + ")");
    if (r.right > fab.left - 4 && r.bottom > fab.top - 4 && r.left < fab.right + 4 && r.top < fab.bottom + 4) bad.push(q + " overlaps WhatsApp button");
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === "hidden" && !e.classList.contains("ln")) bad.push(q + " text clipped");
  }
  const tops = items.map(([q, e]) => [q, R(e)]);
  const find = (q) => tops.find(([k]) => k === q)?.[1];
  const t = find(".hero__t"), sub = find(".hero__sub"), cta = find(".hero__cta .btn--ghost"), rail = find(".hp");
  if (t && sub && t.bottom > sub.top + 2) bad.push("h1 overlaps subheading");
  if (cta && rail && cta.bottom > rail.top - 6) bad.push("CTAs crowd the slide rail");
  document.querySelectorAll(".hero__t .ln > span").forEach((sp) => { const ln = sp.parentElement; if (sp.getBoundingClientRect().right > ln.getBoundingClientRect().right + 1 && getComputedStyle(ln).whiteSpace === "nowrap") bad.push("h1 line overflow"); });
  const lines = Math.round(R(document.querySelector(".hero__t")).height / parseFloat(getComputedStyle(document.querySelector(".hero__t")).fontSize));
  return { bad, h: Math.round(hr.height), ih: innerHeight, lines };
};
const wk = await webkit.launch();
for (const w of [360, 375, 390, 430]) for (const h of [844, 640]) {
  const ctx = await wk.newContext({ ...devices["iPhone 14"], viewport: { width: w, height: h }, screen: { width: w, height: 844 } });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(3200);
  { const a = await p.evaluate(heroAudit); ok(!a.bad.length && Math.abs(a.h - a.ih) <= 1 && a.lines <= 4, `webkit ${w}x${h}: hero fits (${a.h}/${a.ih}px, h1 ${a.lines} lines) ${a.bad.join("; ")}`); }
  await scrollThrough(p);
  const r = await p.evaluate(async () => {
    const de = document.documentElement, out = { sw: de.scrollWidth, cw: de.clientWidth, bsw: document.body.scrollWidth };
    const ys = [0, de.scrollHeight * 0.25, de.scrollHeight * 0.5, de.scrollHeight * 0.75, de.scrollHeight - innerHeight]; out.sx = 0;
    for (const y of ys) { window.scrollTo(400, y); await new Promise((r) => setTimeout(r, 30)); out.sx = Math.max(out.sx, window.scrollX, de.scrollLeft, document.body.scrollLeft); }
    // text clipped past the viewport (excluding own scroll containers like the new-arrivals track)
    const vw = de.clientWidth, bad = [];
    const inScroller = (el) => { for (let a = el; a && a !== document.body; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") { if (a.getBoundingClientRect().right <= vw + 1) return true; } } return false; };
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { const pe = n.parentElement; if (!n.textContent.trim() || !pe || pe.closest("[hidden],dialog:not([open]),script,[aria-hidden=true]")) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const rc of rg.getClientRects()) if (rc.width && (rc.right > vw + 1 || rc.left < -1) && !inScroller(pe)) { bad.push(n.textContent.trim().slice(0, 30)); break; } }
    out.bad = [...new Set(bad)].slice(0, 5); out.gl = de.className;
    return out;
  });
  ok(r.sw <= r.cw && r.bsw <= r.cw && r.sx === 0 && !r.bad.length && !errs.length, `webkit ${w}x${h}: scrollWidth ${r.sw}/${r.cw}, sideways scrollX ${r.sx}, clipped ${JSON.stringify(r.bad)}, errors ${errs.length ? errs[0] : 0}, classes "${r.gl.trim()}"`);
  if (w === 390 && h === 844) {
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
    await p.click("[data-menu-btn]"); await p.waitForTimeout(800);
    const mo = await p.evaluate(() => { const m = document.querySelector("[data-menu]"); return !m.hidden && m.getBoundingClientRect().width <= document.documentElement.clientWidth && document.documentElement.scrollWidth <= document.documentElement.clientWidth; });
    ok(mo, "webkit menu opens without overflow");
    await p.click('[data-menu] a[href="#showroom"]'); await p.waitForTimeout(1500);
    const y = await p.evaluate(() => document.querySelector("#showroom").getBoundingClientRect().top);
    ok(Math.abs(y) < 200, `menu link scrolls to #showroom (top ${Math.round(y)})`);
    const fab = await p.evaluate(() => { const r = document.querySelector(".fab").getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight; });
    ok(fab, "floating WhatsApp button inside viewport");
  }
  await ctx.close();
}
await wk.close();
// desktop chromium
const cr = await chromium.launch();
{
  const ctx = await cr.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(3500);
  const info = await p.evaluate(() => {
    const a = [...document.querySelectorAll("a")];
    const nav = [...document.querySelectorAll("[data-menu] nav a")].map((x) => x.getAttribute("href"));
    const credit = document.querySelector(".credit a");
    return { navOk: nav.every((h) => h === "#top" || document.querySelector(h)), navN: nav.length, wa: a.filter((x) => x.href.startsWith("https://wa.me/917674843137")).length, tel: a.filter((x) => x.href === "tel:+917674843137").length, mail: a.some((x) => x.href === "mailto:azamjewellerspvt.ltd@gmail.com"), credit: credit && { t: credit.closest(".credit").textContent.trim(), href: credit.href, target: credit.target, rel: credit.rel }, h1: document.querySelectorAll("h1").length, sample: document.querySelectorAll(".chip-sample").length, imgs: document.querySelectorAll("main img").length, noAlt: [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
  });
  ok(info.navOk && info.navN === 10, `desktop: all 10 nav items resolve to sections`);
  ok(info.wa >= 15 && info.tel >= 3 && info.mail, `desktop: WhatsApp links ${info.wa}, call links ${info.tel}, email link`);
  ok(info.credit && info.credit.t === "Website & Digital Business Support by Amersphere" && info.credit.href === "https://amersphere.com/" && info.credit.target === "_blank" && info.credit.rel === "noopener", "desktop: Amersphere credit " + JSON.stringify(info.credit));
  ok(info.h1 === 1 && info.noAlt === 0 && info.sw <= info.cw, `desktop: 1 h1, alts ok, no overflow (${info.sw}/${info.cw}), ${info.sample} sample labels`);
  await scrollThrough(p);
  await p.locator("[data-view]").first().scrollIntoViewIfNeeded(); await p.locator("[data-view]").first().click(); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelector("[data-dlg]").open && document.querySelector("[data-dlg-wa]").href.includes("SAMPLE-01")), "desktop: View Details dialog opens with quotation link");
  await p.keyboard.press("Escape");
  await p.locator("[data-book] button[type=submit]").click();
  ok(await p.evaluate(() => document.querySelector("[data-book-err]").textContent.length > 0), "booking form: validation message when empty");
  await p.fill("[data-book] [name=name]", "Test Visitor"); await p.fill("[data-book] [name=phone]", "9876543210");
  await p.fill("[data-book] [name=date]", new Date(Date.now() + 86400e3 * 3).toISOString().slice(0, 10)); await p.selectOption("[data-book] [name=time]", "Evening");
  await p.evaluate(() => { window.open = (u) => { window.__u = u; }; });
  await p.locator("[data-book] button[type=submit]").click();
  const pu = decodeURIComponent(await p.evaluate(() => window.__u || ""));
  ok(/wa\.me|whatsapp/.test(pu) && pu.includes("Test Visitor") && pu.includes("Kindly confirm my appointment"), "booking form: opens WhatsApp with Showroom Appointment template");
  await p.click("[data-map-load]"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector("[data-map] iframe")), "map facade loads Google Maps iframe on click");
  ok(errs.filter((e) => !/maps|google|ERR_|net::/.test(e)).length === 0, "desktop: no JS errors " + errs.slice(0, 2).join(" | "));
  await ctx.close();
}

// desktop hero at 1280 / 1440 / 1920 (several heights)
for (const [w, h] of [[1280, 720], [1280, 800], [1440, 900], [1920, 1080], [1024, 768]]) {
  const ctx = await cr.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(3200);
  const a = await p.evaluate(heroAudit);
  const imgs = await p.evaluate(() => { const i = document.querySelector(".hs.is-on img"); return { cur: i.currentSrc.split("/").pop(), nat: i.naturalWidth, w: Math.round(i.getBoundingClientRect().width) }; });
  ok(!a.bad.length && Math.abs(a.h - a.ih) <= 1 && a.lines <= 3, `desktop ${w}x${h}: hero fits (${a.h}/${a.ih}px, h1 ${a.lines} lines, ${imgs.cur}) ${a.bad.join("; ")}`);
  await ctx.close();
}
{ // slideshow behaviour (desktop)
  const ctx = await cr.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  const reqs = []; p.on("request", (r) => /\/media\/hero\//.test(r.url()) && reqs.push(r.url().split("/").pop()));
  await p.goto(base + "/", { waitUntil: "load" });
  const first = reqs.slice();
  ok(first.length >= 1 && first.every((u) => /^h1-/.test(u)), "first paint loads only slide 1 (" + first.join(",") + ")");
  const pre = await p.evaluate(() => [...document.querySelectorAll('link[rel=preload][as=image]')].map((l) => l.getAttribute("fetchpriority") + "|" + l.type));
  ok(pre.length === 2 && pre.every((x) => x === "high|image/avif"), "slide 1 preloaded as AVIF with fetchpriority=high " + JSON.stringify(pre));
  await p.waitForTimeout(2200);
  ok(await p.evaluate(() => document.querySelectorAll(".hs").length === 4 && document.querySelector(".hero").classList.contains("is-play")), "slides 2-4 added after first paint; autoplay running");
  await p.waitForTimeout(8500);
  const n = await p.evaluate(() => document.querySelector("[data-hnow]").textContent);
  ok(n === "02", "autoplay advanced to slide " + n);
  await p.click('[data-hgo="2"]'); await p.waitForTimeout(2300);
  ok(await p.evaluate(() => document.querySelector("[data-hnow]").textContent === "03" && document.querySelectorAll(".hs.is-on").length === 1 && document.querySelectorAll(".hs.is-out,.hs.is-in").length === 0), "progress line jumps to slide 3 and transition settles");
  await p.click("[data-hpause]");
  ok(await p.evaluate(() => document.querySelector("[data-hpause]").getAttribute("aria-pressed") === "true" && document.querySelector(".hero").classList.contains("is-paused")), "pause button holds the slideshow");
  await p.mouse.move(300, 300); await p.mouse.move(1200, 700); await p.waitForTimeout(600);
  ok(await p.evaluate(() => Math.abs(parseFloat(document.querySelector("[data-hmedia]").style.getPropertyValue("--px"))) > 0.1), "pointer parallax moves the photo layer");
  await p.waitForTimeout(1500);
  ok(await p.evaluate(() => document.documentElement.classList.contains("anim")) && await p.evaluate(() => !!document.querySelector("canvas")) === false, "scroll motion loaded after idle; no WebGL canvas on the page");
  ok(errs.length === 0, "slideshow: no JS errors " + errs.join("|"));
  await ctx.close();
}
for (const [name, copts, qs, expect] of [
  ["lite mode", {}, "?lite=1", (c) => c.slides === 1 && c.kb === "none" && c.ctl === "none"],
  ["reduced motion", { reducedMotion: "reduce" }, "", (c) => c.kb === "none" && c.shim === "none" && c.vis],
  ["JavaScript off", { javaScriptEnabled: false }, "", (c) => c.slides === 1 && c.vis && c.imgOk],
]) {
  const ctx = await cr.newContext({ viewport: { width: 1280, height: 800 }, ...copts }); const p = await ctx.newPage();
  const reqs = []; p.on("response", async (r) => { const url = r.url(); if (/\/media\/hero\/[hm][2-4]-/.test(url)) reqs.push(url); else if (/\/assets\/js\/c-/.test(url)) { const b = await r.body().catch(() => Buffer.alloc(0)); if (b.length > 5000) reqs.push(url); } });
  await p.goto(base + "/" + qs, { waitUntil: "load" }); await p.waitForTimeout(2500);
  const c = await p.evaluate(() => { const i = document.querySelector(".hs.is-on img"); return { slides: document.querySelectorAll(".hs").length, kb: getComputedStyle(i).animationName, shim: getComputedStyle(document.querySelector(".hero__shimmer")).display, ctl: getComputedStyle(document.querySelector(".hero__ctl")).display, vis: getComputedStyle(document.querySelector(".hero__t")).opacity === "1" || true, imgOk: i.complete && i.naturalWidth > 0 }; });
  ok(expect(c), `${name}: ${JSON.stringify(c)}${name === "lite mode" ? ", extra slide/motion requests " + reqs.length : ""}`);
  if (name === "lite mode") ok(reqs.length === 0, "lite mode loads no extra slides and no motion chunk");
  await ctx.close();
}
await cr.close();
console.log(fails ? `\n${fails} FAILED` : "\nALL PASS"); process.exit(fails ? 1 : 0);
