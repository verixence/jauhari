// Rendering core: shared helpers, <head>, header, footer, page hero. `C` (site content) is set per request by render().
import MAN from "../../media/img/manifest.json" with { type: "json" };
import { SITE, FACTS, WA, NAV, waLink } from "./seed.mjs";
export const X = { C: null, path: "/", admin: null, nonce: "" };
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const C = () => X.C;
export const S = () => X.C.settings;
export const wa = (text) => waLink(S().whatsapp, text);
export const tel = (s) => "+" + String(s).replace(/\D/g, "").replace(/^0/, "91").replace(/^(?!91)/, "91");
export const TC = `<span class="tc" title="To be confirmed before launch">to confirm</span>`;
export const tc = (k) => (S().confirmed?.[k] ? "" : " " + TC);
export const SAMPLE = `<span class="chip-sample">Sample image</span>`;
export const ico = {
  wa: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>`,
  call: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M5 3h3.5l1.6 4.4-2.2 1.4a11 11 0 0 0 5.3 5.3l1.4-2.2L19 13.5V17a2 2 0 0 1-2 2A14 14 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M4 12h15m-5-5 5 5-5 5"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z"/></svg>`,
  share: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M8.6 10.6 15.4 7M8.6 13.4l6.8 3.6M18 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0 13a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"/></svg>`,
  zoom: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20M10.5 8v5M8 10.5h5"/></svg>`,
};
export const facet = (cls = "facet") => `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".6"><path d="M100 4 196 100 100 196 4 100Z"/><path d="M100 4 140 100 100 196 60 100Z"/><path d="M4 100h192M52 52l96 96M148 52l-96 96"/><circle cx="100" cy="100" r="40"/><circle cx="100" cy="100" r="70"/></g></svg>`;
export const mark = `<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 15 14 7h12l6 8-12 18Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 15h24M14 7l6 26 6-26M17 15l3-8 3 8" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/></svg>`;
// ---- images: "slug" (static sample set), "u:file" (uploaded via admin), "hero:n" (hero slide set) ----
export const isUp = (img) => String(img || "").startsWith("u:");
export const isSample = (img) => !isUp(img);
export function imgUrl(img, w = 1200) {
  if (!img) return SITE + "/og-image.jpg";
  if (isUp(img)) return `/u/${img.slice(2)}`;
  if (String(img).startsWith("hero:")) return `/media/hero/h${img.slice(5)}-1280.webp`;
  const m = MAN[img]; if (!m) return "/og-image.jpg";
  const ww = m.widths.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  return `/media/img/${img}-${ww}.webp`;
}
export function pic(img, alt, sizes, { eager = false, cls = "", high = false } = {}) {
  const la = eager ? (high ? ' fetchpriority="high"' : "") : ' loading="lazy"';
  if (isUp(img)) return `<picture class="pic ${cls}"><img src="/u/${esc(img.slice(2))}" alt="${esc(alt)}"${la} decoding="async"></picture>`;
  if (String(img).startsWith("hero:")) { const n = img.slice(5); return `<picture class="pic ${cls}"><source type="image/avif" srcset="/media/hero/h${n}-1280.avif 1280w, /media/hero/h${n}-1920.avif 1920w" sizes="${sizes}"><img src="/media/hero/h${n}-1280.webp" width="1280" height="853" alt="${esc(alt)}"${la} decoding="async"></picture>`; }
  const m = MAN[img] || MAN["col-gold"]; const slug = MAN[img] ? img : "col-gold";
  const set = (ext) => m.widths.map((w) => `/media/img/${slug}-${w}.${ext} ${w}w`).join(", ");
  const w0 = m.widths[0], h0 = Math.round(w0 / m.ar);
  return `<picture class="pic ${cls}"><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="/media/img/${slug}-${w0}.webp" width="${w0}" height="${h0}" alt="${esc(alt)}"${la} decoding="async"></picture>`;
}
export function preloadFor(img, sizes) {
  if (!img || isUp(img)) return img ? `<link rel="preload" as="image" href="/u/${esc(img.slice(2))}" fetchpriority="high">` : "";
  const m = MAN[img]; if (!m) return "";
  return `<link rel="preload" as="image" type="image/avif" imagesrcset="${m.widths.map((w) => `/media/img/${img}-${w}.avif ${w}w`).join(", ")}" imagesizes="${sizes}" fetchpriority="high">`;
}
// ---- data helpers ----
export const cats = () => C().collections.filter((c) => c.active !== false);
export const catBy = (k) => C().collections.find((c) => c.key === k || c.slug === k);
export const catName = (k) => catBy(k)?.name || k || "";
export const prods = () => C().products.filter((p) => p.published !== false).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
export const prodUrl = (p) => `/designs/${encodeURIComponent(p.id)}`;
export const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const activeOffers = () => C().offers.filter((o) => o.active && (!o.start || o.start <= today()) && (!o.end || o.end >= today()));
export const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
export const storeLD = () => ({
  "@context": "https://schema.org", "@type": "JewelryStore", "@id": SITE + "/#store", name: "JAUHARI Jewellery", alternateName: "Jauhari", slogan: FACTS.tagline,
  legalName: FACTS.company, url: SITE + "/", image: SITE + "/og-image.jpg", logo: SITE + "/apple-touch-icon.png", telephone: tel(S().mobile), email: S().email, foundingDate: String(FACTS.est),
  founder: { "@type": "Person", name: FACTS.founder.replace(/^Mr\. /, "") },
  address: { "@type": "PostalAddress", streetAddress: "7 Tombs Road, Tolichowki", addressLocality: "Hyderabad", addressRegion: "Telangana", postalCode: "500008", addressCountry: "IN" },
  areaServed: "Hyderabad", priceRange: "Price on request",
  sameAs: [S().instagram, S().facebook, S().youtube].filter(Boolean),
});
export const crumbLD = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })) });
export const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map(([n, u], i) => `<li>${i < items.length - 1 ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join("")}</ol></nav>`;
// ---- head / header / footer ----
export function head({ title, desc, path = "/", preload = "", og = "", noindex = false }) {
  const idx = process.env.INDEX === "1" && !noindex;
  const ogImg = og ? (og.startsWith("http") ? og : SITE + og) : SITE + "/og-image.jpg";
  return `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${idx ? "" : '<meta name="robots" content="noindex, nofollow">'}
<link rel="canonical" href="${SITE}${path}">
<meta name="theme-color" content="#0b0a0d">
<meta property="og:type" content="website"><meta property="og:site_name" content="JAUHARI Jewellery"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${esc(ogImg)}"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="IN-TG"><meta name="geo.placename" content="Tolichowki, Hyderabad">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${preload}<link rel="preload" href="/assets/fonts/italiana-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/urbanist-wght.woff2" as="font" type="font/woff2" crossorigin>
<script>(function(){var d=document.documentElement,n=navigator,c=n.connection||{},q=location.search,l=/[?&]lite=1/.test(q)||!!c.saveData||/(^|-)2g$/.test(c.effectiveType||"")||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2);if(/[?&]lite=0/.test(q))l=false;var r=matchMedia("(prefers-reduced-motion: reduce)").matches;d.className+=" js"+(l?" lite":"")+(r?" rm":"")+(!l&&!r?" mo":"")})()</script>
<link rel="stylesheet" href="/assets/css/site.css?v=__V__">
<script type="module" src="/assets/js/site.js?v=__V__"></script>`;
}
const navActive = (href) => (href === "/" ? X.path === "/" : X.path === href || X.path.startsWith(href + "/"));
export function header() {
  const bar = C().hero.bar;
  return `<a class="skip" href="#main">Skip to content</a>
${bar?.active && bar.text ? `<div class="pbar">${bar.link ? `<a href="${esc(bar.link)}">${esc(bar.text)} ${ico.arrow}</a>` : `<span>${esc(bar.text)}</span>`}</div>` : ""}
<header class="hdr" data-hdr><div class="hdr__in">
<a class="logo" href="/" aria-label="JAUHARI Jewellery — home">${mark}<span class="logo__t"><b>JAUHARI</b><i>Crafted Just For You</i></span></a>
<nav class="hdr__nav" aria-label="Primary">${NAV.filter((n) => ["Collections", "Bridal Jewellery", "New Arrivals", "Visit Our Showroom"].includes(n.label)).map((n) => `<a href="${n.href}"${navActive(n.href) ? ' aria-current="page"' : ""}>${n.label.replace("Visit Our ", "")}</a>`).join("")}</nav>
<div class="hdr__act"><a class="icbtn" href="tel:${tel(S().mobile)}" aria-label="Call ${esc(S().mobile)}" data-track="call">${ico.call}</a>
<a class="btn btn--sm btn--rose hdr__wa" href="${wa(WA.general)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Enquire</span></a>
<button class="menubtn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span></span><span></span><em>Menu</em></button></div>
</div></header>
<div class="menu" id="menu" hidden data-menu><div class="menu__in">${facet("menu__facet")}
<nav aria-label="Main menu"><ol>${NAV.map((n, i) => `<li><a href="${n.href}"${navActive(n.href) ? ' aria-current="page"' : ""}><small>${String(i + 1).padStart(2, "0")}</small>${n.label}</a></li>`).join("")}</ol></nav>
<div class="menu__side"><p class="eyebrow">Talk to us</p><a href="tel:${tel(S().mobile)}">${esc(S().mobile)}</a><a href="mailto:${esc(S().email)}">${esc(S().email)}</a><a href="/request-quotation">Request a quotation</a><a href="/gold-rates">Today’s gold rate</a><a href="/wishlist">Saved designs <span class="wcount" data-wcount></span></a><a class="btn btn--rose" href="${wa(WA.general)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Chat on WhatsApp</span></a></div>
</div></div>`;
}
export function footer() {
  const s = S(), soc = [["Instagram", s.instagram], ["Facebook", s.facebook], ["YouTube", s.youtube]];
  return `<footer class="ftr" id="contact"><div class="wrap">
<div class="ftr__top"><a class="logo logo--lg" href="/">${mark}<span class="logo__t"><b>JAUHARI</b><i>Crafted Just For You</i></span></a><p class="ftr__lead">A luxury jewellery showroom in Tolichowki, Hyderabad — gold, diamond, platinum, precious stone and bridal jewellery.</p></div>
<div class="ftr__grid">
<div><h2 class="ftr__h">Contact us</h2><ul class="ftr__l"><li><a href="tel:${tel(s.mobile)}" data-track="call">${esc(s.mobile)}</a></li><li><a href="tel:${tel(s.landline)}" data-track="call">${esc(s.landline)}</a></li><li><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li><li><a href="${wa(WA.custom)}" target="_blank" rel="noopener" data-track="whatsapp">Custom jewellery enquiry</a></li></ul></div>
<div><h2 class="ftr__h">Showroom</h2><p>${esc(s.address)}${tc("address")}</p><p>Hours: ${s.hours ? esc(s.hours) : "to be announced"}${tc("hours")}</p><p><a href="/visit-our-showroom#book">Book a showroom visit</a></p></div>
<div><h2 class="ftr__h">Explore</h2><ul class="ftr__l ftr__l--2">${NAV.slice(1).map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}<li><a href="/gold-rates">Gold Rates</a></li><li><a href="/request-quotation">Request a Quotation</a></li></ul></div>
<div><h2 class="ftr__h">Follow</h2><p>${soc.map(([n, u]) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>` : n)).join(" · ")}${tc("socials")}</p><ul class="ftr__l ftr__legal"><li><a href="/privacy-policy">Privacy policy</a></li><li><a href="/terms-and-conditions">Terms &amp; conditions</a></li><li><a href="/exchange-buyback-policy">Exchange &amp; buyback policy</a></li><li><a href="/quotation-disclaimer">Quotation disclaimer</a></li></ul></div>
</div>
<div class="ftr__bot"><span>© <span data-year>2026</span> ${FACTS.company}. All rights reserved.</span><span class="credit">Website &amp; Digital Business Support by <a href="https://amersphere.com" target="_blank" rel="noopener">Amersphere</a></span><span>Images shown are illustrative samples.</span></div>
</div></footer>
<a class="fab" href="${wa(WA.general)}" target="_blank" rel="noopener" aria-label="Chat with JAUHARI on WhatsApp" data-track="whatsapp">${ico.wa}</a>
${consent()}`;
}
function consent() {
  const a = S().analytics || {};
  if (!a.ga4 && !a.metaPixel && !a.adsId) return "";
  return `<div class="consent" data-consent hidden role="dialog" aria-label="Cookie consent"><p>We use analytics cookies to understand visits and improve our service. See our <a href="/privacy-policy">privacy policy</a>.</p><div><button class="btn btn--sm btn--rose" type="button" data-consent-yes>Accept</button><button class="btn btn--sm btn--line" type="button" data-consent-no>Decline</button></div></div>
