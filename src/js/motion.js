// Scroll-driven motion below the hero (loaded after the page is idle): Lenis smooth scroll, GSAP ScrollTrigger.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
const D = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const FINE = matchMedia("(pointer: fine)").matches;
function splitWords(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) frag.append(" "); else { const o = document.createElement("span"); o.className = "w"; const i = document.createElement("span"); i.textContent = w; o.append(i); frag.append(o); } }); c.replaceWith(frag); } else walk(c); } };
  walk(el);
}
export function initMotion(S) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  S.lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  D.classList.add("anim");
  // hero: copy and rail drift away, photograph parallaxes slower than the page
  if ($("[data-hero]")) gsap.timeline({ scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } })
    .to("[data-hmw]", { yPercent: 14, ease: "none" }, 0)
    .to(".hero__in", { y: -70, autoAlpha: 0, ease: "power1.in" }, 0)
    .to(".hero__rail", { autoAlpha: 0, ease: "none", duration: 0.5 }, 0);
  // headings + fades + cards
  $$("[data-split]").forEach((h) => { splitWords(h); gsap.from($$(".w > span", h), { yPercent: 120, rotate: 4, duration: 1.2, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: h, start: "top 88%", once: true } }); });
  $$("[data-fade]").forEach((e) => gsap.from(e, { y: 30, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: e, start: "top 90%", once: true } }));
  ScrollTrigger.batch("[data-card]", { start: "top 92%", once: true, onEnter: (els) => gsap.from(els, { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.07 }) });
  // 3D collection carousel (CSS 3D cylinder driven by scroll)
  const ring = $("[data-car-ring]"), cards = $$("[data-cc]"), prog = $("[data-car-prog]");
  if (ring && cards.length) {
  const N = cards.length, step = 360 / N, car = { r: 0 };
  const paintCar = () => {
    ring.style.transform = `translateZ(calc(var(--rad) * -1)) rotateY(${car.r}deg)`;
    cards.forEach((c, i) => { const a = ((i * step + car.r) % 360 + 540) % 360 - 180, k = Math.max(0, 1 - Math.abs(a) / 100); c.style.filter = `brightness(${0.35 + 0.65 * k})`; c.style.zIndex = Math.round(k * 10); c.inert = Math.abs(a) > 70; });
  };
  gsap.to(car, { r: -step * (N - 1), ease: "none", onUpdate: paintCar, scrollTrigger: { trigger: "[data-car]", start: "top top", end: "bottom bottom", scrub: 0.8, onUpdate: (st) => (prog.style.transform = `scaleX(${st.progress})`) } });
  paintCar();
  gsap.fromTo("[data-car-stage]", { rotateX: 14, y: 80, autoAlpha: 0 }, { rotateX: 0, y: 0, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: "[data-car]", start: "top 80%", end: "top top", scrub: true } });
  }
  // cinematic heritage reveal
  if ($("[data-rev]")) gsap.timeline({ scrollTrigger: { trigger: "[data-rev]", start: "top top", end: "bottom bottom", scrub: 0.6 } })
    .fromTo("[data-rev-media]", { clipPath: "inset(22% 28% 22% 28% round 240px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 0.45 }, 0)
    .fromTo("[data-rev-media] img", { scale: 1.35 }, { scale: 1, ease: "none", duration: 1 }, 0)
    .fromTo("[data-rev-y1]", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 0.9, scale: 1, duration: 0.15 }, 0.05)
    .to("[data-rev-y1]", { autoAlpha: 0, yPercent: -30, duration: 0.12 }, 0.3)
    .fromTo("[data-rev-y2]", { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 0.9, yPercent: 0, duration: 0.12 }, 0.32)
    .to("[data-rev-y2]", { autoAlpha: 0, duration: 0.1 }, 0.52)
    .from("[data-rev-copy] > *", { y: 60, autoAlpha: 0, stagger: 0.04, duration: 0.2, ease: "power3.out" }, 0.55);
  // depth cards: scroll parallax + pointer tilt
  $$("[data-dc]").forEach((dc) => {
    const card = $(".dc__card", dc), img = $(".dc__img .pic img", dc);
    gsap.fromTo(card, { rotateX: 16, y: 90, autoAlpha: 0 }, { rotateX: 0, y: 0, autoAlpha: 1, ease: "power3.out", duration: 1.3, scrollTrigger: { trigger: dc, start: "top 92%", once: true } });
    if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: dc, start: "top bottom", end: "bottom top", scrub: true } });
    if (FINE) {
      dc.addEventListener("pointermove", (e) => { const r = dc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateZ(10px)`; });
      dc.addEventListener("pointerleave", () => (card.style.transform = ""));
    }
  });
  // new arrivals: velocity-driven 3D lean
  const nacs = $$("[data-nac] .nac__img"); let vel = 0, skewed = false;
  lenis.on("scroll", (l) => { vel = l.velocity; });
  gsap.ticker.add(() => { vel *= 0.9; const v = Math.max(-12, Math.min(12, vel * 0.6)); if (Math.abs(v) > 0.05) { skewed = true; nacs.forEach((n) => (n.style.transform = `perspective(900px) rotateY(${v}deg)`)); } else if (skewed) { skewed = false; nacs.forEach((n) => (n.style.transform = "")); } });
  // inner page hero: photograph drifts slower than the page
  if ($(".phero")) gsap.timeline({ scrollTrigger: { trigger: ".phero", start: "top top", end: "bottom top", scrub: true } }).to(".phero__media", { yPercent: 12, ease: "none" }, 0).to(".phero__in", { y: -50, autoAlpha: 0.2, ease: "none" }, 0);
  // gallery parallax
  $$("[data-par]").forEach((el) => gsap.to(el, { yPercent: +el.dataset.par * -100, ease: "none", scrollTrigger: { trigger: el.closest(".gal") || el, start: "top bottom", end: "bottom top", scrub: true } }));
  ScrollTrigger.refresh();
}
