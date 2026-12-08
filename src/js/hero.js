// Hero slideshow: crossfading Ken Burns slides (CSS), soft mask transition, progress lines, pointer + gyro parallax.
// Slide 1 is in the HTML (LCP). Slides 2–4 sit in a <template> and are only fetched after the first paint.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, "0");
export function initHero({ lite, rm }) {
  const hero = $("[data-hero]"); if (!hero) return;
  const media = $("[data-hmedia]"), tpl = $("[data-hs-tpl]"), btns = $$("[data-hgo]", hero), now = $("[data-hnow]", hero), cap = $("[data-hcap]", hero), pause = $("[data-hpause]", hero), hp = $("[data-hp]", hero);
  const N = btns.length; let slides = [$(".hs", media)], cur = 0, loading = null, userPaused = false, tm = 0;
  const load = () => loading || (loading = new Promise((res) => {
    const frag = tpl.content.cloneNode(true);
    $$("img", frag).forEach((i) => (i.loading = "eager"));
    media.append(frag); slides = $$(".hs", media);
    Promise.all($$("img", media).slice(1).map((i) => (i.decode ? i.decode().catch(() => {}) : 0))).then(res);
  }));
  const go = (n) => {
    n = (n + N) % N; if (n === cur || slides.length < N) return;
    const from = slides[cur], to = slides[n];
    slides.forEach((s) => { if (s !== from && s !== to) s.classList.remove("is-on", "is-out", "is-in"); });
    from.classList.remove("is-on"); from.classList.add("is-out");
    to.classList.remove("is-out"); to.classList.add("is-on"); if (!rm) to.classList.add("is-in");
    btns.forEach((b, i) => { b.classList.toggle("is-on", i === n); b.setAttribute("aria-current", i === n ? "true" : "false"); });
    now.textContent = pad(n + 1); cap.textContent = btns[n].dataset.label; cur = n;
    clearTimeout(tm); tm = setTimeout(() => { from.classList.remove("is-out"); to.classList.remove("is-in"); }, rm ? 600 : 2000);
  };
  if (!lite) {
    const start = () => load().then(() => { if (!rm) hero.classList.add("is-play"); });
    const later = () => setTimeout(start, 900);
    if (document.readyState === "complete") later(); else addEventListener("load", later, { once: true });
    btns.forEach((b, i) => b.addEventListener("click", () => load().then(() => go(i))));
    hp.addEventListener("animationend", (e) => { if (e.animationName === "hpfill" && !userPaused) go(cur + 1); });
    pause.addEventListener("click", () => {
      userPaused = !userPaused; hero.classList.toggle("is-paused", userPaused);
      pause.setAttribute("aria-pressed", String(userPaused)); pause.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
    });
    let x0 = 0, y0 = 0;
    hero.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener("touchend", (e) => { const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) load().then(() => go(cur + (dx < 0 ? 1 : -1))); }, { passive: true });
  }
  // keep the slideshow still while off-screen / tab hidden
  let vis = true; const hold = () => hero.classList.toggle("is-hold", !vis || document.hidden);
  new IntersectionObserver(([en]) => { vis = en.isIntersecting; hold(); }).observe(hero);
  document.addEventListener("visibilitychange", hold);
  // depth: pointer parallax (desktop) / gyro (Android, no permission prompt; skipped on iOS, which requires one)
  if (!rm && !lite) {
    const layers = [$("[data-hmedia]", hero), $("[data-hdeco]", hero)];
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      for (const l of layers) { l.style.setProperty("--px", x.toFixed(3)); l.style.setProperty("--py", y.toFixed(3)); }
      raf = Math.abs(tx - x) > 0.003 || Math.abs(ty - y) > 0.003 ? requestAnimationFrame(tick) : 0;
    };
    const aim = (a, b) => { tx = Math.max(-1, Math.min(1, a)); ty = Math.max(-1, Math.min(1, b)); if (!raf && vis) raf = requestAnimationFrame(tick); };
    if (matchMedia("(pointer: fine)").matches) {
      hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); aim(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2); }, { passive: true });
      hero.addEventListener("pointerleave", () => aim(0, 0));
    } else if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== "function") {
      addEventListener("deviceorientation", (e) => { if (e.gamma == null || e.beta == null) return; aim(e.gamma / 24, (e.beta - 55) / 24); }, { passive: true });
    }
  }
}
