import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);
const D = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const LITE = D.classList.contains("lite"), RM = D.classList.contains("rm"), POSTER = Q.has("poster");
const MOTION = !LITE && !RM;
$$("[data-year]").forEach((e) => (e.textContent = new Date().getFullYear()));

// ---------- smooth scroll ----------
let lenis = null;
if (MOTION && !POSTER) {
  lenis = new Lenis({ duration: 1.1, smoothWheel: true, anchors: { offset: -70 } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const goTo = (hash) => { const el = hash === "#top" ? D : $(hash); if (!el) return; if (lenis) lenis.scrollTo(hash === "#top" ? 0 : el, { offset: -70 }); else (hash === "#top" ? scrollTo({ top: 0 }) : el.scrollIntoView({ behavior: RM ? "auto" : "smooth" })); };

// ---------- header / menu ----------
const hdr = $("[data-hdr]"), menu = $("[data-menu]"), mbtn = $("[data-menu-btn]");
const onScroll = () => hdr.classList.toggle("is-solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const setMenu = (open) => {
  mbtn.setAttribute("aria-expanded", String(open)); D.classList.toggle("menu-open", open);
  if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); lenis?.stop(); $("a", menu)?.focus({ preventScroll: true }); }
  else { menu.classList.remove("is-open"); lenis?.start(); setTimeout(() => { if (!menu.classList.contains("is-open")) menu.hidden = true; }, 450); }
};
mbtn.addEventListener("click", () => setMenu(mbtn.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => { if (e.key === "Escape" && D.classList.contains("menu-open")) { setMenu(false); mbtn.focus(); } });
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const h = a.getAttribute("href"); if (h.length < 2) return;
  e.preventDefault(); if (D.classList.contains("menu-open")) setMenu(false); goTo(h); history.replaceState(null, "", h === "#top" ? location.pathname : h);
});
// light event hooks for future analytics (GA4 / Meta Pixel wired in phase 2)
document.addEventListener("click", (e) => { const t = e.target.closest("[data-track]"); if (t) (window.dataLayer = window.dataLayer || []).push({ event: t.dataset.track + "_click", label: t.textContent.trim().slice(0, 60) }); });

// ---------- new arrivals carousel + details dialog ----------
const track = $("[data-na-track]");
$$("[data-na]").forEach((b) => b.addEventListener("click", () => { const c = track.firstElementChild; track.scrollBy({ left: (+b.dataset.na) * (c.getBoundingClientRect().width + 20), behavior: RM ? "auto" : "smooth" }); }));
const NA = JSON.parse($("#na-data").textContent), dlg = $("[data-dlg]");
$$("[data-view]").forEach((b) => b.addEventListener("click", () => {
  const p = NA.find((x) => x.id === b.dataset.view); if (!p) return;
  $("[data-dlg-img]", dlg).innerHTML = `<img src="${p.src}" alt="${p.name} — sample design image"><span class="chip-sample">Sample image</span>`;
  $("[data-dlg-t]", dlg).textContent = p.name;
  $("[data-dlg-meta]", dlg).innerHTML = `<span>${p.cat}</span><span>Ref. ${p.id}</span>`;
  $("[data-dlg-wa]", dlg).href = p.wa;
  lenis?.stop(); dlg.showModal();
}));
dlg.addEventListener("close", () => lenis?.start());
dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-dlg-close]")) dlg.close(); });

// ---------- appointment request → WhatsApp (stored server-side in phase 2) ----------
const book = $("[data-book]");
const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
book.date.min = today.toISOString().slice(0, 10);
book.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = book, err = $("[data-book-err]", f);
  const bad = [...f.elements].find((x) => x.willValidate && !x.checkValidity());
  if (bad) { err.textContent = "Please fill in: " + bad.closest("label").querySelector("span").textContent.toLowerCase() + "."; bad.focus(); return; }
  err.textContent = "";
  const msg = `Hello Jauhari Jewellery, I would like to schedule a showroom visit.\n\nName: ${f.name.value.trim()}\nPreferred Date: ${f.date.value}\nPreferred Time: ${f.time.value}\nJewellery Requirement: ${[f.type.value, f.req.value.trim()].filter(Boolean).join(" — ")}\n\nKindly confirm my appointment.`;
  (window.dataLayer = window.dataLayer || []).push({ event: "appointment_request" });
  window.open(`https://wa.me/917674843137?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

// ---------- map facade ----------
$("[data-map-load]")?.addEventListener("click", (e) => {
  const box = e.currentTarget.closest("[data-map]");
  box.innerHTML = `<iframe title="JAUHARI showroom location on Google Maps" src="https://www.google.com/maps?q=${encodeURIComponent("JAUHARI Jewellery, 7 Tombs Road, Tolichowki, Hyderabad 500008")}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
});

