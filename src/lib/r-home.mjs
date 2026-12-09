// Homepage (approved design), now driven by admin content.
import { X, C, S, esc, pic, wa, WA, SITE, SAMPLE, ico, TC, tc, facet, mark, layout, cats, prods, activeOffers, storeLD, FACTS, isUp } from "./r-core.mjs";
import { card, booking, rateTable, offerCard, testiCard, showroomPh, mapBox, infoList, emptyBox } from "./r-parts.mjs";
const HM = [450, 750, 900], HD = [1280, 1920, 2400];
const HCSS = ["--kx0:0%;--ky0:0%;--kx1:-1.5%;--ky1:-1%;--to:60% 55%;--opd:28% 50%", "--kx0:2%;--ky0:0%;--kx1:-2%;--ky1:-1.5%;--to:50% 40%", "--kx0:-1.5%;--ky0:1%;--kx1:1.5%;--ky1:-1%;--to:62% 55%", "--kx0:1.5%;--ky0:-1%;--kx1:-1.5%;--ky1:1%;--to:55% 55%"];
const hset = (k, ws, ext) => ws.map((w) => `/media/hero/${k}-${w}.${ext} ${w}w`).join(", ");
const slideImg = (s) => String(s.img || "hero:1");
function heroPreload(s0) {
  const img = slideImg(s0);
  if (isUp(img)) return `<link rel="preload" as="image" href="/u/${esc(img.slice(2))}" fetchpriority="high">\n`;
  const n = img.startsWith("hero:") ? img.slice(5) : "1";
  return `<link rel="preload" as="image" type="image/avif" media="(max-width:767px)" imagesrcset="${hset("m" + n, HM, "avif")}" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" type="image/avif" media="(min-width:768px)" imagesrcset="${hset("h" + n, HD, "avif")}" imagesizes="100vw" fetchpriority="high">
`;
}
function heroSlide(s, i, first) {
  const img = slideImg(s), css = HCSS[i % 4], la = first ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"';
  if (isUp(img)) return `<div class="hs${first ? " is-on" : ""}" data-hs style="${css}"><picture class="hs__pic"><img src="/u/${esc(img.slice(2))}" alt=""${la}></picture></div>`;
  const n = img.startsWith("hero:") ? img.slice(5) : "1";
  return `<div class="hs${first ? " is-on" : ""}" data-hs style="${css}"><picture class="hs__pic"><source media="(max-width:767px)" type="image/avif" srcset="${hset("m" + n, HM, "avif")}" sizes="100vw"><source media="(max-width:767px)" type="image/webp" srcset="${hset("m" + n, HM, "webp")}" sizes="100vw"><source type="image/avif" srcset="${hset("h" + n, HD, "avif")}" sizes="100vw"><source type="image/webp" srcset="${hset("h" + n, HD, "webp")}" sizes="100vw"><img src="/media/hero/h${n}-1920.webp" width="1920" height="1280" alt=""${la}></picture></div>`;
}
const ico2 = { pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5h3v14H8zM13 5h3v14h-3z"/></svg>`, play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/></svg>` };
function hero() {
  const H = C().hero, SL = H.slides.length ? H.slides : [{ img: "hero:1", label: "Bridal Jewellery" }];
  const N = SL.length, pad = (n) => String(n).padStart(2, "0"), anyUp = SL.some((s) => isUp(slideImg(s)));
  return `<section class="hero" id="top" aria-roledescription="carousel" aria-label="Featured jewellery" data-hero>
<div class="hero__mw" aria-hidden="true" data-hmw><div class="hero__media" data-hmedia>${heroSlide(SL[0], 0, true)}<template data-hs-tpl>${SL.slice(1).map((s, i) => heroSlide(s, i + 1)).join("")}</template></div></div>
<div class="hero__shade" aria-hidden="true"></div>
<div class="hero__deco" aria-hidden="true" data-hdeco>${facet("hero__facet")}</div>
<div class="hero__shimmer" aria-hidden="true"></div>
<div class="hero__in"><div class="hero__copy" data-hcopy>
<p class="eyebrow hero__eye" style="--i:0">${esc(H.eyebrow)}</p>
<h1 id="hero-t" class="hero__t"><span class="ln" style="--i:1"><span>${esc(H.title1)}</span></span> <span class="ln" style="--i:2"><span><em>${esc(H.title2)}</em></span></span></h1>
<p class="hero__sub" style="--i:3">${esc(H.sub)}</p>
<div class="hero__cta" style="--i:4"><a class="btn btn--rose" href="/collections">Explore Collections ${ico.arrow}</a><a class="btn btn--line" href="${wa(WA.general)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Enquire on WhatsApp</span></a><a class="btn btn--ghost" href="/visit-our-showroom#book"><span>Book a Showroom Visit</span>${ico.arrow}</a></div>
</div></div>
<div class="hero__rail" style="--i:5"><div class="hero__ctl">
${N > 1 ? `<button class="hero__pause" type="button" data-hpause aria-pressed="false" aria-label="Pause slideshow"><span class="i-pause">${ico2.pause}</span><span class="i-play">${ico2.play}</span></button>` : ""}
<p class="hero__count" aria-hidden="true"><b data-hnow>01</b><span>/ ${pad(N)}</span></p>
<div class="hp" role="group" aria-label="Choose slide" data-hp>${SL.map((s, i) => `<button class="hp__b${i ? "" : " is-on"}" type="button" data-hgo="${i}" data-label="${esc(s.label)}" aria-label="Show slide ${i + 1} of ${N}: ${esc(s.label)}" aria-current="${i ? "false" : "true"}"><i></i></button>`).join("")}</div>
<p class="hero__cap" data-hcap aria-hidden="true">${esc(SL[0].label)}</p></div>
<a class="hero__cue" href="#collections" aria-label="Scroll to collections"><span>Scroll</span><i></i></a>
<div class="hero__meta"><p class="since"><svg class="since__m" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 15 14 7h12l6 8-12 18Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Since <b>${FACTS.est}</b></span></p>${anyUp ? "" : `<span class="hero__sample">Sample image</span>`}</div>
</div></section>`;
}
function marquee() {
  const items = ["Gold", "Diamond", "Platinum", "Precious Stones", "Bridal", "Hyderabadi Heritage", "Contemporary", "Gifting"];
  return `<div class="mq" aria-hidden="true"><div class="mq__t">${[...items, ...items].map((t) => `<span>${t}</span><i>${mark}</i>`).join("")}</div></div>`;
}
function collections() {
  const list = cats().filter((c) => c.key !== "designer").slice(0, 10);
  return `<section class="car" id="collections" aria-labelledby="col-t" data-car><div class="car__sticky">
<div class="wrap car__head"><p class="eyebrow">Explore our collections</p><h2 id="col-t" class="h2" data-split>Jewellery for every story you carry</h2></div>
<div class="car__stage" data-car-stage><ul class="car__ring" role="list" data-car-ring style="--n:${list.length}">${list.map((c, i) => `<li class="cc" style="--i:${i}" data-cc><a href="/collections/${c.slug}"><div class="cc__img">${pic(c.img, c.name + (isUp(c.img) ? "" : " — sample image"), "(min-width: 900px) 300px, 62vw")}${isUp(c.img) ? "" : SAMPLE}</div><div class="cc__b"><span class="cc__n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p><span class="cc__go">Explore<span class="sr"> ${esc(c.name)}</span> ${ico.arrow}</span></div></a></li>`).join("")}</ul></div>
<div class="wrap car__foot"><p class="fine">Sample images are illustrative designs only and do not represent actual available stock. <a href="/collections">View all collections</a></p><div class="car__prog" aria-hidden="true"><i data-car-prog></i></div></div>
</div></section>`;
}
function heritage() {
  return `<section class="rev" id="heritage" aria-labelledby="her-t" data-rev><div class="rev__sticky">
<div class="rev__media" data-rev-media>${pic("reveal", "Gold bangles — sample image", "100vw", { cls: "rev__pic" })}<span class="chip-sample">Sample image</span><div class="rev__shade"></div></div>
<div class="rev__years" aria-hidden="true"><span data-rev-y1>${FACTS.est}</span><span data-rev-y2>${FACTS.rebrand}</span></div>
<div class="wrap rev__copy" data-rev-copy><p class="eyebrow">Our heritage</p><h2 id="her-t" class="h2">A Journey of Trust, Beauty &amp; Elegance</h2>
<p>Jauhari began its journey in ${FACTS.est} as ${FACTS.formerName}, founded by ${FACTS.founder}. Under the leadership of ${FACTS.management.replace(" and team", " and his team")}, the brand expanded and evolved into Jauhari in ${FACTS.rebrand}.</p>
<p>Today, Jauhari brings together traditional elegance and contemporary jewellery designs, offering collections in gold, diamonds, platinum and precious stones.</p>
<blockquote><p>Our philosophy is to celebrate every special occasion with jewellery that reflects your personality and aspirations.</p></blockquote><a class="btn btn--line" href="/our-story">Read our story ${ico.arrow}</a></div>
</div></section>`;
}
export function signature({ head = true } = {}) {
  return `<section class="sec sec--pearl sig" id="signature" aria-labelledby="sig-t"><div class="wrap">
${head ? `<div class="sec__head"><p class="eyebrow">Signature collections</p><h2 id="sig-t" class="h2" data-split>Six worlds of JAUHARI</h2><p class="lead" data-fade>Proposed collection names, to be finalised with Jauhari management.</p></div>` : `<h2 id="sig-t" class="sr">Signature collections</h2>`}
<div class="dc__grid">${C().signature.map((s, i) => `<article class="dc" id="${esc(s.k)}" data-dc aria-labelledby="sg-${esc(s.k)}"><div class="dc__card" data-tilt>
<div class="dc__img">${pic(s.img, s.name + (isUp(s.img) ? "" : " — sample image"), "(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 90vw")}</div>${isUp(s.img) ? "" : SAMPLE}
<div class="dc__frame" aria-hidden="true"></div>
<div class="dc__copy"><span class="dc__n">${["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][i] || i + 1}</span><h3 id="sg-${esc(s.k)}">${esc(s.name)}</h3><p>${esc(s.line)}</p>
<div class="dc__cta"><a class="btn btn--sm btn--rose" href="${wa(s.bridal ? WA.bridal : WA.general + "\n\nInterested in: " + s.name)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>${s.bridal ? "Bridal enquiry" : "Enquire"}</span></a><a class="btn btn--sm btn--ghost" href="/visit-our-showroom#book">Book a visit</a></div></div>
</div></article>`).join("")}</div></div></section>`;
}
function arrivals() {
  const list = prods().filter((p) => p.newArrival).slice(0, 8);
  if (!list.length) return "";
  return `<section class="sec sec--onyx" id="new-arrivals" aria-labelledby="na-t"><div class="wrap">
<div class="sec__head sec__head--row"><div><p class="eyebrow">New arrivals</p><h2 id="na-t" class="h2" data-split>Recently unveiled</h2></div><div class="na__ctl"><button class="icbtn" type="button" data-na="-1" aria-label="Previous designs">${ico.arrow}</button><button class="icbtn" type="button" data-na="1" aria-label="Next designs">${ico.arrow}</button></div></div>
<div class="na__vp"><ul class="na" role="list" data-na-track>${list.map((p) => card(p)).join("")}</ul></div>
<p class="fine">${list.some((p) => p.sample) ? "Sample designs shown for layout only. " : ""}Weight, purity and pricing are shared only when confirmed by the showroom. <a href="/new-arrivals">See all new arrivals</a></p>
</div></section>`;
}
const WHY = [["Established jewellery business since 2015", ""], ["BIS-hallmarked gold jewellery, as applicable", "confirm"], ["Traditional and contemporary designs", ""], ["Personalised customer assistance", ""], ["Gold, diamond and platinum collections", ""], ["Exchange and buyback options, subject to approved terms", ""], ["Premium showroom experience", ""]];
export function why() {
  return `<section class="sec sec--plum why" aria-labelledby="why-t"><div class="wrap why__grid"><div class="why__head"><p class="eyebrow">Why choose JAUHARI?</p><h2 id="why-t" class="h2" data-split>Trust, crafted over the years</h2>${facet("why__facet")}</div>
<ol class="why__l">${WHY.map(([t, f], i) => `<li data-card><span class="why__n">${String(i + 1).padStart(2, "0")}</span><p>${t}${f ? " " + TC : ""}</p></li>`).join("")}</ol></div></section>`;
}
function offers() {
  const list = activeOffers();
  return `<section class="sec sec--pearl" id="offers" aria-labelledby="of-t"><div class="wrap off">
<div class="off__main"><p class="eyebrow">Latest offers</p><h2 id="of-t" class="h2" data-split>Seasonal celebrations</h2>
${list.length ? `<div class="ofl">${list.slice(0, 2).map(offerCard).join("")}</div><a class="btn btn--line-dk" href="/offers">All offers ${ico.arrow}</a>` : `<div class="empty" data-fade><p class="empty__t">New offers will be announced here.</p><p>Wedding-season, festive and anniversary campaigns are published only after approval by Jauhari management. Ask us about anything current.</p><a class="btn btn--rose" href="${wa(WA.offer)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Ask about offers</span></a></div>`}</div>
<div data-fade>${rateTable()}<p class="fine"><a href="/gold-rates">Gold rate details</a></p></div>
</div></section>`;
}
function gallery() {
  return `<section class="sec sec--onyx gal" id="gallery" aria-labelledby="gal-t"><div class="wrap gal__grid"><div class="gal__copy"><p class="eyebrow">The Jauhari Gallery</p><h2 id="gal-t" class="h2" data-split>Where Jewellery Becomes Art</h2><p class="lead" data-fade>A digital exhibition of craftsmanship — bridal, gold, diamond, traditional and designer pieces, with full-screen viewing, zoom and one-tap enquiries.</p><a class="btn btn--line" href="/gallery">Enter the gallery ${ico.arrow}</a><p class="fine">Sample images.</p></div>
<div class="gal__m" aria-hidden="true">${["gal-1", "gal-3", "gal-2", "gal-4", "gal-5"].map((s, i) => `<div class="gal__i gal__i--${i}" data-par="${[0.14, -0.1, 0.18, -0.14, 0.08][i]}">${pic(s, "", "(min-width: 900px) 22vw, 45vw")}</div>`).join("")}</div></div></section>`;
}
function experiences() {
  const list = C().testimonials.filter((t) => t.published && t.consent).slice(0, 3);
  return `<section class="sec sec--pearl2 exp" id="experiences" aria-labelledby="ex-t"><div class="wrap exp__in"><span class="exp__q" aria-hidden="true">“</span><p class="eyebrow">Customer experiences</p><h2 id="ex-t" class="h2" data-split>Stories from our families</h2>
${list.length ? `<div class="tst__grid">${list.map(testiCard).join("")}</div>` : `<p class="lead" data-fade>Genuine customer reviews, bridal stories and video testimonials will be shared here — only with each customer’s consent.</p>`}
<div class="exp__cta" data-fade><a class="btn btn--line-dk" href="/testimonials#share">Share your experience ${ico.arrow}</a>${S().googleReview ? `<a class="btn btn--ghost-dk" href="${esc(S().googleReview)}" target="_blank" rel="noopener">Review us on Google</a>` : `<span class="fine">Google review link ${TC}</span>`}</div></div></section>`;
}
function showroom() {
  return `<section class="sec sec--pearl" id="showroom" aria-labelledby="sh-t"><div class="wrap">
<div class="sec__head"><p class="eyebrow">Visit our showroom</p><h2 id="sh-t" class="h2" data-split>Experience JAUHARI in person</h2></div>
<div class="shw"><div class="shw__media">${showroomPh()}${mapBox()}</div>
<div class="shw__info">${infoList()}${booking({ id: "book" })}</div></div></div></section>`;
}
export function home() {
  const title = "JAUHARI Jewellery Hyderabad | Gold, Diamond & Bridal Jewellery Showroom in Tolichowki";
  const desc = "JAUHARI — Crafted Just For You. Gold, diamond, platinum, precious stone and Hyderabadi bridal jewellery at our showroom near 7 Tombs Road, Tolichowki, Hyderabad. Enquire on WhatsApp or book a showroom visit.";
  return layout({ title, desc, path: "/", page: "home", preload: heroPreload(C().hero.slides[0] || {}), lds: [storeLD()], body: `${hero()}${marquee()}${collections()}${heritage()}${signature()}${arrivals()}${why()}${offers()}${gallery()}${experiences()}${showroom()}` });
}
