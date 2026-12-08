import { initHero } from "./hero.js";
const D = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LITE = D.classList.contains("lite"), RM = D.classList.contains("rm");
const MOTION = !LITE && !RM;
const S = { lenis: null };
$$("[data-year]").forEach((e) => (e.textContent = new Date().getFullYear()));
const goTo = (hash) => {
  const el = hash === "#top" ? null : $(hash); if (hash !== "#top" && !el) return;
  if (S.lenis) S.lenis.scrollTo(el || 0, { offset: el ? -70 : 0, duration: 1.6 });
  else scrollTo({ top: el ? Math.max(0, el.getBoundingClientRect().top + scrollY - 70) : 0, behavior: RM ? "auto" : "smooth" });
};

// ---------- header / menu ----------
const hdr = $("[data-hdr]"), menu = $("[data-menu]"), mbtn = $("[data-menu-btn]");
const onScroll = () => hdr.classList.toggle("is-solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const setMenu = (open) => {
  mbtn.setAttribute("aria-expanded", String(open)); D.classList.toggle("menu-open", open);
  if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add("is-open")); S.lenis?.stop(); $("a", menu)?.focus({ preventScroll: true }); }
  else { menu.classList.remove("is-open"); S.lenis?.start(); setTimeout(() => { if (!menu.classList.contains("is-open")) menu.hidden = true; }, 600); }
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
  S.lenis?.stop(); dlg.showModal();
}));
dlg.addEventListener("close", () => S.lenis?.start());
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


// ---------- hero slideshow (CSS-driven, no libraries) ----------
initHero({ lite: LITE, rm: RM });

// ---------- scroll motion (GSAP + Lenis) loads after the page is idle ----------
if (MOTION) {
  const go = () => import("./motion.js").then((m) => m.initMotion(S)).catch((e) => { console.warn(e); D.classList.remove("mo", "anim"); });
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300));
  if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true });
}
