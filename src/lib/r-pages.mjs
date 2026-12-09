// Inner pages.
import { X, C, S, esc, pic, wa, WA, SITE, SAMPLE, ico, TC, tc, facet, layout, pageHero, phPreload, cats, catBy, catName, prods, prodUrl, activeOffers, storeLD, crumbLD, crumbs, FACTS, isUp, isSample, imgUrl, ld, MAN } from "./r-core.mjs";
import { card, grid, emptyBox, booking, rateTable, offerCard, testiCard, showroomPh, mapBox, infoList, okPanel, fErr, hp, fmtDate, catLink, OCCASIONS, BUDGETS } from "./r-parts.mjs";
import { signature, why } from "./r-home.mjs";
import { GALLERY_SECTIONS } from "./seed.mjs";
const KW = "Tolichowki, Hyderabad";
const HOME = ["Home", "/"];
const page = (o) => layout({ ...o, lds: [...(o.lds || []), ...(o.crumb ? [crumbLD(o.crumb)] : [])], preload: o.heroImg ? phPreload(o.heroImg) : o.preload || "" });
const sec = (cls, inner, attrs = "") => `<section class="sec ${cls}"${attrs}><div class="wrap">${inner}</div></section>`;
const waBtn = (text, label, cls = "btn--rose") => `<a class="btn ${cls}" href="${wa(text)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>${label}</span></a>`;
// ---------- Our Story ----------
export function story() {
  const crumb = [HOME, ["Our Story", "/our-story"]], img = "reveal";
  const app = S().app;
  const body = pageHero({ eyebrow: "Our story · Since " + FACTS.est, title: "A Journey of Trust, Beauty &amp; Elegance", sub: "From Nazakat Jewellers to JAUHARI — a Tolichowki jewellery house built on relationships, craftsmanship and celebration.", img, crumb, alt: "Gold bangles — sample image", ctas: `<a class="btn btn--rose" href="/collections">Explore Collections ${ico.arrow}</a><a class="btn btn--ghost" href="/visit-our-showroom#book"><span>Visit the showroom</span>${ico.arrow}</a>` })
  + sec("sec--pearl", `<div class="prose2"><div><p class="eyebrow">Where it began</p><h2 class="h2" data-split>Rooted in Hyderabad’s love for jewellery</h2></div><div class="prose" data-fade>
<p>Jauhari began its journey in ${FACTS.est} as ${FACTS.formerName}, founded by ${FACTS.founder}. Under the leadership of ${FACTS.management.replace(" and team", " and his team")}, the brand expanded and evolved into Jauhari in ${FACTS.rebrand}.</p>
<p>Today, Jauhari brings together traditional elegance and contemporary jewellery designs, offering collections in gold, diamonds, platinum and precious stones — from Hyderabadi bridal sets to light everyday pieces.</p>
<blockquote><p>Our philosophy is to celebrate every special occasion with jewellery that reflects your personality and aspirations.</p></blockquote></div></div>`)
  + sec("sec--onyx", `<div class="sec__head"><p class="eyebrow">Milestones</p><h2 class="h2" data-split>Our journey</h2></div><ol class="tl">
<li data-card><span class="tl__y">${FACTS.est}</span><h3>${FACTS.formerName}</h3><p>Founded by ${FACTS.founder} in Tolichowki, Hyderabad.</p></li>
<li data-card><span class="tl__y">${FACTS.rebrand}</span><h3>Becoming JAUHARI</h3><p>Under ${FACTS.management.replace(" and team", " and his team")}, the brand evolved into JAUHARI — Crafted Just For You.</p></li>
<li data-card><span class="tl__y">Today</span><h3>A destination for jewellery</h3><p>Gold, diamond, platinum, precious stone, bridal and designer collections in one showroom near 7 Tombs Road.</p></li></ol>`)
  + why()
  + sec("sec--pearl2", `<div class="faces"><div><p class="eyebrow">The Faces of Jauhari</p><h2 class="h2" data-split>A future editorial series</h2></div><div data-fade><p class="lead">Brand ambassadors, bridal shoots, festive campaigns and stories of our customers will appear here as JAUHARI’s visual identity grows — always with the full consent of everyone featured.</p><a class="btn btn--line-dk" href="/gallery">Visit the gallery ${ico.arrow}</a></div></div>`)
  + (app?.show ? sec("sec--onyx", `<div class="appb"><div><p class="eyebrow">JAUHARI app</p><h2 class="h2">${esc(app.intro || "The JAUHARI mobile app")}</h2>${app.services ? `<p class="lead">${esc(app.services)}</p>` : ""}</div><div class="appb__l">${app.appStore ? `<a class="btn btn--line" href="${esc(app.appStore)}" target="_blank" rel="noopener">App Store</a>` : ""}${app.googlePlay ? `<a class="btn btn--line" href="${esc(app.googlePlay)}" target="_blank" rel="noopener">Google Play</a>` : ""}</div></div>`) : "")
  + cta();
  return page({ title: "Our Story | JAUHARI Jewellery, Tolichowki Hyderabad — Since 2015", desc: "The story of JAUHARI Jewellery — founded in 2015 as Nazakat Jewellers in Tolichowki, Hyderabad, and rebranded as JAUHARI in 2022. Traditional and contemporary gold, diamond and bridal jewellery.", path: "/our-story", page: "story", body, crumb, heroImg: img, lds: [storeLD()] });
}
const cta = () => `<section class="ctab"><div class="wrap ctab__in">${facet("ctab__facet")}<div><p class="eyebrow">Visit JAUHARI</p><h2 class="h2">Find the piece that feels like yours</h2><p>Book a private showroom visit in Tolichowki, or tell us what you are looking for on WhatsApp.</p></div><div class="ctab__b"><a class="btn btn--rose" href="/visit-our-showroom#book">Book a Showroom Visit ${ico.arrow}</a>${waBtn(WA.general, "Chat on WhatsApp", "btn--line")}</div></div></section>`;
// ---------- Collections ----------
export function collectionsIndex() {
  const crumb = [HOME, ["Collections", "/collections"]], img = "col-diamond";
  const body = pageHero({ eyebrow: "Collections", title: "Jewellery for every story you carry", sub: "Gold, diamond, platinum, precious stone, bridal and designer jewellery — explore our collections in Tolichowki, Hyderabad.", img, crumb, alt: "Diamond jewellery — sample image" })
  + sec("sec--pearl", `<ul class="cgrid" role="list">${cats().map((c, i) => `<li class="cgc" data-card><a href="/collections/${c.slug}"><div class="cgc__img">${pic(c.img, c.name + (isUp(c.img) ? "" : " — sample image"), "(min-width: 1100px) 30vw, (min-width: 640px) 45vw, 92vw")}${isUp(c.img) ? "" : SAMPLE}</div><div class="cgc__b"><span class="cc__n">${String(i + 1).padStart(2, "0")}</span><h2>${esc(c.name)}</h2><p>${esc(c.line)}</p>${c.subs?.length ? `<p class="cgc__subs">${c.subs.slice(0, 5).map(esc).join(" · ")}${c.subs.length > 5 ? " …" : ""}</p>` : ""}<span class="cc__go">Explore ${ico.arrow}</span></div></a></li>`).join("")}</ul>
<p class="fine">Sample images are illustrative designs only and do not represent actual available stock. Categories are activated based on showroom inventory.</p>`)
  + `<div class="sig--page">${signature()}</div>` + cta();
  return page({ title: "Jewellery Collections in Hyderabad | Gold, Diamond, Bridal | JAUHARI Tolichowki", desc: "Explore JAUHARI collections — gold, diamond, platinum, precious stone, bridal, traditional, contemporary, men’s and designer jewellery at our showroom in Tolichowki, Hyderabad.", path: "/collections", page: "collections", body, crumb, heroImg: img });
}
export function category(slug, q = {}) {
  const c = cats().find((x) => x.slug === slug); if (!c) return null;
  const crumb = [HOME, ["Collections", "/collections"], [c.name, "/collections/" + c.slug]];
  const list = prods().filter((p) => p.category === c.key);
  const sub = c.subs?.includes(q.sub) ? q.sub : "";
  const chips = c.subs?.length ? `<div class="chips" role="group" aria-label="Filter by type" data-chips><button type="button" class="chip" data-f="" aria-pressed="${!sub}">All</button>${c.subs.map((s) => `<button type="button" class="chip" data-f="${esc(s)}" aria-pressed="${s === sub}">${esc(s)}</button>`).join("")}</div>` : "";
  const isBridal = c.key === "bridal";
  const body = pageHero({ eyebrow: "Collections", title: esc(c.name), sub: esc(c.intro || c.line + ". Explore designs, request a quotation, or visit our showroom in Tolichowki, Hyderabad."), img: c.img, crumb, alt: c.name + " — sample image", ctas: `${waBtn(isBridal ? WA.bridal : WA.general + "\n\nInterested in: " + c.name, "Enquire on WhatsApp")}<a class="btn btn--ghost" href="/request-quotation?category=${encodeURIComponent(c.key)}"><span>Request a quotation</span>${ico.arrow}</a>` })
  + `<section class="sec sec--onyx" data-sub="${esc(sub)}"><div class="wrap"><div class="sec__head sec__head--row"><div><p class="eyebrow">${list.length} design${list.length === 1 ? "" : "s"}</p><h2 class="h2">Explore ${esc(c.name.toLowerCase())}</h2></div></div>${chips}
${grid(list, emptyBox("Designs will be added here soon.", `Our ${esc(c.name.toLowerCase())} is best seen in person. Tell us what you are looking for and our consultants will share options from the showroom.`, waBtn(WA.general + "\n\nInterested in: " + c.name, "Ask on WhatsApp")))}
${list.some((p) => p.sample) ? `<p class="fine">Sample designs shown for layout only — not actual available stock. Weight, purity and pricing are shared only when confirmed by the showroom.</p>` : ""}</div></section>` + cta();
  const t = { gold: "Gold Jewellery in Hyderabad", diamond: "Diamond Jewellery in Hyderabad", bridal: "Bridal Jewellery in Hyderabad", traditional: "Traditional Gold Jewellery Hyderabad" }[c.key] || c.name + " in Hyderabad";
  return page({ title: `${t} | ${c.name} at JAUHARI, Tolichowki`, desc: `${c.name} at JAUHARI Jewellery, Tolichowki, Hyderabad — ${c.line.toLowerCase()}. View designs, request a quotation or book a showroom visit near 7 Tombs Road.`, path: "/collections/" + c.slug, page: "category", body, crumb, heroImg: c.img });
}
// ---------- Bridal ----------
export function bridal() {
  const crumb = [HOME, ["Bridal Jewellery", "/bridal-jewellery"]], img = "col-bridal";
  const c = catBy("bridal");
  const list = prods().filter((p) => p.category === "bridal" || /bridal/i.test(p.subcategory));
  const body = pageHero({ eyebrow: "Bridal jewellery · Hyderabad", title: "For the bride who carries generations of tradition", sub: "Complete bridal sets, Hyderabadi heritage pieces, reception and engagement jewellery — chosen with you, in a private consultation.", img, crumb, alt: "Bridal jewellery — sample image", ctas: `${waBtn(WA.bridal, "Bridal enquiry")}<a class="btn btn--ghost" href="#book"><span>Book a bridal consultation</span>${ico.arrow}</a>` })
  + sec("sec--pearl", `<div class="sec__head"><p class="eyebrow">The bridal edit</p><h2 class="h2" data-split>Everything for the wedding wardrobe</h2></div><ul class="bsubs" role="list">${(c?.subs || []).map((s, i) => `<li data-card><a href="/collections/bridal-jewellery?sub=${encodeURIComponent(s)}"><span class="cc__n">${String(i + 1).padStart(2, "0")}</span><b>${esc(s)}</b>${ico.arrow}</a></li>`).join("")}</ul>`)
  + sec("sec--onyx", `<div class="sec__head sec__head--row"><div><p class="eyebrow">Bridal designs</p><h2 class="h2">Curated for the big day</h2></div></div>${grid(list, emptyBox("Bridal designs will be added soon.", "Visit us for a private bridal consultation.", waBtn(WA.bridal, "Bridal enquiry")))}<p class="fine">Sample designs shown for layout only — not actual available stock.</p>`)
  + sec("sec--plum", `<div class="bsteps"><div><p class="eyebrow">Bridal consultation</p><h2 class="h2" data-split>How we help you choose</h2></div><ol class="why__l">${["Share your wedding date, functions and outfit colours", "Explore bridal sets, chokers, long haar and bangles in our showroom", "Personalise with our consultants — custom options where available", "Receive a detailed quotation based on weight, purity and making charges"].map((t, i) => `<li data-card><span class="why__n">${String(i + 1).padStart(2, "0")}</span><p>${t}</p></li>`).join("")}</ol></div>`)
  + sec("sec--pearl", `<div class="shw shw--one"><div><p class="eyebrow">Book a bridal consultation</p><h2 class="h2">Plan your bridal jewellery with us</h2><p class="lead">Bring your family, your outfit swatches and your wishlist. Our team will confirm your appointment by phone or WhatsApp.</p></div>${booking({ preset: "Bridal consultation", id: "book", title: "Bridal consultation request" })}</div>`);
  return page({ title: "Bridal Jewellery in Hyderabad | Hyderabadi Bridal Sets | JAUHARI Tolichowki", desc: "Bridal jewellery in Hyderabad at JAUHARI, Tolichowki — complete bridal sets, Hyderabadi bridal jewellery, reception and engagement jewellery, wedding bangles. Book a bridal consultation.", path: "/bridal-jewellery", page: "bridal", body, crumb, heroImg: img });
}
// ---------- Gallery ----------
export function gallery() {
  const crumb = [HOME, ["Jewellery Gallery", "/gallery"]], img = "gal-3";
  const G = C().gallery.filter((g) => g.img);
  const has = (k) => G.some((g) => g.section === k);
  const secs = GALLERY_SECTIONS.filter(([k]) => has(k));
  const items = G.map((g) => ({ id: g.id, src: imgUrl(g.img, 1600), sm: imgUrl(g.img, 720), sec: g.section, t: g.title || "", d: g.design || "", sample: isSample(g.img), video: g.video || "" }));
  const body = pageHero({ eyebrow: "The Jauhari Gallery", title: "Where Jewellery Becomes Art", sub: "A digital exhibition of craftsmanship. Tap any piece to view it full-screen, zoom in, share it on WhatsApp or save it to your wishlist.", img, crumb, alt: "Jewellery — sample image" })
  + `<section class="sec sec--onyx gx" data-gallery><div class="wrap">
<div class="chips chips--gx" role="group" aria-label="Gallery sections" data-gchips><button type="button" class="chip" data-g="" aria-pressed="true">All</button>${secs.map(([k, n]) => `<button type="button" class="chip" data-g="${k}" aria-pressed="false">${n}</button>`).join("")}</div>
<ul class="gx__grid" role="list" data-ggrid>${G.map((g, i) => `<li class="gx__i" data-gi="${esc(g.id)}" data-sec="${esc(g.section)}"><button type="button" class="gx__b" data-open="${i}" aria-label="View ${esc(g.title || "design " + (i + 1))} full screen">${pic(g.img, g.title || "Jewellery" + (isSample(g.img) ? " — sample image" : ""), "(min-width: 1100px) 24vw, (min-width: 700px) 32vw, 48vw")}<span class="gx__z" aria-hidden="true">${ico.zoom}</span></button>${isSample(g.img) ? SAMPLE : ""}</li>`).join("")}</ul>
<p class="fine">Sample images are illustrative designs only and do not represent actual available stock.</p></div></section>
${sec("sec--pearl2", `<div class="gfut">${[["model", "The Faces of Jauhari", "Model photography and bridal shoots — coming soon, featuring only consenting models and customers."], ["video", "Jewellery videography", "Short films of our pieces in motion will be added here."], ["showroom", "Showroom gallery", "Photographs of the JAUHARI showroom will be added once the shoot is complete."]].filter(([k]) => !has(k)).map(([, t, p]) => `<div class="gfut__c" data-card>${facet("gfut__f")}<h2>${t}</h2><p>${p}</p></div>`).join("")}</div>`)}
<div class="lb" data-lb hidden role="dialog" aria-modal="true" aria-label="Image viewer"><div class="lb__stage" data-lb-stage><img data-lb-img alt=""></div>
<div class="lb__top"><p class="lb__c" data-lb-count></p><span class="chip-sample" data-lb-sample>Sample image</span><button type="button" class="lb__x" data-lb-close aria-label="Close viewer">×</button></div>
<button type="button" class="lb__nav lb__nav--p" data-lb-prev aria-label="Previous image">${ico.arrow}</button><button type="button" class="lb__nav lb__nav--n" data-lb-next aria-label="Next image">${ico.arrow}</button>
<div class="lb__bar"><button type="button" class="btn btn--sm btn--line" data-lb-zoom aria-pressed="false">${ico.zoom}<span>Zoom</span></button><button type="button" class="btn btn--sm btn--line" data-lb-wish aria-pressed="false">${ico.heart}<span>Save</span></button><a class="btn btn--sm btn--line" data-lb-wa href="#" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Share</span></a><button type="button" class="btn btn--sm btn--line" data-lb-link>${ico.share}<span>Copy link</span></button><a class="btn btn--sm btn--rose" data-lb-quote href="/request-quotation">Request Quotation</a></div></div>
<script type="application/json" id="g-data">${JSON.stringify({ items, wa: S().whatsapp, site: SITE }).replace(/</g, "\\u003c")}</script>`;
  return page({ title: "Jewellery Gallery | The Jauhari Gallery — Where Jewellery Becomes Art | Hyderabad", desc: "The Jauhari Gallery — bridal, gold, diamond, traditional and designer jewellery from JAUHARI, Tolichowki, Hyderabad. View full-screen, zoom, share on WhatsApp and request a quotation.", path: "/gallery", page: "gallery", body, crumb, heroImg: img });
}
// ---------- New arrivals ----------
export function newArrivals() {
  const crumb = [HOME, ["New Arrivals", "/new-arrivals"]], img = "na-03";
  const list = prods().filter((p) => p.newArrival);
  const body = pageHero({ eyebrow: "New arrivals", title: "Recently unveiled", sub: "The latest designs from our showroom. Tap a design for details, request a quotation or enquire on WhatsApp.", img, crumb, alt: "Jewellery — sample image" })
  + sec("sec--onyx", `${grid(list, emptyBox("New designs are on their way.", "Follow this page — fresh arrivals are added by our showroom team.", waBtn(WA.general, "Ask what’s new")))}<p class="fine">${list.some((p) => p.sample) ? "Sample designs shown for layout only — not actual available stock. " : ""}Weight, purity and pricing are shared only when confirmed by the showroom.</p>`) + cta();
  return page({ title: "New Jewellery Arrivals | Latest Gold & Diamond Designs | JAUHARI Hyderabad", desc: "Latest gold, diamond and bridal jewellery designs at JAUHARI, Tolichowki, Hyderabad. Request a quotation or enquire on WhatsApp.", path: "/new-arrivals", page: "arrivals", body, crumb, heroImg: img });
}
// ---------- Design detail ----------
export function design(id) {
  const p = prods().find((x) => x.id === id); if (!p) return null;
  const c = catBy(p.category);
  const crumb = [HOME, ["Collections", "/collections"], ...(c ? [[c.name, "/collections/" + c.slug]] : []), [p.name, prodUrl(p)]];
  const link = SITE + prodUrl(p);
  const imgs = p.images?.length ? p.images : ["col-gold"];
  const F = [["Metal", p.metal], ["Purity", p.purity], ["Gross weight", p.grossWeight], ["Net weight", p.netWeight], ["Stone details", p.stones], ["Diamond details", p.diamond], ["Availability", p.availability], ["Customisation", p.customisable]].filter(([, v]) => v);
  const related = prods().filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const body = `<section class="dsg sec--onyx"><div class="wrap">${crumbs(crumb)}<div class="dsg__grid">
<div class="dsg__media" data-dsg><div class="dsg__main"><button type="button" class="dsg__zoom" data-dsg-open aria-label="View full screen">${pic(imgs[0], p.name + (isSample(imgs[0]) ? " — sample design image" : ""), "(min-width: 900px) 50vw, 100vw", { eager: true, high: true, cls: "dsg__pic" })}<span class="gx__z" aria-hidden="true">${ico.zoom}</span></button>${isSample(imgs[0]) ? SAMPLE : ""}</div>
${imgs.length > 1 ? `<div class="dsg__th" role="group" aria-label="More photos">${imgs.map((im, i) => `<button type="button" data-th="${i}" aria-pressed="${!i}" aria-label="Photo ${i + 1}">${pic(im, "", "120px")}</button>`).join("")}</div>` : ""}
${p.video ? `<div class="dsg__vid">${/\.(mp4|webm)(\?|$)/.test(p.video) ? `<video src="${esc(p.video)}" controls playsinline preload="none"></video>` : `<a class="btn btn--line" href="${esc(p.video)}" target="_blank" rel="noopener">Watch product video</a>`}</div>` : ""}</div>
<div class="dsg__info"><p class="eyebrow">${esc(c?.name || "")}${p.subcategory ? " · " + esc(p.subcategory) : ""}</p><h1 class="dsg__t">${esc(p.name)}</h1><p class="dsg__ref">Design ID: <b>${esc(p.id)}</b></p>
<p class="dsg__price">${p.price ? esc(p.price) : "Price on request"}</p>
${p.description ? `<div class="prose"><p>${esc(p.description).replace(/\n+/g, "</p><p>")}</p></div>` : ""}
<dl class="spec">${F.length ? F.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("") : `<div><dt>Metal, purity &amp; weight</dt><dd>Shared on confirmation</dd></div><div><dt>Price</dt><dd>Price on request</dd></div>`}</dl>
<div class="dsg__act"><a class="btn btn--rose" href="/request-quotation?design=${encodeURIComponent(p.id)}" data-track="quotation">Request a Quotation ${ico.arrow}</a>${waBtn(WA.product(p.name, p.id, link), "WhatsApp Enquiry", "btn--line")}<a class="btn btn--line" href="/visit-our-showroom?design=${encodeURIComponent(p.id)}#book">Book a Visit</a><button type="button" class="btn btn--line" data-share data-title="${esc(p.name)}" data-url="${esc(link)}">${ico.share}<span>Share Design</span></button><button type="button" class="btn btn--line wish wish--lg" data-wish="${esc(p.id)}" aria-pressed="false">${ico.heart}<span>Save</span></button></div>
<p class="fine">${p.sample ? "Illustrative sample design — not actual available stock. " : ""}Final prices depend on weight, purity, making charges, applicable taxes and other components. <a href="/quotation-disclaimer">Quotation disclaimer</a>.</p></div></div></div></section>
<div class="lb" data-lb hidden role="dialog" aria-modal="true" aria-label="Image viewer"><div class="lb__stage" data-lb-stage><img data-lb-img alt=""></div><div class="lb__top"><p class="lb__c" data-lb-count></p><button type="button" class="lb__x" data-lb-close aria-label="Close viewer">×</button></div><button type="button" class="lb__nav lb__nav--p" data-lb-prev aria-label="Previous image">${ico.arrow}</button><button type="button" class="lb__nav lb__nav--n" data-lb-next aria-label="Next image">${ico.arrow}</button><div class="lb__bar"><button type="button" class="btn btn--sm btn--line" data-lb-zoom aria-pressed="false">${ico.zoom}<span>Zoom</span></button></div></div>
<script type="application/json" id="g-data">${JSON.stringify({ items: imgs.map((im, i) => ({ id: p.id + "-" + i, src: imgUrl(im, 1600), sample: isSample(im) })), design: p.id }).replace(/</g, "\\u003c")}</script>
${related.length ? sec("sec--pearl", `<div class="sec__head"><p class="eyebrow">You may also like</p><h2 class="h2">More ${esc((c?.name || "designs").toLowerCase())}</h2></div><ul class="pgrid pgrid--lt" role="list">${related.map((x) => card(x)).join("")}</ul>`) : ""}`;
  const prodLD = { "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.id, image: imgs.map((im) => (isUp(im) ? SITE : SITE) + imgUrl(im, 1200)), brand: { "@type": "Brand", name: "JAUHARI" }, category: c?.name, ...(p.description ? { description: p.description } : {}), ...(p.metal ? { material: p.metal } : {}) };
  return page({ title: `${p.name} (${p.id}) | ${c?.name || "Jewellery"} | JAUHARI Hyderabad`, desc: `${p.name} — ${c?.name || "jewellery"} at JAUHARI, Tolichowki, Hyderabad. Request a quotation, enquire on WhatsApp or book a showroom visit.`, path: prodUrl(p), page: "design", body, crumb, lds: [prodLD], preload: "", og: imgUrl(imgs[0], 1200) });
}
// ---------- Offers ----------
export function offers() {
  const crumb = [HOME, ["Offers", "/offers"]], img = "col-gifting", list = activeOffers();
  const body = pageHero({ eyebrow: "Offers & campaigns", title: "Seasonal celebrations", sub: "Wedding-season, festive and anniversary campaigns from JAUHARI — published after approval by our management.", img, crumb, alt: "Gift jewellery — sample image" })
  + sec("sec--pearl", `<div class="off off--page"><div class="off__main">${list.length ? `<div class="ofl ofl--page">${list.map(offerCard).join("")}</div>` : emptyBox("New offers will be announced here.", "There are no published offers right now. Ask us about anything current — our team will share applicable terms.", waBtn(WA.offer, "Ask about offers"))}</div><div>${rateTable()}</div></div>`) + cta();
  return page({ title: "Jewellery Offers in Hyderabad | Festive & Wedding Season | JAUHARI Tolichowki", desc: "Current jewellery offers and campaigns at JAUHARI, Tolichowki, Hyderabad. Offers are subject to applicable terms and conditions.", path: "/offers", page: "offers", body, crumb, heroImg: img });
}
export function offer(slug) {
  const o = C().offers.find((x) => x.slug === slug);
  const preview = X.admin && o; if (!o || (!activeOffers().includes(o) && !preview)) return null;
  const crumb = [HOME, ["Offers", "/offers"], [o.title, "/offers/" + o.slug]], img = o.banner || "col-gifting";
  const msg = o.waText || WA.offer + "\n\nOffer: " + o.title;
  const colls = (o.collections || []).map(catBy).filter(Boolean);
  const body = (preview && !activeOffers().includes(o) ? `<p class="pv">Admin preview — this offer is not live.</p>` : "") + pageHero({ eyebrow: o.end ? `Valid till ${fmtDate(o.end)}` : "Limited period offer", title: esc(o.title), sub: esc(o.summary || ""), img, crumb, alt: o.title, ctas: `${waBtn(msg, "Enquire about this offer")}<a class="btn btn--ghost" href="/visit-our-showroom#book"><span>Book a showroom visit</span>${ico.arrow}</a>` })
  + sec("sec--pearl", `<div class="prose2"><div><p class="eyebrow">Offer details</p><h2 class="h2">${esc(o.title)}</h2>${o.start || o.end ? `<p class="ofd">${o.start ? "From " + fmtDate(o.start) : ""}${o.end ? " until " + fmtDate(o.end) : ""}</p>` : ""}</div><div class="prose">${o.description ? `<p>${esc(o.description).replace(/\n+/g, "</p><p>")}</p>` : ""}
${colls.length ? `<h3>Applicable collections</h3><p class="chips">${colls.map((c) => `<a class="chip" href="/collections/${c.slug}">${esc(c.name)}</a>`).join("")}</p>` : ""}
${o.terms ? `<h3>Terms &amp; conditions</h3><p>${esc(o.terms).replace(/\n+/g, "</p><p>")}</p>` : ""}<p class="fine">Offers are subject to the terms above and may be changed or withdrawn by Azam Jewellers Pvt. Ltd. Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components.</p>
<div class="hero__cta">${waBtn(msg, "Enquire on WhatsApp")}<a class="btn btn--line-dk" href="/request-quotation?offer=${encodeURIComponent(o.slug)}">Request a quotation</a></div></div></div>`);
  return page({ title: `${o.title} | Offers | JAUHARI Jewellery Hyderabad`, desc: (o.summary || o.title) + " — JAUHARI Jewellery, Tolichowki, Hyderabad.", path: "/offers/" + o.slug, page: "offer", body, crumb, heroImg: img, noindex: !!preview });
}
// ---------- Testimonials ----------
export function testimonials() {
  const crumb = [HOME, ["Testimonials", "/testimonials"]], img = "sig-celebration";
  const list = C().testimonials.filter((t) => t.published && t.consent);
  const body = pageHero({ eyebrow: "Customer experiences", title: "Stories from our families", sub: "Genuine reviews, bridal stories and video testimonials — shared only with each customer’s consent.", img, crumb, alt: "Jewellery — sample image" })
  + sec("sec--pearl2", list.length ? `<div class="tst__grid tst__grid--page">${list.map(testiCard).join("")}</div>` : emptyBox("Customer stories will be shared here soon.", "We publish only genuine feedback from our customers, with their permission. Be the first to share your JAUHARI experience."), "")
  + sec("sec--pearl", `<div class="shw shw--one" id="share"><div><p class="eyebrow">Share your experience</p><h2 class="h2">Tell us about your JAUHARI moment</h2><p class="lead">Your feedback helps us serve you better. With your permission, we may feature it on our website.</p>${S().googleReview ? `<a class="btn btn--line-dk" href="${esc(S().googleReview)}" target="_blank" rel="noopener">Review us on Google ${ico.arrow}</a>` : `<p class="fine">Google review link ${TC}</p>`}</div>
<div class="bookw"><form class="book" data-form="feedback" novalidate aria-labelledby="fb-t"><h3 id="fb-t">Feedback form</h3>
<label class="f"><span>Your name</span><input name="name" autocomplete="name" required maxlength="80"></label>
<label class="f"><span>Phone or email (not published)</span><input name="contact" autocomplete="email" maxlength="120"></label>
<label class="f f--full"><span>Type</span><select name="kind"><option>Customer review</option><option>Bridal story</option><option>Showroom experience</option></select></label>
<label class="f f--full"><span>Your experience</span><textarea name="text" rows="4" required minlength="10" maxlength="1500"></textarea></label>
<label class="f f--full"><span>Photo (optional)</span><input name="photo" type="file" accept="image/*" data-up="1"></label>
<label class="chk f--full"><input type="checkbox" name="consent" value="yes" required><span>I agree that JAUHARI may publish my name, feedback and photo (if provided) on its website and social media. I can ask for it to be removed at any time.</span></label>
${hp}${fErr}<button class="btn btn--rose f--full" type="submit"><span>Send feedback</span>${ico.arrow}</button></form>${okPanel("Thank you for your feedback").replace(/<p class="fine">[\s\S]*?<\/a>/, '<p class="fine">Our team reviews every message before anything is published.</p>')}</div></div>`);
  return page({ title: "Customer Testimonials | JAUHARI Jewellery, Tolichowki Hyderabad", desc: "Read genuine customer experiences and bridal stories from JAUHARI Jewellery in Tolichowki, Hyderabad, or share your own feedback.", path: "/testimonials", page: "testimonials", body, crumb, heroImg: img });
}
// ---------- Showroom ----------
export function showroom() {
  const crumb = [HOME, ["Visit Our Showroom", "/visit-our-showroom"]], img = "sig-hyderabadi";
  const ph = C().gallery.filter((g) => g.section === "showroom" && g.img).slice(0, 4);
  const body = pageHero({ eyebrow: "Visit our showroom · Tolichowki", title: "Experience JAUHARI in person", sub: "Near 7 Tombs Road, Tolichowki, Hyderabad. Book a bridal, diamond, custom or family jewellery appointment — our team will confirm it with you.", img, crumb, alt: "Jewellery — sample image", ctas: `<a class="btn btn--rose" href="#book">Book an appointment ${ico.arrow}</a>${waBtn(WA.showroom(), "Book on WhatsApp", "btn--line")}` })
  + sec("sec--pearl", `<div class="shw"><div class="shw__media">${ph.length ? `<div class="shw__photos">${ph.map((g) => pic(g.img, "JAUHARI showroom", "(min-width: 900px) 25vw, 50vw")).join("")}</div>` : showroomPh()}${mapBox()}<p class="fine">Directions: Tolichowki, near 7 Tombs Road, Hyderabad. ${S().mapQuery ? `<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(S().mapQuery)}" target="_blank" rel="noopener">Open in Google Maps</a>` : ""}</p></div>
<div class="shw__info">${infoList()}${booking({ id: "book" })}</div></div>`)
  + sec("sec--onyx", `<div class="sec__head"><p class="eyebrow">Appointments</p><h2 class="h2" data-split>Consultations we offer</h2></div><ul class="apl" role="list">${[["Bridal consultation", "Plan complete bridal sets and wedding jewellery with our consultants."], ["Family jewellery shopping", "A relaxed visit for the whole family — gifts, festive and everyday pieces."], ["Diamond jewellery consultation", "Understand cuts, settings and designs before you choose."], ["Custom jewellery consultation", "Discuss a personalised design, where available."], ["General showroom visit", "Drop by to explore our collections."]].map(([t, p]) => `<li data-card><h3>${t}</h3><p>${p}</p></li>`).join("")}</ul>`);
  return page({ title: "Jewellery Showroom in Tolichowki | Near 7 Tombs Road, Hyderabad | JAUHARI", desc: "Visit JAUHARI — a jewellery showroom in Tolichowki near 7 Tombs Road, Hyderabad. Book a bridal, diamond or custom jewellery consultation. Call +91 76748 43137.", path: "/visit-our-showroom", page: "showroom", body, crumb, heroImg: img, lds: [storeLD()] });
}
// ---------- Contact ----------
export function contact() {
  const crumb = [HOME, ["Contact Us", "/contact"]], img = "col-everyday";
  const body = pageHero({ eyebrow: "Contact us", title: "We’d love to hear from you", sub: "Call, WhatsApp, email or send us a message — our team in Tolichowki, Hyderabad will get back to you.", img, crumb, alt: "Jewellery — sample image" })
  + sec("sec--pearl", `<div class="shw"><div class="shw__info">${infoList()}<div class="wal"><h2 class="ftr__h">Quick WhatsApp enquiries</h2>${[[WA.general, "General enquiry"], [WA.bridal, "Bridal jewellery"], [WA.offer, "Offers & promotions"], [WA.custom, "Custom jewellery"], [WA.showroom(), "Showroom appointment"]].map(([t, l]) => `<a class="wal__a" href="${wa(t)}" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>${l}</span>${ico.arrow}</a>`).join("")}</div>
<p class="ftr__soc">${[["Instagram", S().instagram], ["Facebook", S().facebook], ["YouTube", S().youtube]].map(([n, u]) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>` : n)).join(" · ")}${tc("socials")}</p></div>
<div><div class="bookw"><form class="book" data-form="contact" novalidate aria-labelledby="ct-t"><h3 id="ct-t">Send us a message</h3>
<label class="f"><span>Your name</span><input name="name" autocomplete="name" required maxlength="80"></label>
<label class="f"><span>Mobile number</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ ]{10,15}" maxlength="15"></label>
<label class="f f--full"><span>Email (optional)</span><input name="email" type="email" autocomplete="email" maxlength="120"></label>
<label class="f f--full"><span>Message</span><textarea name="message" rows="4" required minlength="5" maxlength="1500"></textarea></label>
${hp}${fErr}<button class="btn btn--rose f--full" type="submit"><span>Send message</span>${ico.arrow}</button><p class="fine f--full">By sending this form you agree to be contacted about your enquiry. See our <a href="/privacy-policy">privacy policy</a>.</p></form>${okPanel("Message received")}</div>${mapBox()}</div></div>`);
  return page({ title: "Contact JAUHARI Jewellery | Tolichowki, Hyderabad | +91 76748 43137", desc: "Contact JAUHARI Jewellery, Tolichowki, Hyderabad — mobile +91 76748 43137, landline 040 2930 3137, email azamjewellerspvt.ltd@gmail.com. WhatsApp enquiries welcome.", path: "/contact", page: "contact", body, crumb, heroImg: img, lds: [storeLD()] });
}
// ---------- Gold rates ----------
export function goldRates() {
  const crumb = [HOME, ["Gold Rates", "/gold-rates"]], img = "col-gold";
  const body = pageHero({ eyebrow: "Gold rates", title: "Today’s gold rate in Hyderabad", sub: "24K, 22K and 18K gold rates per gram, as updated by the JAUHARI showroom team.", img, crumb, alt: "Gold jewellery — sample image" })
  + sec("sec--pearl", `<div class="grp"><div>${rateTable({ big: true })}</div><div class="prose"><h2 class="h2">How jewellery is priced</h2><p>Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components. Rates shown are indicative per-gram metal rates and are not an offer to sell.</p><p>For an exact price on any design, request a quotation — our team will share a detailed breakup.</p><div class="hero__cta"><a class="btn btn--rose" href="/request-quotation">Request a quotation ${ico.arrow}</a>${waBtn(WA.general + "\n\nPlease share today’s gold rate.", "Ask on WhatsApp", "btn--line-dk")}</div></div></div>`);
  return page({ title: "Today’s Gold Rate in Hyderabad | 24K, 22K, 18K | JAUHARI Tolichowki", desc: "Gold rate per gram for 24K, 22K and 18K as updated by JAUHARI Jewellery, Tolichowki, Hyderabad. Final prices depend on weight, purity, making charges and taxes.", path: "/gold-rates", page: "rates", body, crumb, heroImg: img });
}
// ---------- Quotation ----------
export function quote(q = {}) {
  const crumb = [HOME, ["Request a Quotation", "/request-quotation"]];
  const p = q.design ? prods().find((x) => x.id === q.design) : null;
  const catSel = p?.category || (catBy(q.category)?.key) || "";
  const off = q.offer ? C().offers.find((o) => o.slug === q.offer) : null;
  const body = `<section class="qt sec--onyx"><div class="wrap">${crumbs(crumb)}<div class="qt__grid"><div class="qt__intro"><p class="eyebrow">Request a quotation</p><h1 class="h2">Tell us what you are looking for</h1><p class="lead">Share your requirement and, if you like, a reference image. Our consultants will prepare a detailed quotation based on weight, purity, making charges and applicable taxes.</p>
${p ? `<div class="qt__d">${pic(p.images?.[0], p.name, "120px")}<div><p class="eyebrow">Selected design</p><b>${esc(p.name)}</b><span>Ref. ${esc(p.id)}</span></div></div>` : ""}
<ul class="qt__l"><li>Unique enquiry reference for every request</li><li>Detailed quotation shared on WhatsApp or email</li><li>No obligation — visit us to see the piece in person</li></ul><p class="fine">See our <a href="/quotation-disclaimer">quotation disclaimer</a>.</p></div>
<div class="bookw"><form class="book book--dk" data-form="quote" novalidate aria-labelledby="q-t"><h2 id="q-t" class="sr">Quotation form</h2>
<label class="f"><span>Full name</span><input name="name" autocomplete="name" required maxlength="80"></label>
<label class="f"><span>Mobile number</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ ]{10,15}" maxlength="15"></label>
<label class="f"><span>WhatsApp number</span><input name="whatsapp" type="tel" inputmode="tel" pattern="[0-9+ ]{10,15}" maxlength="15" placeholder="Same as mobile"></label>
<label class="f"><span>Email (optional)</span><input name="email" type="email" autocomplete="email" maxlength="120"></label>
<label class="f"><span>Jewellery category</span><select name="category" required><option value="">Select</option>${cats().map((c) => `<option value="${c.key}"${c.key === catSel ? " selected" : ""}>${esc(c.name)}</option>`).join("")}<option value="other">Other / not sure</option></select></label>
<label class="f"><span>Design reference number</span><input name="design" maxlength="40" value="${esc(p?.id || "")}" placeholder="e.g. SAMPLE-03"></label>
<label class="f"><span>Approximate budget</span><select name="budget"><option value="">Select</option>${BUDGETS.map((b) => `<option>${b}</option>`).join("")}</select></label>
<label class="f"><span>Occasion</span><select name="occasion"><option value="">Select</option>${OCCASIONS.map((b) => `<option>${b}</option>`).join("")}</select></label>
<label class="f"><span>Required date</span><input name="date" type="date"></label>
<label class="f f--up"><span>Reference images (optional, up to 3)</span><input name="files" type="file" accept="image/*" multiple data-up="3"></label>
<label class="f f--full"><span>Additional requirements</span><textarea name="req" rows="3" maxlength="1500">${off ? esc("Offer: " + off.title) : ""}</textarea></label>
<label class="chk f--full"><input type="checkbox" name="agree" value="yes" required><span>I agree to be contacted by JAUHARI about this enquiry and accept the <a href="/privacy-policy">privacy policy</a>.</span></label>
${hp}${fErr}<button class="btn btn--rose f--full" type="submit"><span>Submit request</span>${ico.arrow}</button></form>${okPanel("Quotation request received")}</div></div></div></section>`;
  return page({ title: "Request a Jewellery Quotation | JAUHARI Jewellery Hyderabad", desc: "Request a quotation for gold, diamond or bridal jewellery from JAUHARI, Tolichowki, Hyderabad. Upload a reference image and get a detailed quotation on WhatsApp.", path: "/request-quotation", page: "quote", body, crumb });
}
// ---------- Wishlist ----------
export function wishlist() {
  const crumb = [HOME, ["Saved designs", "/wishlist"]];
  const data = prods().map((p) => ({ id: p.id, n: p.name, c: catName(p.category), i: imgUrl(p.images?.[0], 720), s: isSample(p.images?.[0]) }));
  const gal = C().gallery.map((g) => ({ id: g.id, i: imgUrl(g.img, 720), s: isSample(g.img) }));
  const body = `<section class="sec sec--onyx wl"><div class="wrap">${crumbs(crumb)}<h1 class="h2">Saved designs</h1><p class="lead">Designs you save are kept on this device. Send the list to us on WhatsApp and our team will share details.</p>
<ul class="pgrid" role="list" data-wl></ul><div data-wl-empty hidden>${emptyBox("Nothing saved yet.", "Tap the heart on any design or gallery image to save it here.", `<a class="btn btn--rose" href="/gallery">Browse the gallery ${ico.arrow}</a>`)}</div>
<div class="hero__cta" data-wl-act hidden><a class="btn btn--rose" data-wl-wa href="#" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Send list on WhatsApp</span></a><button type="button" class="btn btn--line" data-wl-clear>Clear list</button></div></div></section>
<script type="application/json" id="wl-data">${JSON.stringify({ p: data, g: gal, wa: S().whatsapp, site: SITE }).replace(/</g, "\\u003c")}</script>`;
  return page({ title: "Saved Designs | JAUHARI Jewellery", desc: "Your saved JAUHARI designs.", path: "/wishlist", page: "wishlist", body, crumb, noindex: true });
}
// ---------- Legal drafts ----------
const LEGAL = {
  "privacy-policy": ["Privacy Policy", [
    ["Who we are", `This website is operated by ${FACTS.company} (“JAUHARI”, “we”), Tolichowki, Hyderabad, Telangana.`],
    ["Information we collect", "When you submit a quotation request, appointment request, contact form or feedback, we collect the details you provide — such as your name, mobile and WhatsApp number, email, jewellery requirement, budget, occasion, preferred dates and any reference images you upload."],
    ["How we use it", "We use this information only to respond to your enquiry, prepare quotations, schedule showroom appointments and, with your consent, publish testimonials. We do not sell your personal information."],
    ["WhatsApp and phone", "If you contact us on WhatsApp or by phone, your conversation is handled by our team through those services and is subject to their own privacy terms."],
    ["Cookies and analytics", "Analytics and advertising tools (such as Google Analytics or Meta Pixel), if enabled, load only after you accept cookies. You can decline and the website will continue to work."],
    ["Storage and security", "Enquiries and uploads are stored securely with restricted, role-based staff access and are retained only as long as needed for business and legal purposes."],
    ["Your choices", "You can ask us to access, correct or delete your information, or withdraw consent for a published testimonial, by contacting us at the email or phone number on our Contact page."],
  ]],
  "terms-and-conditions": ["Terms & Conditions", [
    ["Use of this website", "This website provides information about JAUHARI’s jewellery collections and services. Content is provided for general information and may change without notice."],
    ["Images and designs", "Some images on this website are illustrative samples and do not represent actual available stock. Designs, colours and finishes may vary."],
    ["Prices and availability", "Prices are not displayed unless confirmed. Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components on the date of purchase. Availability is subject to stock."],
    ["Offers", "Offers and campaigns are subject to their published terms, validity dates and applicable collections, and may be modified or withdrawn by the management."],
    ["No online payments", "This website does not accept online payments or digital gold purchases. All purchases are completed at our showroom."],
    ["Intellectual property", "The JAUHARI name, logo and original website content belong to " + FACTS.company + ". Stock photographs are used under their respective licences."],
    ["Governing law", "These terms are governed by the laws of India, with jurisdiction in Hyderabad, Telangana."],
  ]],
  "exchange-buyback-policy": ["Exchange & Buyback Policy", [
    ["Overview", "JAUHARI offers exchange and buyback options on eligible jewellery, subject to the terms approved by the management and shared at the showroom."],
    ["Eligibility", "Exchange and buyback are subject to the original invoice, inspection and testing of the jewellery, and verification of purity and weight at the showroom."],
    ["Valuation", "Value is calculated on the prevailing gold or metal rate on the day of exchange or buyback, after applicable deductions. Making charges, stone charges and taxes may not be refundable."],
    ["Stones and diamonds", "Diamonds, precious stones and other components are valued separately as per the showroom’s policy."],
    ["Changes", "This policy may be updated. The version applicable on the date of the transaction will apply."],
  ]],
  "quotation-disclaimer": ["Quotation Disclaimer", [
    ["Indicative quotations", "Quotations shared through this website, WhatsApp or email are indicative and based on the information available at the time."],
    ["Price components", "Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components, including stone and diamond values where applicable."],
    ["Validity", "Each quotation is valid only for the period mentioned on it. Metal rates may change daily and the final price is determined on the date of purchase."],
    ["Reference images", "Designs made from reference images may differ in weight, finish and detailing from the reference."],
    ["Not an invoice", "A quotation is not an invoice or an offer to sell and does not reserve stock."],
  ]],
};
export function legal(slug) {
  const L = LEGAL[slug]; if (!L) return null;
  const [t, parts] = L, crumb = [HOME, [t, "/" + slug]];
  const body = `<section class="sec sec--pearl legal"><div class="wrap">${crumbs(crumb)}<p class="draft">Draft – to be approved by ${FACTS.company}</p><h1 class="h2">${t.replace("&", "&amp;")}</h1>
<div class="prose">${parts.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}<p class="fine">Questions? Contact us at <a href="mailto:${esc(S().email)}">${esc(S().email)}</a> or ${esc(S().mobile)}.</p></div></div></section>`;
  return page({ title: `${t} | JAUHARI Jewellery`, desc: `${t} for the JAUHARI Jewellery website (${FACTS.company}). Draft – to be approved.`, path: "/" + slug, page: "legal", body, crumb });
}
export const LEGAL_SLUGS = Object.keys(LEGAL);
// ---------- 404 ----------
export function notFound() {
  const body = `<section class="sec sec--onyx nf__m"><div class="wrap">${facet("nf__f")}<p class="eyebrow">404</p><h1 class="h2">This page could not be found</h1><p class="lead">The page you are looking for may have moved. Explore our collections or talk to us on WhatsApp.</p><div class="hero__cta"><a class="btn btn--rose" href="/">Back to home</a><a class="btn btn--line" href="/collections">Collections</a>${waBtn(WA.general, "WhatsApp us", "btn--ghost")}</div></div></section>`;
  return layout({ title: "Page not found | JAUHARI Jewellery", desc: "Page not found.", path: "/404", page: "nf", body, noindex: true, bodyCls: "nf" });
}
