// ---- Blob-outage fallback for forms ----
// Posts JSON with an ~8s timeout. Validation errors (4xx except 403/408/429) keep the form's normal message.
// Any other failure (5xx, 403, 408/429, network error, timeout) shows a polite fallback with the entered details.
const FB_TEXT = "We couldn't save your enquiry online right now. Please send it on WhatsApp or call us; your details are filled in.";
async function fbPost(url, data, headers) {
  const ctl = typeof AbortController === "function" ? new AbortController() : null; const t = ctl && setTimeout(() => ctl.abort(), 8000);
  try { const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...(headers || {}) }, body: JSON.stringify(data), credentials: "same-origin", signal: ctl ? ctl.signal : undefined }); const j = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, j }; }
  finally { if (t) clearTimeout(t); }
}
const fbIsValidation = (res) => res && res.status >= 400 && res.status < 500 && ![403, 408, 429].includes(res.status);
function fbShow(anchor, lines, acts, text) {
  if (!anchor) return;
  let box = anchor.nextElementSibling && anchor.nextElementSibling.classList.contains("lead-fallback") ? anchor.nextElementSibling : null;
  if (!box) { box = document.createElement("div"); box.className = "lead-fallback"; box.setAttribute("role", "alert"); box.style.cssText = "margin-top:.9rem;padding:.95rem 1.05rem;border:1px solid currentColor;border-radius:12px;font-size:.95rem;line-height:1.5"; anchor.after(box); }
  box.textContent = ""; const p = document.createElement("p"); p.style.margin = "0 0 .7rem"; p.textContent = text || FB_TEXT; box.appendChild(p);
  const row = document.createElement("div"); row.style.cssText = "display:flex;flex-wrap:wrap;gap:.55rem";
  const msg = lines.filter(Boolean).join("\n");
  for (const a of acts) { if (!a || !a.href) continue; const el = document.createElement("a"); el.className = a.cls || "btn"; el.href = a.href.replace("{text}", encodeURIComponent(msg)); if (a.href.startsWith("https://")) { el.target = "_blank"; el.rel = "noopener noreferrer"; } el.textContent = a.label; row.appendChild(el); }
  if (row.childNodes.length) box.appendChild(row); box.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function fbHide(anchor) { const n = anchor && anchor.nextElementSibling; if (n && n.classList.contains("lead-fallback")) n.remove(); }
const fbFields = (form, data) => [...form.elements].filter((el) => el.name && el.name !== "website" && el.type !== "submit" && el.type !== "hidden" && el.type !== "file" && el.type !== "checkbox").map((el) => { const v = String(data[el.name] ?? "").trim(); if (!v) return ""; const lab = (el.closest("label")?.querySelector("span")?.textContent || el.labels?.[0]?.textContent || el.name).replace(/\s*\(.*\)\s*$/, "").trim(); const shown = el.tagName === "SELECT" ? (el.selectedOptions[0]?.textContent || v).trim() : v; return lab.charAt(0).toUpperCase() + lab.slice(1) + ": " + shown; });

// Enquiry forms: validate, compress reference images in the browser, store via the API, then offer a WhatsApp hand-off.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MAXPX = 1600;
async function compress(file) {
  if (!/^image\//.test(file.type) && !/\.(heic|heif|jpe?g|png|webp)$/i.test(file.name)) throw new Error("Please choose an image file.");
  let src;
  try { src = await createImageBitmap(file); } catch {
    src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("This image format is not supported. Please upload a JPG or PNG.")); i.src = URL.createObjectURL(file); });
  }
  const w = src.width, h = src.height, k = Math.min(1, MAXPX / Math.max(w, h));
  const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  let blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.82));
  if (!blob || blob.type !== "image/webp") blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.84));
  const data = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });
  return { name: file.name.slice(0, 60), type: blob.type, data };
}
const label = (el) => (el.closest("label")?.querySelector("span")?.textContent || el.name).toLowerCase().replace(/\s*\(.*\)$/, "");
export function initForms(track) {
  $$("form[data-form]").forEach((f) => {
    const t0 = performance.now(), kind = f.dataset.form, err = $("[data-form-err]", f), btn = $("button[type=submit]", f);
    $$("input[type=file][data-up]", f).forEach((inp) => inp.addEventListener("change", () => { const max = +inp.dataset.up; if (inp.files.length > max) { err.textContent = `Please choose up to ${max} image${max > 1 ? "s" : ""}.`; inp.value = ""; } else err.textContent = ""; }));
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); err.textContent = "";
      const bad = [...f.elements].find((x) => x.willValidate && !x.checkValidity() && x.name !== "website");
      if (bad) { err.textContent = bad.type === "checkbox" ? "Please tick the box to continue." : bad.validity.patternMismatch ? `Please enter a valid ${label(bad)}.` : `Please fill in: ${label(bad)}.`; bad.focus(); return; }
      const data = { el: Math.round(performance.now() - t0), page: location.pathname + location.search };
      for (const el of f.elements) { if (!el.name || el.type === "file" || el.type === "submit") continue; if (el.type === "checkbox") data[el.name] = el.checked ? el.value : ""; else data[el.name] = el.value; }
      const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = "<span>Sending…</span>";
      try {
        const files = [];
        for (const inp of $$("input[type=file][data-up]", f)) for (const file of [...inp.files].slice(0, +inp.dataset.up)) files.push(await compress(file));
        data.files = files;
        if (JSON.stringify(data).length > 3.9e6) throw new Error("The images are too large. Please choose fewer or smaller images.");
        fbHide(err);
        const res = await fbPost("/api/" + kind, data, { "X-Requested-With": "jh" });
        const out = res.j;
        if (!res.ok || !out.ok) { const e = new Error(out.error || "Something went wrong. Please try again or contact us on WhatsApp."); e.res = res.ok ? { ...res, status: 500 } : res; throw e; }
        const ok = f.parentElement.querySelector("[data-form-ok]");
        $("[data-ok-id]", ok).textContent = out.id;
        const wa = $("[data-ok-wa]", ok); if (wa) { if (out.wa) wa.href = out.wa; else wa.hidden = true; }
        f.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true }); ok.scrollIntoView({ block: "center", behavior: "smooth" });
        track(kind === "feedback" ? "feedback_submit" : "generate_lead", { form: kind, page: location.pathname });
      } catch (x) {
        if (!x.res || !fbIsValidation(x.res)) {
          err.textContent = "";
          const nf = $$("input[type=file][data-up]", f).reduce((n, i) => n + i.files.length, 0);
          fbShow(err, ["Hello Jauhari Jewellery, I would like to send my " + ({ quote: "quotation request", booking: "showroom booking", contact: "message", feedback: "feedback" }[kind] || "enquiry") + ". It could not be saved on the website, so I am sending it here.", ...fbFields(f, data), nf && "Reference images: " + nf + " selected (please attach them on WhatsApp)"],
            [{ label: "Send on WhatsApp", href: "https://wa.me/917674843137?text={text}", cls: "btn btn--rose" }, { label: "Call +91 76748 43137", href: "tel:+917674843137", cls: "btn btn--line" }]);
        } else err.textContent = x.message;
        btn.disabled = false; btn.innerHTML = old; }
    });
  });
}
