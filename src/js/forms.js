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
        const r = await fetch("/api/" + kind, { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "jh" }, body: JSON.stringify(data), credentials: "same-origin" });
        const out = await r.json().catch(() => ({}));
        if (!r.ok || !out.ok) throw new Error(out.error || "Something went wrong. Please try again or contact us on WhatsApp.");
        const ok = f.parentElement.querySelector("[data-form-ok]");
        $("[data-ok-id]", ok).textContent = out.id;
        const wa = $("[data-ok-wa]", ok); if (wa) { if (out.wa) wa.href = out.wa; else wa.hidden = true; }
        f.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true }); ok.scrollIntoView({ block: "center", behavior: "smooth" });
        track(kind === "feedback" ? "feedback_submit" : "generate_lead", { form: kind, page: location.pathname });
      } catch (x) { err.textContent = x.message; btn.disabled = false; btn.innerHTML = old; }
    });
  });
}
