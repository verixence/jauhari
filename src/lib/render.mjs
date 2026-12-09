// Page router: path → HTML. Content is injected per request.
import { X, SITE, cats, prods, activeOffers, prodUrl } from "./r-core.mjs";
import { home } from "./r-home.mjs";
import * as P from "./r-pages.mjs";
const V = process.env.ASSET_V || "dev";
const STATIC = { "/": home, "/our-story": P.story, "/collections": P.collectionsIndex, "/bridal-jewellery": P.bridal, "/gallery": P.gallery, "/new-arrivals": P.newArrivals, "/offers": P.offers, "/testimonials": P.testimonials, "/visit-our-showroom": P.showroom, "/contact": P.contact, "/gold-rates": P.goldRates, "/request-quotation": P.quote, "/wishlist": P.wishlist };
export function renderPage(content, p, q = {}, { admin = null } = {}) {
  X.C = content; X.path = p; X.admin = admin;
  let html = null, m;
  try {
    if (STATIC[p]) html = STATIC[p](q);
    else if ((m = p.match(/^\/collections\/([a-z0-9-]+)$/))) html = P.category(m[1], q);
    else if ((m = p.match(/^\/designs\/([A-Za-z0-9_-]+)$/))) html = P.design(decodeURIComponent(m[1]));
    else if ((m = p.match(/^\/offers\/([a-z0-9-]+)$/))) html = P.offer(m[1]);
    else if (P.LEGAL_SLUGS.includes(p.slice(1))) html = P.legal(p.slice(1));
  } catch (e) { console.error("render", p, e); throw e; }
  const status = html ? 200 : 404;
  if (!html) { X.path = "/404"; html = P.notFound(); }
  return { status, html: html.replaceAll("__V__", V) };
}
export function sitemap(content) {
  X.C = content;
  const d = new Date().toISOString().slice(0, 10);
  const urls = [["/", "1.0"], ...["/collections", "/bridal-jewellery", "/gallery", "/new-arrivals", "/visit-our-showroom", "/contact"].map((u) => [u, "0.9"]), ...["/our-story", "/offers", "/testimonials", "/gold-rates", "/request-quotation"].map((u) => [u, "0.7"]),
    ...cats().map((c) => ["/collections/" + c.slug, "0.8"]), ...prods().map((p) => [prodUrl(p), "0.6"]), ...activeOffers().map((o) => ["/offers/" + o.slug, "0.6"]), ...P.LEGAL_SLUGS.map((s) => ["/" + s, "0.3"])];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, pr]) => `  <url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`;
}
