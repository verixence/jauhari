import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);
const D = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const LITE = D.classList.contains("lite"), RM = D.classList.contains("rm"), POSTER = Q.has("poster");
const MOTION = !LITE && !RM;
const FINE = matchMedia("(pointer: fine)").matches;
$$("[data-year]").forEach((e) => (e.textContent = new Date().getFullYear()));

// ---------- smooth scroll ----------
let lenis = null;
if (MOTION && !POSTER) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const goTo = (hash) => { const el = hash === "#top" ? null : $(hash); if (hash !== "#top" && !el) return; if (lenis) lenis.scrollTo(el || 0, { offset: el ? -70 : 0, duration: 1.6 }); else if (el) el.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); else scrollTo({ top: 0 }); };

// ---------- header / menu ----------
const hdr = $("[data-hdr]"), menu = $("[data-menu]"), mbtn = $("[data-menu-btn]");
const onScroll = () => hdr.classList.toggle("is-solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const setMenu = (open) => {
  mbtn.setAttribute("aria-expanded", String(open)); D.classList.toggle("menu-open", open);
  if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); lenis?.stop(); $("a", menu)?.focus({ preventScroll: true }); }
  else { menu.classList.remove("is-open"); lenis?.start(); setTimeout(() => { if (!menu.classList.contains("is-open")) menu.hidden = true; }, 600); }
};
mbtn.addEventListener("click", () => setMenu(mbtn.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => { if (e.key === "Escape" && D.classList.contains("menu-open")) { setMenu(false); mbtn.focus(); } });
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const h = a.getAttribute("href"); if (h.length < 2) return;
  e.preventDefault(); if (D.classList.contains("menu-open")) setMenu(false); goTo(h); history.replaceState(null, "", h === "#top" ? location.pathname : h);
});
document.addEventListener("click", (e) => { const t = e.target.closest("[data-track]"); if (t) (window.dataLayer = window.dataLayer || []).push({ event: t.dataset.track + "_click", label: t.textContent.trim().slice(0, 60) }); });

// ---------- new arrivals + dialog ----------
const track = $("[data-na-track]");
$$("[data-na]").forEach((b) => b.addEventListener("click", () => { const c = track.firstElementChild; track.scrollBy({ left: (+b.dataset.na) * (c.getBoundingClientRect().width + 22), behavior: RM ? "auto" : "smooth" }); }));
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

