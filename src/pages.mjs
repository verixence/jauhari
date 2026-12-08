import fs from "node:fs";
import { SITE, BIZ, WA, waLink, NAV, BANNER, COLLECTIONS, SIGNATURE, NEW_ARRIVALS, WHY, OFFERS, GOLD_RATES, APPOINTMENT_TYPES, GALLERY_TEASER, HERO_SLIDES } from "./content.mjs";
const MAN = JSON.parse(fs.readFileSync("media/img/manifest.json", "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const TC = `<span class="tc" title="To be confirmed before launch">to confirm</span>`;
export function pic(slug, alt, sizes, { eager = false, cls = "" } = {}) {
  const m = MAN[slug]; if (!m) throw new Error("no image " + slug);
  const set = (ext) => m.widths.map((w) => `/media/img/${slug}-${w}.${ext} ${w}w`).join(", ");
  const w0 = m.widths[0], h0 = Math.round(w0 / m.ar);
  return `<picture class="pic ${cls}"><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="/media/img/${slug}-${w0}.webp" width="${w0}" height="${h0}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}
const SAMPLE = `<span class="chip-sample">Sample image</span>`;
const ico = {
  wa: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z"/></svg>`,
  call: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M5 3h3.5l1.6 4.4-2.2 1.4a11 11 0 0 0 5.3 5.3l1.4-2.2L19 13.5V17a2 2 0 0 1-2 2A14 14 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M4 12h15m-5-5 5 5-5 5"/></svg>`,
};
// Original facet motif (drawn for JAUHARI).
const facet = (cls = "facet") => `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".6"><path d="M100 4 196 100 100 196 4 100Z"/><path d="M100 4 140 100 100 196 60 100Z"/><path d="M4 100h192M52 52l96 96M148 52l-96 96"/><circle cx="100" cy="100" r="40"/></g></svg>`;
const mark = `<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 15 14 7h12l6 8-12 18Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 15h24M14 7l6 26 6-26M17 15l3-8 3 8" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/></svg>`;
const head = ({ title, desc, path = "/", noindex, preload = "" }) => `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : ""}
<link rel="canonical" href="${SITE}${path}">
<meta name="theme-color" content="#0b0a0d">
<meta property="og:type" content="website"><meta property="og:site_name" content="JAUHARI Jewellery"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/og-image.jpg"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${preload}<link rel="preload" href="/assets/fonts/italiana-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/urbanist-wght.woff2" as="font" type="font/woff2" crossorigin>
<script>(function(){var d=document.documentElement,n=navigator,c=n.connection||{},q=location.search,l=/[?&]lite=1/.test(q)||!!c.saveData||/(^|-)2g$/.test(c.effectiveType||"")||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2);if(/[?&]lite=0/.test(q))l=false;var r=matchMedia("(prefers-reduced-motion: reduce)").matches;d.className+=" js"+(l?" lite":"")+(r?" rm":"")+(!l&&!r?" mo":"")})()</script>
<link rel="stylesheet" href="/assets/css/site.css?v=__V__">
<script type="module" src="/assets/js/site.js?v=__V__"></script>`;
const ld = () => JSON.stringify({
  "@context": "https://schema.org", "@type": "JewelryStore", name: "JAUHARI Jewellery", alternateName: "Jauhari", slogan: BIZ.tagline,
  legalName: BIZ.company, url: SITE + "/", image: SITE + "/og-image.jpg", logo: SITE + "/apple-touch-icon.png", telephone: BIZ.tel, email: BIZ.email, foundingDate: "2015",
  founder: { "@type": "Person", name: "Mirza Akbar Baig" },
  address: { "@type": "PostalAddress", streetAddress: "7 Tombs Road, Tolichowki", addressLocality: "Hyderabad", addressRegion: "Telangana", postalCode: "500008", addressCountry: "IN" },
  areaServed: "Hyderabad", priceRange: "Price on request",
  makesOffer: COLLECTIONS.map((c) => ({ "@type": "Offer", itemOffered: { "@type": "Product", name: c.name } })),
}).replace(/</g, "\\u003c");

function header() {
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr" data-hdr><div class="hdr__in">
<a class="logo" href="#top">${mark}<span class="logo__t"><b>JAUHARI</b><i>Crafted Just For You</i></span></a>
<nav class="hdr__nav" aria-label="Primary">${NAV.filter((n) => ["Collections", "Bridal Jewellery", "New Arrivals", "Visit Our Showroom"].includes(n.label)).map((n) => `<a href="${n.href}" data-page="${n.page}">${n.label.replace("Visit Our ", "")}</a>`).join("")}</nav>
<div class="hdr__act"><a class="icbtn" href="tel:${BIZ.tel}" aria-label="Call ${BIZ.mobile}" data-track="call">${ico.call}</a>
<a class="btn btn--sm btn--rose hdr__wa" href="${waLink(WA.general)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Enquire</span></a>
<button class="menubtn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span></span><span></span><em>Menu</em></button></div>
</div></header>
<div class="menu" id="menu" hidden data-menu><div class="menu__in">${facet("menu__facet")}
<nav aria-label="Main menu"><ol>${NAV.map((n, i) => `<li><a href="${n.href}" data-page="${n.page}"><small>${String(i + 1).padStart(2, "0")}</small>${n.label}</a></li>`).join("")}</ol></nav>
<div class="menu__side"><p class="eyebrow">Talk to us</p><a href="tel:${BIZ.tel}">${BIZ.mobile}</a><a href="mailto:${BIZ.email}">${BIZ.email}</a><a class="btn btn--rose" href="${waLink(WA.general)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>WhatsApp us</span></a><p class="menu__note">Dedicated pages for each section open with the full site.</p></div>
</div></div>`;
}
const HM = [450, 750, 900], HD = [1280, 1920, 2400];
const hset = (k, ws, ext) => ws.map((w) => `/media/hero/${k}-${w}.${ext} ${w}w`).join(", ");
function heroPreload() {
  return `<link rel="preload" as="image" type="image/avif" media="(max-width:767px)" imagesrcset="${hset("m1", HM, "avif")}" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" type="image/avif" media="(min-width:768px)" imagesrcset="${hset("h1", HD, "avif")}" imagesizes="100vw" fetchpriority="high">
`;
}
const heroSlide = (s, first) => `<div class="hs${first ? " is-on" : ""}" data-hs style="${s.css}"><picture class="hs__pic"><source media="(max-width:767px)" type="image/avif" srcset="${hset("m" + s.n, HM, "avif")}" sizes="100vw"><source media="(max-width:767px)" type="image/webp" srcset="${hset("m" + s.n, HM, "webp")}" sizes="100vw"><source type="image/avif" srcset="${hset("h" + s.n, HD, "avif")}" sizes="100vw"><source type="image/webp" srcset="${hset("h" + s.n, HD, "webp")}" sizes="100vw"><img src="/media/hero/h${s.n}-1920.webp" width="1920" height="1280" alt=""${first ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"'}></picture></div>`;
const ico2 = { pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg>`, play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/></svg>` };
function hero() {
  const N = HERO_SLIDES.length, pad = (n) => String(n).padStart(2, "0");
  return `<section class="hero" id="top" aria-roledescription="carousel" aria-label="Featured jewellery" data-hero>
<div class="hero__mw" aria-hidden="true" data-hmw><div class="hero__media" data-hmedia>${heroSlide(HERO_SLIDES[0], true)}<template data-hs-tpl>${HERO_SLIDES.slice(1).map((s) => heroSlide(s)).join("")}</template></div></div>
<div class="hero__shade" aria-hidden="true"></div>
<div class="hero__deco" aria-hidden="true" data-hdeco>${facet("hero__facet")}</div>
<div class="hero__shimmer" aria-hidden="true"></div>
<div class="hero__in"><div class="hero__copy" data-hcopy>
<p class="eyebrow hero__eye" style="--i:0">${esc(BANNER.eyebrow)}</p>
<h1 id="hero-t" class="hero__t"><span class="ln" style="--i:1"><span>Timeless Elegance.</span></span> <span class="ln" style="--i:2"><span><em>Crafted Just For You.</em></span></span></h1>
<p class="hero__sub" style="--i:3">${esc(BANNER.sub)}</p>
<div class="hero__cta" style="--i:4"><a class="btn btn--rose" href="#collections">Explore Collections ${ico.arrow}</a><a class="btn btn--line" href="${waLink(WA.general)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Enquire on WhatsApp</span></a><a class="btn btn--ghost" href="#showroom"><span>Book a Showroom Visit</span>${ico.arrow}</a></div>
</div></div>
<div class="hero__rail" style="--i:5"><div class="hero__ctl">
<button class="hero__pause" type="button" data-hpause aria-pressed="false" aria-label="Pause slideshow"><span class="i-pause">${ico2.pause}</span><span class="i-play">${ico2.play}</span></button>
<p class="hero__count" aria-hidden="true"><b data-hnow>01</b><span>/ ${pad(N)}</span></p>
<div class="hp" role="group" aria-label="Choose slide" data-hp>${HERO_SLIDES.map((s, i) => `<button class="hp__b${i ? "" : " is-on"}" type="button" data-hgo="${i}" data-label="${esc(s.label)}" aria-label="Show slide ${i + 1} of ${N}: ${esc(s.label)}" aria-current="${i ? "false" : "true"}"><i></i></button>`).join("")}</div>
<p class="hero__cap" data-hcap aria-hidden="true">${esc(HERO_SLIDES[0].label)}</p></div>
<a class="hero__cue" href="#collections" aria-label="Scroll to collections"><span>Scroll</span><i></i></a>
<div class="hero__meta"><p class="since"><svg class="since__m" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 15 14 7h12l6 8-12 18Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Since <b>2015</b></span></p><span class="hero__sample">Sample image</span></div>
</div></section>`;
}
function marquee() {
  const items = ["Gold", "Diamond", "Platinum", "Precious Stones", "Bridal", "Hyderabadi Heritage", "Contemporary", "Gifting"];
  return `<div class="mq" aria-hidden="true"><div class="mq__t">${[...items, ...items].map((t) => `<span>${t}</span><i>${mark}</i>`).join("")}</div></div>`;
}
function collections() {
  return `<section class="car" id="collections" aria-labelledby="col-t" data-car><div class="car__sticky">
<div class="wrap car__head"><p class="eyebrow">Explore our collections</p><h2 id="col-t" class="h2" data-split>Jewellery for every story you carry</h2></div>
<div class="car__stage" data-car-stage><ul class="car__ring" role="list" data-car-ring>${COLLECTIONS.map((c, i) => `<li class="cc" style="--i:${i}" data-cc><a href="${waLink(WA.general + "\n\nInterested in: " + c.name)}" target="_blank" rel="noopener" data-page="/collections/${c.k}" data-track="whatsapp"><div class="cc__img">${pic(c.img, c.name + " — sample image", "(min-width: 900px) 300px, 62vw")}${SAMPLE}</div><div class="cc__b"><span class="cc__n">${String(i + 1).padStart(2, "0")}</span><h3>${c.name}</h3><p>${c.line}</p><span class="cc__go">Enquire<span class="sr"> about ${c.name} on WhatsApp</span> ${ico.arrow}</span></div></a></li>`).join("")}</ul></div>
<div class="wrap car__foot"><p class="fine">Sample images are illustrative designs only and do not represent actual available stock. Categories will be activated based on showroom inventory.</p><div class="car__prog" aria-hidden="true"><i data-car-prog></i></div></div>
</div></section>`;
}
function heritage() {
  return `<section class="rev" id="heritage" aria-labelledby="her-t" data-rev><div class="rev__sticky">
<div class="rev__media" data-rev-media>${pic("reveal", "Gold bangles — sample image", "100vw", { cls: "rev__pic" })}<span class="chip-sample">Sample image</span><div class="rev__shade"></div></div>
<div class="rev__years" aria-hidden="true"><span data-rev-y1>2015</span><span data-rev-y2>2022</span></div>
<div class="wrap rev__copy" data-rev-copy><p class="eyebrow">Our heritage</p><h2 id="her-t" class="h2">A Journey of Trust, Beauty &amp; Elegance</h2>
<p>Jauhari began its journey in 2015 as Nazakat Jewellers, founded by ${BIZ.founder}. Under the leadership of ${BIZ.management.replace(" and team", " and his team")}, the brand expanded and evolved into Jauhari in 2022.</p>
<p>Today, Jauhari brings together traditional elegance and contemporary jewellery designs, offering collections in gold, diamonds, platinum and precious stones.</p>
<blockquote><p>Our philosophy is to celebrate every special occasion with jewellery that reflects your personality and aspirations.</p></blockquote></div>
</div></section>`;
}
function signature() {
  return `<section class="sec sec--pearl sig" id="signature" aria-labelledby="sig-t"><div class="wrap">
<div class="sec__head"><p class="eyebrow">Signature collections</p><h2 id="sig-t" class="h2" data-split>Six worlds of JAUHARI</h2><p class="lead" data-fade>Proposed collection names, to be finalised with Jauhari management.</p></div>
<div class="dc__grid">${SIGNATURE.map((s, i) => `<article class="dc" ${s.id ? `id="${s.id}"` : ""} data-dc aria-labelledby="sg-${s.k}"><div class="dc__card" data-tilt>
<div class="dc__img">${pic("sig-" + s.k, s.name + " — sample image", "(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 90vw")}</div>${SAMPLE}
<div class="dc__frame" aria-hidden="true"></div>
<div class="dc__copy"><span class="dc__n">${["I", "II", "III", "IV", "V", "VI"][i]}</span><h3 id="sg-${s.k}">${s.name}</h3><p>${s.line}</p>
<div class="dc__cta"><a class="btn btn--sm btn--rose" href="${waLink(s.wa === "bridal" ? WA.bridal : WA.general + "\n\nInterested in: " + s.name)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>${s.wa === "bridal" ? "Bridal enquiry" : "Enquire"}</span></a><a class="btn btn--sm btn--ghost" href="#showroom">Book a visit</a></div></div>
</div></article>`).join("")}</div></div></section>`;
}
function arrivals() {
  return `<section class="sec sec--onyx" id="new-arrivals" aria-labelledby="na-t"><div class="wrap">
<div class="sec__head sec__head--row"><div><p class="eyebrow">New arrivals</p><h2 id="na-t" class="h2" data-split>Recently unveiled</h2></div><div class="na__ctl"><button class="icbtn" type="button" data-na="-1" aria-label="Previous designs">${ico.arrow}</button><button class="icbtn" type="button" data-na="1" aria-label="Next designs">${ico.arrow}</button></div></div>
<div class="na__vp"><ul class="na" role="list" data-na-track>${NEW_ARRIVALS.map((p) => `<li class="nac" data-nac><div class="nac__img">${pic(p.img, p.name + " — sample design image", "(min-width: 1100px) 24vw, (min-width: 700px) 40vw, 76vw")}${SAMPLE}</div>
<div class="nac__b"><p class="nac__meta"><span>${p.cat}</span><span>Ref. ${p.id}</span></p><h3>${p.name}</h3>
<div class="nac__act"><button class="btn btn--sm btn--line" type="button" data-view="${p.id}">View Details</button><a class="btn btn--sm btn--rose" href="${waLink(WA.product(p.name, p.id, SITE + "/#new-arrivals"))}" target="_blank" rel="noopener" data-track="quotation" data-page="/quote?design=${p.id}">Request Quotation</a><a class="icbtn icbtn--wa" href="${waLink(WA.product(p.name, p.id, SITE + "/#new-arrivals"))}" target="_blank" rel="noopener" aria-label="WhatsApp enquiry for ${esc(p.name)}" data-track="whatsapp">${ico.wa}</a></div></div></li>`).join("")}</ul></div>
<p class="fine">Sample designs shown for layout only. Weight, purity and pricing are shared only when confirmed by the showroom.</p>
</div>
<dialog class="dlg" data-dlg aria-labelledby="dlg-t"><div class="dlg__in"><button class="dlg__x" type="button" data-dlg-close aria-label="Close">×</button><div class="dlg__img" data-dlg-img></div><div class="dlg__b"><p class="nac__meta" data-dlg-meta></p><h3 id="dlg-t" data-dlg-t></h3><dl class="spec"><div><dt>Metal &amp; purity</dt><dd>Shared on confirmation</dd></div><div><dt>Weight</dt><dd>Shared on confirmation</dd></div><div><dt>Price</dt><dd>Price on request</dd></div></dl><p class="fine">Illustrative sample design — not actual available stock.</p><div class="nac__act"><a class="btn btn--rose" href="#new-arrivals" data-dlg-wa target="_blank" rel="noopener" data-track="quotation">${ico.wa}<span>Request Quotation</span></a><a class="btn btn--line-dk" href="#showroom" data-dlg-close>Book a Visit</a></div></div></div></dialog>
<script type="application/json" id="na-data">${JSON.stringify(NEW_ARRIVALS.map((p) => ({ ...p, wa: waLink(WA.product(p.name, p.id, SITE + "/#new-arrivals")), src: `/media/img/${p.img}-${MAN[p.img].widths.at(-1)}.webp` })))}</script>
</section>`;
}
function why() {
  return `<section class="sec sec--plum why" aria-labelledby="why-t"><div class="wrap why__grid"><div class="why__head"><p class="eyebrow">Why choose JAUHARI?</p><h2 id="why-t" class="h2" data-split>Trust, crafted over the years</h2>${facet("why__facet")}</div>
<ol class="why__l">${WHY.map(([t, f], i) => `<li data-card><span class="why__n">${String(i + 1).padStart(2, "0")}</span><p>${t}${f ? " " + TC : ""}</p></li>`).join("")}</ol></div></section>`;
}
function offers() {
  const r = GOLD_RATES;
  return `<section class="sec sec--pearl" id="offers" aria-labelledby="of-t"><div class="wrap off">
<div class="off__main"><p class="eyebrow">Latest offers</p><h2 id="of-t" class="h2" data-split>Seasonal celebrations</h2>
${OFFERS.length ? "" : `<div class="empty" data-fade><p class="empty__t">New offers will be announced here.</p><p>Wedding-season, festive and anniversary campaigns are published only after approval by Jauhari management. Ask us about anything current.</p><a class="btn btn--rose" href="${waLink(WA.offer)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Ask about offers</span></a></div>`}</div>
<aside class="rate" aria-labelledby="gr-t" data-fade><div class="rate__h"><h3 id="gr-t">Today’s Gold Rate</h3><span class="chip-sample">Sample layout</span></div>
<table><thead><tr><th scope="col">Purity</th><th scope="col">Rate per gram</th></tr></thead><tbody>${r.rates.map(([k, v]) => `<tr><th scope="row">${k} Gold</th><td>${v == null ? "₹ —" : "₹ " + v}</td></tr>`).join("")}</tbody></table>
<p class="rate__u">Last updated: <span>${r.updated || "— (rates are entered by the showroom team)"}</span></p>
<p class="rate__d">Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components.</p></aside>
</div></section>`;
}
function gallery() {
  return `<section class="sec sec--onyx gal" id="gallery" aria-labelledby="gal-t"><div class="wrap gal__grid"><div class="gal__copy"><p class="eyebrow">The Jauhari Gallery</p><h2 id="gal-t" class="h2" data-split>Where Jewellery Becomes Art</h2><p class="lead" data-fade>A digital exhibition of craftsmanship — bridal, gold, diamond, traditional and designer pieces, with full-screen viewing and one-tap enquiries. Opening with the full website.</p><a class="btn btn--line" href="${waLink(WA.general)}" target="_blank" rel="noopener" data-page="/gallery" data-track="whatsapp">${ico.wa}<span>Enquire about a design</span></a><p class="fine">Sample images.</p></div>
<div class="gal__m" aria-hidden="true">${GALLERY_TEASER.map((s, i) => `<div class="gal__i gal__i--${i}" data-par="${[0.14, -0.1, 0.18, -0.14, 0.08][i]}">${pic(s, "", "(min-width: 900px) 22vw, 45vw")}</div>`).join("")}</div></div></section>`;
}
function experiences() {
  return `<section class="sec sec--pearl2 exp" id="experiences" aria-labelledby="ex-t"><div class="wrap exp__in"><span class="exp__q" aria-hidden="true">“</span><p class="eyebrow">Customer experiences</p><h2 id="ex-t" class="h2" data-split>Stories from our families</h2>
<p class="lead" data-fade>Genuine customer reviews, bridal stories and video testimonials will be shared here — only with each customer’s consent.</p>
<div class="exp__cta" data-fade><a class="btn btn--line-dk" href="${waLink("Hello Jauhari Jewellery, I would like to share feedback about my experience with you.")}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Share your experience</span></a><span class="fine">Google review link ${TC}</span></div></div></section>`;
}
function showroom() {
  return `<section class="sec sec--pearl" id="showroom" aria-labelledby="sh-t"><div class="wrap">
<div class="sec__head"><p class="eyebrow">Visit our showroom</p><h2 id="sh-t" class="h2" data-split>Experience JAUHARI in person</h2></div>
<div class="shw">
<div class="shw__media"><div class="shw__ph">${facet("shw__facet")}<p><b>Showroom photographs</b><span>Coming soon</span></p></div>
<div class="map" data-map><button type="button" class="map__btn" data-map-load><span>${ico.arrow}</span>Load Google Map</button><p class="map__note">Tolichowki, Hyderabad · Map pin ${TC}</p></div></div>
<div class="shw__info">
<dl class="info">
<div><dt>Address ${TC}</dt><dd>${BIZ.address}<br><small>Google listing: ${BIZ.addressAlt}</small></dd></div>
<div><dt>Mobile &amp; WhatsApp ${TC}</dt><dd><a href="tel:${BIZ.tel}" data-track="call">${BIZ.mobile}</a></dd></div>
<div><dt>Landline</dt><dd><a href="tel:${BIZ.landlineTel}" data-track="call">${BIZ.landline}</a></dd></div>
<div><dt>Email</dt><dd><a href="mailto:${BIZ.email}">${BIZ.email}</a></dd></div>
<div><dt>Opening hours ${TC}</dt><dd>To be confirmed</dd></div>
</dl>
<form class="book" data-book novalidate aria-labelledby="bk-t"><h3 id="bk-t">Request an appointment</h3>
<label class="f f--full"><span>Appointment type</span><select name="type" required>${APPOINTMENT_TYPES.map((t) => `<option>${t}</option>`).join("")}</select></label>
<label class="f"><span>Your name</span><input name="name" autocomplete="name" required maxlength="80"></label>
<label class="f"><span>Contact number</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ ]{10,15}" maxlength="15"></label>
<label class="f"><span>Preferred date</span><input name="date" type="date" required></label>
<label class="f"><span>Preferred time</span><select name="time" required><option value="">Select</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label>
<label class="f f--full"><span>Jewellery requirement</span><textarea name="req" rows="2" maxlength="400" placeholder="e.g. bridal set, diamond ring, gifting"></textarea></label>
<p class="book__err" role="alert" data-book-err></p>
<button class="btn btn--rose f--full" type="submit">${ico.wa}<span>Request via WhatsApp</span></button>
<p class="fine f--full">Appointments are confirmed by showroom staff. Online booking with instant confirmation arrives with the full site.</p></form>
</div></div></div></section>`;
}
function footer() {
  return `<footer class="ftr" id="contact"><div class="wrap">
<div class="ftr__top"><a class="logo logo--lg" href="#top">${mark}<span class="logo__t"><b>JAUHARI</b><i>Crafted Just For You</i></span></a><p class="ftr__lead">A luxury jewellery showroom in Tolichowki, Hyderabad — gold, diamond, platinum, precious stone and bridal jewellery.</p></div>
<div class="ftr__grid">
<div><h2 class="ftr__h">Contact us</h2><ul class="ftr__l"><li><a href="tel:${BIZ.tel}" data-track="call">${BIZ.mobile}</a></li><li><a href="tel:${BIZ.landlineTel}" data-track="call">${BIZ.landline}</a></li><li><a href="mailto:${BIZ.email}">${BIZ.email}</a></li><li><a href="${waLink(WA.custom)}" target="_blank" rel="noopener" data-track="whatsapp">Custom jewellery enquiry</a></li></ul></div>
<div><h2 class="ftr__h">Showroom</h2><p>${BIZ.address} ${TC}</p><p>Hours: ${TC}</p></div>
<div><h2 class="ftr__h">Explore</h2><ul class="ftr__l ftr__l--2">${NAV.slice(1).map((n) => `<li><a href="${n.href}" data-page="${n.page}">${n.label}</a></li>`).join("")}</ul></div>
<div><h2 class="ftr__h">Follow</h2><p>Instagram · Facebook · YouTube ${TC}</p><p class="ftr__legal">Privacy policy, terms, exchange &amp; buyback policy and quotation disclaimer will be published with the full site.</p></div>
</div>
<div class="ftr__bot"><span>© <span data-year>2026</span> ${BIZ.company}. All rights reserved.</span><span class="credit">Website &amp; Digital Business Support by <a href="https://amersphere.com" target="_blank" rel="noopener">Amersphere</a></span><span>Images shown are samples — see credits in the repository.</span></div>
</div></footer>
<a class="fab" href="${waLink(WA.general)}" target="_blank" rel="noopener" aria-label="Chat with JAUHARI on WhatsApp" data-track="whatsapp">${ico.wa}</a>`;
}
export function buildPages() {
  const title = "JAUHARI Jewellery Hyderabad | Gold, Diamond & Bridal Jewellery Showroom in Tolichowki";
  const desc = "JAUHARI — Crafted Just For You. Gold, diamond, platinum, precious stone and Hyderabadi bridal jewellery at our showroom near 7 Tombs Road, Tolichowki, Hyderabad. Enquire on WhatsApp or book a showroom visit.";
  const noindex = process.env.INDEX !== "1";
  const index = `${head({ title, desc, noindex, preload: heroPreload() })}
<script type="application/ld+json">${ld()}</script>
</head><body>${header()}<main id="main">${hero()}${marquee()}${collections()}${heritage()}${signature()}${arrivals()}${why()}${offers()}${gallery()}${experiences()}${showroom()}</main>${footer()}</body></html>`;
  const nf = `${head({ title: "Page not found | JAUHARI Jewellery", desc, path: "/404", noindex: true })}</head><body class="nf">${header()}<main id="main" class="sec sec--onyx nf__m"><div class="wrap"><p class="eyebrow">404</p><h1 class="h2">This page is still being crafted</h1><p class="lead">The full JAUHARI website is on its way.</p><a class="btn btn--rose" href="/">Back to home</a></div></main>${footer()}</body></html>`;
  return [["index.html", index], ["404.html", nf]];
}
