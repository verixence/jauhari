// Full-screen viewer for the gallery and design pages: filters, zoom & pan, swipe, keyboard, WhatsApp share, wishlist, deep links.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function initGallery(S) {
  const lb = $("[data-lb]"), G = JSON.parse($("#g-data").textContent), items = G.items;
  const img = $("[data-lb-img]", lb), stage = $("[data-lb-stage]", lb), count = $("[data-lb-count]", lb), sample = $("[data-lb-sample]", lb);
  const zBtn = $("[data-lb-zoom]", lb), wBtn = $("[data-lb-wish]", lb), waA = $("[data-lb-wa]", lb), linkB = $("[data-lb-link]", lb), qA = $("[data-lb-quote]", lb);
  const grid = $("[data-ggrid]");
  let list = items.map((_, i) => i), cur = 0, ret = null, zoom = false, px = 0, py = 0;
  const isGal = !!grid;
  const urlFor = (it) => `${G.site || location.origin}/gallery?i=${encodeURIComponent(it.id)}`;
  const setZoom = (z) => { zoom = z; px = py = 0; lb.classList.toggle("is-zoom", z); zBtn?.setAttribute("aria-pressed", String(z)); img.style.transform = z ? "scale(2.2)" : ""; };
  const show = (k) => {
    cur = (k + list.length) % list.length; const it = items[list[cur]]; setZoom(false);
    img.src = it.src; img.alt = it.t || (isGal ? "Jewellery design" : "Design photo") + (it.sample ? " — sample image" : "");
    count.textContent = `${cur + 1} / ${list.length}`; if (sample) sample.hidden = !it.sample;
    if (isGal) {
      const ref = it.d || it.id;
      wBtn.setAttribute("aria-pressed", String(window.__jhWish?.has(ref)));
      waA.href = `https://wa.me/?text=${encodeURIComponent("Look at this design from JAUHARI Jewellery, Hyderabad: " + urlFor(it))}`;
      qA.href = `/request-quotation?design=${encodeURIComponent(ref)}`;
      history.replaceState(null, "", "?i=" + encodeURIComponent(it.id));
      const n = items[list[(cur + 1) % list.length]]; if (n) new Image().src = n.src;
    }
  };
  const open = (idx, from) => { ret = from || document.activeElement; const k = list.indexOf(idx); show(k >= 0 ? k : 0); lb.hidden = false; document.documentElement.classList.add("lb-open"); S.lenis?.stop(); requestAnimationFrame(() => lb.classList.add("is-open")); $("[data-lb-close]", lb).focus({ preventScroll: true }); };
  const close = () => { lb.classList.remove("is-open"); lb.hidden = true; document.documentElement.classList.remove("lb-open"); S.lenis?.start(); setZoom(false); if (isGal) history.replaceState(null, "", location.pathname + (curFilter ? "?s=" + curFilter : "")); ret?.focus?.({ preventScroll: true }); };
  $("[data-lb-close]", lb).addEventListener("click", close);
  $("[data-lb-prev]", lb).addEventListener("click", () => show(cur - 1));
  $("[data-lb-next]", lb).addEventListener("click", () => show(cur + 1));
  zBtn?.addEventListener("click", () => setZoom(!zoom));
  img.addEventListener("dblclick", () => setZoom(!zoom));
  wBtn?.addEventListener("click", () => { const it = items[list[cur]]; const on = window.__jhWish?.toggle(it.d || it.id); wBtn.setAttribute("aria-pressed", String(!!on)); });
  linkB?.addEventListener("click", () => window.__jhShare?.("JAUHARI Jewellery design", urlFor(items[list[cur]])));
  lb.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    else if (e.key === "Tab") { const f = $$("button:not([hidden]), a[href]:not([hidden])", lb).filter((x) => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  // swipe / pan
  let sx = 0, sy = 0, down = false, moved = false;
  stage.addEventListener("pointerdown", (e) => { down = true; moved = false; sx = e.clientX; sy = e.clientY; stage.setPointerCapture?.(e.pointerId); });
  stage.addEventListener("pointermove", (e) => { if (!down || !zoom) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; sx = e.clientX; sy = e.clientY; px = Math.max(-40, Math.min(40, px + dx / 6)); py = Math.max(-40, Math.min(40, py + dy / 6)); img.style.transform = `scale(2.2) translate(${px}%, ${py}%)`; });
  stage.addEventListener("pointerup", (e) => { if (!down) return; down = false; if (zoom) { if (!moved && e.target === stage) close(); return; } const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1)); else if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && e.target === stage) close(); });
  stage.addEventListener("pointercancel", () => (down = false));
  // gallery: filters + open
  let curFilter = "";
  if (isGal) {
    const chips = $("[data-gchips]");
    const apply = (g) => { curFilter = g; $$(".chip", chips).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.g === g))); list = []; $$("[data-gi]", grid).forEach((li, i) => { const on = !g || li.dataset.sec === g; li.hidden = !on; if (on) list.push(i); }); };
    chips.addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; apply(c.dataset.g); history.replaceState(null, "", location.pathname + (c.dataset.g ? "?s=" + c.dataset.g : "")); });
    grid.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) open(+b.dataset.open, b); });
    const u = new URL(location.href); if (u.searchParams.get("s")) apply(u.searchParams.get("s"));
    const di = u.searchParams.get("i"); if (di) { const k = items.findIndex((x) => x.id === di); if (k >= 0) { apply(""); open(k); } }
  } else {
    // design page: thumbnails swap the main photo; tapping it opens the viewer
    const main = $(".dsg__zoom"); let sel = 0;
    $$("[data-th]").forEach((b) => b.addEventListener("click", () => {
      sel = +b.dataset.th; $$("[data-th]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const p = $("picture", b).cloneNode(true); p.className = "pic dsg__pic"; $$("source,img", p).forEach((x) => x.setAttribute("sizes", "(min-width: 900px) 50vw, 100vw")); $("img", p).alt = $(".dsg__pic img", main)?.alt || ""; $(".dsg__pic", main).replaceWith(p);
    }));
    main?.addEventListener("click", () => open(sel, main));
  }
}