// ---------- appointment request → WhatsApp ----------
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
$("[data-map-load]")?.addEventListener("click", (e) => {
  const box = e.currentTarget.closest("[data-map]");
  box.innerHTML = `<iframe title="JAUHARI showroom location on Google Maps" src="https://www.google.com/maps?q=${encodeURIComponent("JAUHARI Jewellery, 7 Tombs Road, Tolichowki, Hyderabad 500008")}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
});

// ---------- motion ----------
function splitWords(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) frag.append(" "); else { const o = document.createElement("span"); o.className = "w"; const i = document.createElement("span"); i.textContent = w; o.append(i); frag.append(o); } }); c.replaceWith(frag); } else walk(c); } };
  walk(el);
}
let heroProgress = () => {};
if (MOTION && !POSTER) {
  D.classList.add("anim");
  // intro curtain → hero
  const cur = $("[data-curtain]");
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.fromTo(".curtain__w i", { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.05 })
    .fromTo(".curtain__t, .curtain__mark", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6 }, "-=0.5")
    .to(cur, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut", onStart: () => D.classList.remove("pre") }, "+=0.15")
    .from(".hero__t .ln > span", { yPercent: 115, duration: 1.3, stagger: 0.12 }, "-=0.55")
    .from(".hero [data-fade]", { y: 26, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, "-=1")
    .from(".hdr", { y: -30, autoAlpha: 0, duration: 0.9, ease: "power3.out" }, "<")
    .set(cur, { display: "none" });
  // hero scroll story: copy out, macro caption in/out
  ScrollTrigger.create({ trigger: "[data-hero]", start: "top top", end: "bottom bottom", scrub: true, onUpdate: (st) => heroProgress(st.progress),
    animation: gsap.timeline()
      .to("[data-hero-copy]", { autoAlpha: 0, y: -60, duration: 0.25, ease: "power2.in" }, 0)
      .to(".hero__scroll", { autoAlpha: 0, duration: 0.1 }, 0)
      .fromTo("[data-hero-macro]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.18 }, 0.36)
      .to("[data-hero-macro]", { autoAlpha: 0, y: -30, duration: 0.15 }, 0.72)
      .to(".hero__gl", { opacity: 0.25, duration: 0.15 }, 0.85) });
  // headings + fades + cards
  $$("[data-split]").forEach((h) => { splitWords(h); gsap.from($$(".w > span", h), { yPercent: 120, rotate: 4, duration: 1.2, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: h, start: "top 88%", once: true } }); });
  $$("[data-fade]").filter((e) => !e.closest(".hero")).forEach((e) => gsap.from(e, { y: 30, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: e, start: "top 90%", once: true } }));
  ScrollTrigger.batch("[data-card]", { start: "top 92%", once: true, onEnter: (els) => gsap.from(els, { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.07 }) });
  // 3D collection carousel (CSS 3D cylinder driven by scroll)
  const ring = $("[data-car-ring]"), cards = $$("[data-cc]"), prog = $("[data-car-prog]");
  const N = cards.length, step = 360 / N;
  const car = { r: 0 };
  const paintCar = () => {
    ring.style.transform = `translateZ(calc(var(--rad) * -1)) rotateY(${car.r}deg)`;
    cards.forEach((c, i) => { let a = ((i * step + car.r) % 360 + 540) % 360 - 180; const k = Math.max(0, 1 - Math.abs(a) / 100); c.style.filter = `brightness(${0.35 + 0.65 * k})`; c.style.zIndex = Math.round(k * 10); c.inert = Math.abs(a) > 70; });
  };
  gsap.to(car, { r: -step * (N - 1), ease: "none", onUpdate: paintCar, scrollTrigger: { trigger: "[data-car]", start: "top top", end: "bottom bottom", scrub: 0.8, onUpdate: (st) => (prog.style.transform = `scaleX(${st.progress})`) } });
  paintCar();
  gsap.fromTo("[data-car-stage]", { rotateX: 14, y: 80, autoAlpha: 0 }, { rotateX: 0, y: 0, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: "[data-car]", start: "top 80%", end: "top top", scrub: true } });
  // cinematic heritage reveal
  gsap.timeline({ scrollTrigger: { trigger: "[data-rev]", start: "top top", end: "bottom bottom", scrub: 0.6 } })
    .fromTo("[data-rev-media]", { clipPath: "inset(22% 28% 22% 28% round 240px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 0.45 }, 0)
    .fromTo("[data-rev-media] img", { scale: 1.35 }, { scale: 1, ease: "none", duration: 1 }, 0)
    .fromTo("[data-rev-y1]", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 0.9, scale: 1, duration: 0.15 }, 0.05)
    .to("[data-rev-y1]", { autoAlpha: 0, yPercent: -30, duration: 0.12 }, 0.3)
    .fromTo("[data-rev-y2]", { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 0.9, yPercent: 0, duration: 0.12 }, 0.32)
    .to("[data-rev-y2]", { autoAlpha: 0, duration: 0.1 }, 0.52)
    .from("[data-rev-copy] > *", { y: 60, autoAlpha: 0, stagger: 0.04, duration: 0.2, ease: "power3.out" }, 0.55);
  // depth cards: scroll parallax + pointer tilt
  $$("[data-dc]").forEach((dc, i) => {
    const card = $(".dc__card", dc), img = $(".dc__img .pic img", dc);
    gsap.fromTo(card, { rotateX: 16, y: 90, autoAlpha: 0 }, { rotateX: 0, y: 0, autoAlpha: 1, ease: "power3.out", duration: 1.3, scrollTrigger: { trigger: dc, start: "top 92%", once: true } });
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: dc, start: "top bottom", end: "bottom top", scrub: true } });
    if (FINE) {
      dc.addEventListener("pointermove", (e) => { const r = dc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateZ(10px)`; });
      dc.addEventListener("pointerleave", () => (card.style.transform = ""));
    }
  });
  // new arrivals: velocity-driven 3D skew
  const nacs = $$("[data-nac] .nac__img"); let vel = 0, skewed = false;
  lenis?.on("scroll", (l) => { vel = l.velocity; });
  gsap.ticker.add(() => { vel *= 0.9; const v = Math.max(-12, Math.min(12, vel * 0.6)); if (Math.abs(v) > 0.05) { skewed = true; nacs.forEach((n) => (n.style.transform = `perspective(900px) rotateY(${v}deg)`)); } else if (skewed) { skewed = false; nacs.forEach((n) => (n.style.transform = "")); } });
  // gallery parallax
  $$("[data-par]").forEach((el) => gsap.to(el, { yPercent: +el.dataset.par * -100, ease: "none", scrollTrigger: { trigger: ".gal", start: "top bottom", end: "bottom top", scrub: true } }));
  addEventListener("load", () => ScrollTrigger.refresh());
} else D.classList.remove("pre");

// ---------- 3D hero ----------
const canvas = $("[data-gl]"), stage = $("[data-stage]");
const glOK = () => { if (Q.has("nogl")) return false; try { const c = document.createElement("canvas"); return !!c.getContext("webgl2"); } catch { return false; } };
let hero = null;
async function boot3d(cv) {
  const { initHero } = await import("./hero3d.js");
  hero = await initHero({
    canvas: cv, stage, reduced: RM, poster: POSTER,
    onFirstFrame: () => { D.classList.add("gl-on"); if (POSTER) window.__posterReady = true; },
    onLost: () => {
      D.classList.remove("gl-on"); D.classList.add("gl-lost"); hero = null;
      cv.addEventListener("webglcontextrestored", () => { const n = cv.cloneNode(); cv.replaceWith(n); D.classList.remove("gl-lost"); boot3d(n); }, { once: true });
    },
  });
  if (!RM && !POSTER) {
    gsap.to(hero.S, { intro: 1, duration: 2.8, ease: "power2.inOut", delay: 0.3, onUpdate: () => hero?.kick() });
    heroProgress = (p) => hero?.setScroll(p);
    const io = new IntersectionObserver(([en]) => (en.isIntersecting && !document.hidden ? hero?.start() : hero?.stop()));
    io.observe($("[data-hero]"));
    document.addEventListener("visibilitychange", () => (document.hidden ? hero?.stop() : hero?.start()));
  } else hero.kick();
}
if (!LITE && glOK()) {
  const go = () => boot3d(canvas).catch((e) => { console.warn(e); D.classList.remove("gl-on"); D.classList.add("gl-lost"); });
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 900 }) : setTimeout(go, 120));
  if (POSTER) go(); else if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true });
} else D.classList.add("gl-off", "gl-lost");
if (POSTER) D.classList.add("poster-mode");
