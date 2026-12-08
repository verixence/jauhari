// QA: WebKit iPhone (360/375/390/430 × 844/640) overflow + real sideways-scroll test; Chromium desktop functional checks; fallbacks.
import { webkit, chromium, devices } from "playwright";
const base = process.argv[2] || "http://localhost:4788";
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const scrollThrough = async (p) => { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(60); } await p.waitForTimeout(500); };
const wk = await webkit.launch();
for (const w of [360, 375, 390, 430]) for (const h of [844, 640]) {
  const ctx = await wk.newContext({ ...devices["iPhone 14"], viewport: { width: w, height: h }, screen: { width: w, height: 844 } });
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(1500);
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
const cr = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
{
  const ctx = await cr.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = [];
  p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(3500);
  ok(await p.evaluate(() => document.documentElement.classList.contains("gl-on")), "desktop: WebGL ring rendered (gl-on)");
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
for (const [q, opts, name, expect] of [["?lite=1", {}, "lite mode", (c) => c.lite && !c.gl], ["?nogl=1", {}, "WebGL off", (c) => c.off && !c.gl], ["", { reducedMotion: "reduce" }, "reduced motion", (c) => c.rm && c.vis]]) {
  const ctx = await cr.newContext({ viewport: { width: 1280, height: 800 }, ...opts }); const p = await ctx.newPage();
  const js = []; p.on("request", (r) => r.url().includes("/assets/js/c-") && js.push(r.url()));
  await p.goto(base + "/" + q, { waitUntil: "load" }); await p.waitForTimeout(1500);
  const c = await p.evaluate(() => { const d = document.documentElement.classList, po = document.querySelector(".hero__poster"); return { lite: d.contains("lite"), off: d.contains("gl-off"), rm: d.contains("rm"), gl: d.contains("gl-on"), poster: getComputedStyle(po).opacity, vis: getComputedStyle(document.querySelector(".hero__copy")).opacity === "1" }; });
  ok(expect(c) && (c.gl || c.poster === "1"), `${name}: ${JSON.stringify(c)}${q ? ", 3D chunk requests " + js.filter(u => !u.includes("Z6SM")).length : ""}`);
  await ctx.close();
}
{ // context loss -> poster
  const ctx = await cr.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage();
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => { const gl = document.querySelector("[data-gl]").getContext("webgl2"); gl.getExtension("WEBGL_lose_context").loseContext(); await new Promise((r) => setTimeout(r, 1500)); return { on: document.documentElement.classList.contains("gl-on"), poster: getComputedStyle(document.querySelector(".hero__poster")).opacity }; });
  ok(!r.on && r.poster === "1", "WebGL context loss → poster fallback " + JSON.stringify(r));
  await ctx.close();
}
await cr.close();
console.log(fails ? `\n${fails} FAILED` : "\nALL PASS"); process.exit(fails ? 1 : 0);
