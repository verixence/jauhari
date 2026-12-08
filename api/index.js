// Single consolidated serverless function (Vercel Hobby limit). Routed via vercel.json: /api/:path* -> /api/index?r=:path*
// Phase 2 adds: content (banners/offers/gold rates/products from a private Vercel Blob store), enquiries, appointments,
// quotations and a PIN admin with an httpOnly signed session.
const ROUTES = {
  health: async () => ({ ok: true, service: "jauhari", phase: 1 }),
};
export default async function handler(req, res) {
  const url = new URL(req.url, "http://x");
  const r = (url.searchParams.get("r") || "").replace(/^\/+|\/+$/g, "");
  const fn = ROUTES[r];
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (!fn) { res.statusCode = 404; return res.end(JSON.stringify({ ok: false, error: "not_found" })); }
  try { res.end(JSON.stringify(await fn(req, url))); }
  catch (e) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, error: "server_error" })); }
}