// ---------- cinematic reveals ----------
function splitWords(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) frag.append(" "); else { const o = document.createElement("span"); o.className = "w"; const i = document.createElement("span"); i.textContent = w; o.append(i); frag.append(o); } }); c.replaceWith(frag); } else walk(c); } };
  walk(el);
}
if (MOTION && !POSTER) {
  D.classList.add("anim"); D.classList.remove("pre");
  // hero intro
  gsap.timeline({ delay: 0.15 })
    .from(".hero__t .ln > span", { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.12 })
    .from(".hero [data-fade]", { y: 24, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, "-=0.9")
    .from(".hdr", { y: -30, autoAlpha: 0, duration: 0.9, ease: "power3.out" }, "<");
  gsap.to(".hero__copy", { yPercent: -18, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  $$("[data-split]").forEach((h) => { splitWords(h); gsap.from($$(".w > span", h), { yPercent: 115, rotate: 3, duration: 1.15, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: h, start: "top 88%", once: true } }); });
  $$("[data-fade]").filter((e) => !e.closest(".hero")).forEach((e) => gsap.from(e, { y: 28, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: e, start: "top 90%", once: true } }));
  ScrollTrigger.batch("[data-card]", { start: "top 92%", once: true, onEnter: (els) => gsap.from(els, { y: 50, autoAlpha: 0, duration: 1.1, ease: "power3.out", stagger: 0.08 }) });
  $$("[data-imgrev]").forEach((w) => { const img = $("img", w); gsap.fromTo(w, { clipPath: "inset(12% 8% 12% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", duration: 1.4, scrollTrigger: { trigger: w, start: "top 90%", once: true } }); gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "power2.out", duration: 1.8, scrollTrigger: { trigger: w, start: "top 90%", once: true } }); });
  // timeline line draw
  gsap.fromTo(".tl__line > i", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".heritage", start: "top 70%", end: "center 45%", scrub: true } });
  // signature stack: desktop sticky panels recede as the next arrives
  ScrollTrigger.matchMedia({
    "(min-width: 900px)": () => { const ps = $$("[data-sig]"); ps.slice(0, -1).forEach((p, i) => gsap.to($(".sigp__in", p), { scale: 0.9, autoAlpha: 0.35, ease: "none", scrollTrigger: { trigger: ps[i + 1], start: "top bottom", end: "top 15%", scrub: true } })); },
  });
  // gallery parallax
  $$("[data-par]").forEach((el) => gsap.to(el, { yPercent: +el.dataset.par * -100, ease: "none", scrollTrigger: { trigger: ".gal", start: "top bottom", end: "bottom top", scrub: true } }));
}

// ---------- 3D hero ----------
const canvas = $("[data-gl]"), stage = $("[data-stage]");
const glOK = () => { if (Q.has("nogl")) return false; try { const c = document.createElement("canvas"); return !!(window.WebGL2RenderingContext && c.getContext("webgl2")) || !!c.getContext("webgl"); } catch { return false; } };
let hero = null;
async function boot3d(cv) {
  const { initHero } = await import("./hero3d.js");
  hero = await initHero({
    canvas: cv, stage, reduced: RM, poster: POSTER,
    onFirstFrame: () => { D.classList.add("gl-on"); if (POSTER) window.__posterReady = true; },
    onLost: () => {
      D.classList.remove("gl-on"); D.classList.add("gl-lost"); hero = null;
      cv.addEventListener("webglcontextrestored", () => { const n = cv.cloneNode(); cv.replaceWith(n); boot3d(n); }, { once: true });
    },
  });
  if (!RM && !POSTER) {
    gsap.to(hero.S, { intro: 1, duration: 2.6, ease: "power2.inOut", delay: 0.2, onUpdate: () => hero?.kick() });
    ScrollTrigger.create({ trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6, onUpdate: (st) => hero?.setScroll(st.progress) });
    const io = new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? hero?.start() : hero?.stop()));
    io.observe($(".hero"));
    document.addEventListener("visibilitychange", () => (document.hidden ? hero?.stop() : hero?.start()));
  } else hero.kick();
}
if (!LITE && glOK()) {
  const go = () => boot3d(canvas).catch(() => { D.classList.remove("gl-on"); D.classList.add("gl-lost"); });
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 900 }) : setTimeout(go, 120));
  if (POSTER) go(); else if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true });
} else D.classList.add("gl-off", "gl-lost");
if (POSTER) D.classList.add("poster-mode");
