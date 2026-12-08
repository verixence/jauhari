# JAUHARI Jewellery — website (phase 1: homepage for approval)

Static site + one consolidated serverless function (`api/index.js`, Vercel Hobby limit).

- `src/content.mjs` — all copy & data (banners, collections, signature collections, sample new arrivals, WhatsApp templates, gold-rate slots, offers).
- `src/pages.mjs` — HTML templates · `src/css/site.css` · `src/js/site.js` (UI, tracking, hero) · `src/js/hero.js` (hero slideshow, parallax; no libraries) · `src/js/motion.js` (Lenis + GSAP ScrollTrigger, lazy-loaded after idle).
- `npm run build` → `index.html`, `404.html`, `assets/`, `sitemap.xml`, `robots.txt`, icons, `og-image.jpg` (committed; Vercel serves them as-is).
- `npm run images` rebuilds `media/img`, and `node scripts/hero.mjs` rebuilds `media/hero` (hero slides: AVIF/WebP, landscape + 3:4 phone crops) from originals kept outside the repo (`../stock2/orig`, `../stock3/orig`).
- `npm run dev` (port 4788) · `npm test` (WebKit iPhone + Chromium desktop checks).

Fallbacks: `?lite=1` (also auto on Save-Data / 2G / ≤2 GB RAM / ≤2 cores: single still slide, no motion), reduced motion (no Ken Burns, shimmer or autoplay), JavaScript off (slide 1 only).

Indexing: the homepage is `noindex` while it is a preview (the client's live site is www.jauhari.co.in). Build with `INDEX=1` at launch.

Phase 2: pages for each nav item, collections/design pages, gallery, quotation & appointment storage, offers/campaign landing pages, gold-rate admin, PIN admin (private Vercel Blob), analytics with consent.
