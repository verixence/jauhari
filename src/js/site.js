import { initHero } from "./hero.js";
const D = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LITE = D.classList.contains("lite"), RM = D.classList.contains("rm");
const MOTION = !LITE && !RM;
const S = { lenis: null };
window.__jh = S;
$$("[data-year]").forEach((e) => (e.textContent = new Date().getFullYear()));
const goTo = (hash) => {
  let el = null; try { el = hash === "#top" ? null : $(hash); } catch { return false; } if (hash !== "#top" && !el) return false;
  if (S.lenis) S.lenis.scrollTo(el || 0, { offset: el ? -80 : 0, duration: 1.4 });
  else scrollTo({ top: el ? Math.max(0, el.getBoundingClientRect().top + scrollY - 80) : 0, behavior: RM ? "auto" : "smooth" });
  return true;
};
export const track = (event, params = {}) => { (window.dataLayer = window.dataLayer || []).push({ event, ...params }); try { window.gtag?.("event", event, params); if (event === "generate_lead") window.fbq?.("track", "Lead"); } catch {} };
window.__jhTrack = track;
// ---------- header / menu ----------
const hdr = $("[data-hdr]"), menu = $("[data-menu]"), mbtn = $("[data-menu-btn]");
const onScroll = () => hdr.classList.toggle("is-solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const setMenu = (open) => {
  mbtn.setAttribute("aria-expanded", String(open)); D.classList.toggle("menu-open", open);
  if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); S.lenis?.stop(); $("a", menu)?.focus({ preventScroll: true }); }
  else { menu.classList.remove("is-open"); S.lenis?.start(); setTimeout(() => { if (!menu.classList.contains("is-open")) menu.hidden = true; }, 600); }
};
mbtn.addEventListener("click", () => setMenu(mbtn.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => { if (e.key === "Escape" && D.classList.contains("menu-open")) { setMenu(false); mbtn.focus(); } });
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]"); if (!a) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname !== location.pathname || !u.hash || u.hash.length < 2) return;
  if (D.classList.contains("menu-open")) setMenu(false);
  if (goTo(u.hash)) { e.preventDefault(); history.replaceState(null, "", u.hash === "#top" ? location.pathname + location.search : u.hash); }
});
document.addEventListener("click", (e) => { const t = e.target.closest("[data-track]"); if (t) track(t.dataset.track + "_click", { label: t.textContent.trim().slice(0, 60), page: location.pathname }); });
// ---------- new arrivals rail ----------
const naTrack = $("[data-na-track]");
if (naTrack) $$("[data-na]").forEach((b) => b.addEventListener("click", () => { const c = naTrack.firstElementChild; naTrack.scrollBy({ left: (+b.dataset.na) * (c.getBoundingClientRect().width + 22), behavior: RM ? "auto" : "smooth" }); }));
// ---------- wishlist (this device only) ----------
const WK = "jh_wish";
export const wish = { get: () => { try { return JSON.parse(localStorage.getItem(WK) || "[]"); } catch { return []; } }, set: (a) => { try { localStorage.setItem(WK, JSON.stringify(a)); } catch {} paintWish(); }, has: (id) => wish.get().includes(id), toggle: (id) => { const a = wish.get(); const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.unshift(id); wish.set(a.slice(0, 60)); toast(i >= 0 ? "Removed from saved designs" : "Saved — see Saved designs in the menu"); return i < 0; } };
window.__jhWish = wish;
function paintWish() { const a = wish.get(); $$("[data-wish]").forEach((b) => b.setAttribute("aria-pressed", String(a.includes(b.dataset.wish)))); $$("[data-wcount]").forEach((e) => (e.textContent = a.length ? `(${a.length})` : "")); }
document.addEventListener("click", (e) => { const b = e.target.closest("[data-wish]"); if (b) { e.preventDefault(); wish.toggle(b.dataset.wish); } });
paintWish();
// ---------- toast + share ----------
let tt; export function toast(msg) { let t = $(".toast"); if (!t) { t = document.createElement("p"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); } t.textContent = msg; t.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("is-on"), 2600); }
window.__jhToast = toast;
export async function share(title, url) { if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e?.name === "AbortError") return; } } try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { prompt("Copy this link", url); } }
window.__jhShare = share;
document.addEventListener("click", (e) => { const b = e.target.closest("[data-share]"); if (b) share(b.dataset.title || document.title, b.dataset.url || location.href); });
// ---------- category filter chips ----------
const chips = $("[data-chips]"), pgrid = $("[data-pgrid]");
if (chips && pgrid) {
  const apply = (f) => { $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.f === f))); let n = 0; $$("[data-nac]", pgrid).forEach((li) => { const on = !f || li.dataset.sub === f; li.hidden = !on; n += on; }); const none = $("[data-pgrid-none]"); if (none) none.hidden = n > 0; };
  chips.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; apply(c.dataset.f); const u = new URL(location.href); if (c.dataset.f) u.searchParams.set("sub", c.dataset.f); else u.searchParams.delete("sub"); history.replaceState(null, "", u); });
  apply(new URL(location.href).searchParams.get("sub") || "");
}
// ---------- wishlist page ----------
const wl = $("[data-wl]");
if (wl) {
  const W = JSON.parse($("#wl-data").textContent);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const draw = () => {
    const ids = wish.get(), items = ids.map((id) => { const p = W.p.find((x) => x.id === id); if (p) return { ...p, url: "/designs/" + encodeURIComponent(p.id) }; const g = W.g.find((x) => x.id === id); return g ? { id: g.id, n: "Gallery design " + g.id, c: "Gallery", i: g.i, s: g.s, url: "/gallery?i=" + encodeURIComponent(g.id) } : null; }).filter(Boolean);
    wl.innerHTML = items.map((p) => `<li class="nac"><div class="nac__img"><a href="${p.url}"><picture class="pic"><img src="${p.i}" alt="${esc(p.n)}" loading="lazy"></picture></a>${p.s ? '<span class="chip-sample">Sample image</span>' : ""}<button class="wish" type="button" data-wish="${esc(p.id)}" aria-pressed="true" aria-label="Remove ${esc(p.n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z"/></svg></button></div><div class="nac__b"><p class="nac__meta"><span>${esc(p.c)}</span><span>Ref. ${esc(p.id)}</span></p><h3><a href="${p.url}">${esc(p.n)}</a></h3><div class="nac__act"><a class="btn btn--sm btn--rose" href="/request-quotation?design=${encodeURIComponent(p.id)}">Request Quotation</a></div></div></li>`).join("");
    $("[data-wl-empty]").hidden = items.length > 0; $("[data-wl-act]").hidden = !items.length;
    $("[data-wl-wa]").href = `https://wa.me/${W.wa}?text=${encodeURIComponent("Hello Jauhari Jewellery, I have saved these designs on your website. Kindly share the latest price, weight, purity, making charges and availability.\n\n" + items.map((p) => `• ${p.n} (${p.id}) — ${W.site}${p.url}`).join("\n"))}`;
  };
  draw(); document.addEventListener("click", (e) => { if (e.target.closest("[data-wish]")) setTimeout(draw, 0); });
  $("[data-wl-clear]").addEventListener("click", () => { wish.set([]); draw(); });
}
// ---------- map facade ----------
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-map-load]"); if (!b) return;
  const box = b.closest("[data-map]");
  box.innerHTML = `<iframe title="JAUHARI showroom location on Google Maps" src="https://www.google.com/maps?q=${encodeURIComponent(box.dataset.q || "JAUHARI Jewellery, 7 Tombs Road, Tolichowki, Hyderabad 500008")}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
});
// ---------- consent-gated analytics (only when IDs are configured) ----------
const an = $("#an-cfg");
if (an) {
  const cfg = JSON.parse(an.textContent), box = $("[data-consent]");
  const load = () => {
    if (cfg.ga4 || cfg.ads) { const s = document.createElement("script"); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4 || cfg.ads)}`; document.head.append(s); window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag("js", new Date()); if (cfg.ga4) gtag("config", cfg.ga4); if (cfg.ads) gtag("config", cfg.ads); }
    if (cfg.px) { !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js"); fbq("init", cfg.px); fbq("track", "PageView"); }
  };
  const c = localStorage.getItem("jh_consent");
  if (c === "yes") load(); else if (!c && box) box.hidden = false;
  box?.addEventListener("click", (e) => { const y = e.target.closest("[data-consent-yes]"), n = e.target.closest("[data-consent-no]"); if (!y && !n) return; localStorage.setItem("jh_consent", y ? "yes" : "no"); box.hidden = true; if (y) load(); });
}
// ---------- page modules (loaded only where needed) ----------
if ($("[data-form]")) import("./forms.js").then((m) => m.initForms(track)).catch((e) => console.warn(e));
if ($("[data-lb]")) import("./gallery.js").then((m) => m.initGallery(S)).catch((e) => console.warn(e));
// ---------- hero slideshow ----------
initHero({ lite: LITE, rm: RM });
// ---------- scroll motion (GSAP + Lenis) loads after the page is idle ----------
if (MOTION) {
  const go = () => import("./motion.js").then((m) => m.initMotion(S)).catch((e) => { console.warn(e); D.classList.remove("mo", "anim"); });
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300));
  if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true });
}
