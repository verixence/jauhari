// Local stand-in for Vercel: static files first (cleanUrls), then the same rewrites as vercel.json → api/index.js. Use STORE=fs.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
process.chdir(root);
process.env.STORE = process.env.STORE || "fs"; // local dev/tests default to filesystem storage
const { default: handler } = await import("../api/index.js");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".xml": "application/xml", ".txt": "text/plain", ".avif": "image/avif", ".webp": "image/webp", ".json": "application/json" };
const port = +process.env.PORT || 4788;
const fileFor = (p) => { if (p.includes("..") || p.startsWith("/api/") || p.startsWith("/src/") || p.startsWith("/tests/") || p.startsWith("/node_modules/") || p.startsWith("/.data")) return null; const f = path.join(root, decodeURIComponent(p)); if (fs.existsSync(f) && fs.statSync(f).isFile()) return f; if (fs.existsSync(f + ".html")) return f + ".html"; return null; };
http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  const f = u.pathname !== "/" && fileFor(u.pathname);
  if (f) { res.setHeader("Content-Type", types[path.extname(f)] || "application/octet-stream"); return fs.createReadStream(f).pipe(res); }
  const qs = u.search ? "&" + u.search.slice(1) : "";
  let m;
  if ((m = u.pathname.match(/^\/api\/(.+)$/))) req.url = `/api/index?r=${m[1]}${qs}`;
  else if ((m = u.pathname.match(/^\/u\/([^/]+)$/))) req.url = `/api/index?r=u&f=${m[1]}${qs}`;
  else if (u.pathname === "/sitemap.xml") req.url = `/api/index?r=sitemap`;
  else req.url = `/api/index?r=page&p=${encodeURIComponent(u.pathname)}${qs}`;
  handler(req, res);
}).listen(port, () => console.log("http://localhost:" + port));