<script type="application/json" id="an-cfg">${JSON.stringify({ ga4: a.ga4, px: a.metaPixel, ads: a.adsId, adsLabel: a.adsLabel }).replace(/</g, "\\u003c")}</script>`;
}
export function layout({ title, desc, path, body, page = "", preload = "", lds = [], og = "", noindex = false, bodyCls = "" }) {
  return `${head({ title, desc, path, preload, og, noindex })}
${lds.map(ld).join("\n")}
${S().analytics?.gsc ? `<meta name="google-site-verification" content="${esc(S().analytics.gsc)}">` : ""}
</head><body data-page="${page}"${bodyCls ? ` class="${bodyCls}"` : ""}>${header()}<main id="main">${body}</main>${footer()}</body></html>`;
}
// Cinematic page hero (same language as the home hero: full-bleed photo, refined overlay, staggered reveal).
export function pageHero({ eyebrow, title, sub = "", img, ctas = "", crumb = null, alt = "", sample = true }) {
  const sizes = "(min-width: 768px) 64vw, 100vw";
  return `<section class="phero" aria-labelledby="ph-t">
<div class="phero__media" aria-hidden="true">${pic(img, alt, sizes, { eager: true, high: true, cls: "phero__pic" })}</div>
<div class="hero__shade phero__shade" aria-hidden="true"></div><div class="hero__shimmer" aria-hidden="true"></div>
<div class="phero__in wrap">${crumb ? crumbs(crumb) : ""}
<p class="eyebrow hero__eye" style="--i:0">${esc(eyebrow)}</p>
<h1 id="ph-t" class="phero__t"><span class="ln" style="--i:1"><span>${title}</span></span></h1>
${sub ? `<p class="hero__sub phero__sub" style="--i:2">${sub}</p>` : ""}${ctas ? `<div class="hero__cta phero__cta" style="--i:3">${ctas}</div>` : ""}
${sample && isSample(img) ? `<span class="hero__sample phero__sample">Sample image</span>` : ""}</div></section>`;
}
export const phPreload = (img) => preloadFor(img, "(min-width: 768px) 64vw, 100vw");
export { SITE, FACTS, WA, NAV, MAN };
