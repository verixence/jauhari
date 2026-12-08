# JAUHARI Jewellery — website (phase 1: homepage for approval)

Static site + one consolidated serverless function (`api/index.js`, Vercel Hobby limit).

- `src/content.mjs` — all copy & data (banners, collections, signature collections, sample new arrivals, WhatsApp templates, gold-rate slots, offers).
- `src/pages.mjs` — HTML templates · `src/css/site.css` · `src/js/site.js` (Lenis, GSAP ScrollTrigger, UI) · `src/js/hero3d.js` (three.js ring, lazy-loaded chunk).
- `npm run build` → `index.html`, `404.html`, `assets/`, `sitemap.xml`, `robots.txt`, icons, `og-image.jpg` (committed; Vercel serves them as-is).
- `npm run images` rebuilds `media/img` from originals kept outside the repo (`../stock/orig`). `node tests/poster.mjs` re-renders the hero poster from the live 3D scene.
- `npm run dev` (port 4788) · `npm test` (WebKit iPhone + Chromium desktop checks).

Fallbacks: `?lite=1` (also auto on Save-Data / 2G / ≤2 GB RAM / ≤2 cores), `?nogl=1` (no WebGL), reduced motion, WebGL context-loss → poster.

Indexing: the homepage is `noindex` while it is a preview (the client's live site is www.jauhari.co.in). Build with `INDEX=1` at launch.

Phase 2: pages for each nav item, collections/design pages, gallery, quotation & appointment storage, offers/campaign landing pages, gold-rate admin, PIN admin (private Vercel Blob), analytics with consent.
