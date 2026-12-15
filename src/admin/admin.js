// JAUHARI admin: PIN login, content editors, lead CRM, testimonials moderation, backups. Vanilla JS, no framework.
import MAN from "../../media/img/manifest.json";
import { STAGES, GALLERY_SECTIONS } from "../lib/seed.mjs";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const app = $("#app");
const st = { me: null, C: null, leads: [], tab: "dash", dirty: false };
const ist = (iso) => (iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST" : "—");
async function api(path, { method = "GET", body, raw = false } = {}) {
  const r = await fetch("/api/" + path, { method, headers: { "X-Requested-With": "jh", ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin", cache: "no-store" });
  if (r.status === 401 && path !== "admin/login") { login(path === "admin/me" ? "" : "Your session has ended. Please sign in again."); throw new Error("auth"); }
  if (raw) { if (!r.ok) throw new Error("Request failed (" + r.status + ")"); return r; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "Request failed (" + r.status + ")"), { data: j, status: r.status });
  return j;
}
function toast(m, bad) { const t = $("#toast"); t.textContent = m; t.className = "toast is-on" + (bad ? " bad" : ""); clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = "toast"), 3200); }
const thumb = (img) => { img = String(img || ""); if (!img) return ""; if (img.startsWith("u:")) return "/u/" + img.slice(2); if (img.startsWith("hero:")) return `/media/hero/h${img.slice(5)}-1280.webp`; const m = MAN[img]; return m ? `/media/img/${img}-${m.widths[0]}.webp` : ""; };
async function compress(file, max = 2000) {
  const src = await createImageBitmap(file).catch(() => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Unsupported image")); i.src = URL.createObjectURL(file); }));
  const k = Math.min(1, max / Math.max(src.width, src.height)), c = document.createElement("canvas"); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  let b = await new Promise((r) => c.toBlob(r, "image/webp", 0.85)); if (!b || b.type !== "image/webp") b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
  const data = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(",")[1]); fr.readAsDataURL(b); });
  return { type: b.type, data };
}
async function upload(file) { const f = await compress(file); const r = await api("admin/upload", { method: "POST", body: f }); return r.img; }
const download = async (path, name) => { const r = await api(path, { raw: true }); const b = await r.blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
// ---------------- login ----------------
function login(msg = "") {
  app.innerHTML = `<main class="login"><form class="card login__f" id="lf"><p class="brand">JAUHARI <span>Admin</span></p><h1>Sign in</h1><label class="fld"><span>Admin PIN</span><input name="pin" type="password" inputmode="numeric" autocomplete="current-password" required minlength="6" maxlength="12" pattern="[0-9]{6,12}" autofocus></label><p class="err" id="lerr">${esc(msg)}</p><button class="b b--p" type="submit">Sign in</button><p class="muted">Each role (management, sales, content) has its own PIN. After 5 wrong attempts sign-in is locked for 15 minutes.</p></form></main>`;
  $("#lf").addEventListener("submit", async (e) => {
    e.preventDefault(); const pin = e.target.pin.value.trim(); const er = $("#lerr"); er.textContent = "";
    try { await api("admin/login", { method: "POST", body: { pin } }); boot(); }
    catch (x) { const d = x.data || {}; er.textContent = d.error === "locked" ? `Too many attempts. Try again in ${Math.ceil((d.retryAfter || 900) / 60)} minutes.` : d.error === "wrong_pin" ? `Incorrect PIN. ${d.left} attempt${d.left === 1 ? "" : "s"} left.` : d.error === "not_configured" ? "Admin is not configured yet." : x.message; e.target.pin.value = ""; }
  });
}
// ---------------- shell ----------------
const TABS = [["dash", "Dashboard", null], ["leads", "Leads", "leads"], ["hero", "Hero & banner", "content"], ["products", "Designs", "content"], ["collections", "Collections", "content"], ["signature", "Signature", "content"], ["gallery", "Gallery", "content"], ["offers", "Offers", "content"], ["goldRates", "Gold rates", "content"], ["testimonials", "Testimonials", "testimonials"], ["settings", "Settings", "settings"], ["backup", "Backup", "backup"]];
const can = (p) => !p || st.me.perms.includes(p);
async function boot() {
  try { st.me = await api("admin/me"); } catch (e) { if (e.message !== "auth") { if (e.status >= 500) { app.innerHTML = '<main class="login" role="alert"><p>Storage is temporarily unavailable. Your data is safe; please try again later.</p></main>'; return; } login(); } return; }
  try { st.C = await api("admin/content"); } catch (e) { if (e.message === "auth") return; app.innerHTML = '<main class="login" role="alert"><p class="brand">JAUHARI <span>Admin</span></p><p>Storage is temporarily unavailable. Your data is safe; please try again later.</p><button type="button" class="btn" onclick="location.reload()">Try again</button></main>'; return; }
  app.innerHTML = `<header class="top"><p class="brand">JAUHARI <span>Admin</span></p><nav class="tabs" id="tabs">${TABS.filter((t) => can(t[2])).map(([k, l]) => `<button type="button" data-tab="${k}">${l}</button>`).join("")}</nav><div class="who"><span class="pill">${esc(st.me.role)}</span><a class="b b--s" href="/" target="_blank" rel="noopener">View site</a><button class="b b--s" id="out" type="button">Sign out</button></div></header><main class="main" id="view"></main>`;
  $("#tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) go(b.dataset.tab); });
  $("#out").addEventListener("click", async () => { await api("admin/logout", { method: "POST" }).catch(() => {}); login("Signed out."); });
  go(location.hash.slice(1) && TABS.some((t) => t[0] === location.hash.slice(1) && can(t[2])) ? location.hash.slice(1) : "dash");
}
function go(tab) {
  if (st.dirty && !confirm("You have unsaved changes. Leave this section?")) return;
  st.dirty = false; st.tab = tab; history.replaceState(null, "", "#" + tab);
  $$("#tabs [data-tab]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.tab === tab)));
  const old = $("#view"), v = old.cloneNode(false); old.replaceWith(v); v.innerHTML = `<p class="muted">Loading…</p>`; // fresh element: drops listeners of the previous tab
  ({ dash, leads, hero, goldRates, testimonials, settings, backup }[tab] || ((v) => listEditor(v, tab)))(v);
}
addEventListener("beforeunload", (e) => { if (st.dirty) { e.preventDefault(); e.returnValue = ""; } });
async function saveSection(section, value) {
  const r = await api("admin/content", { method: "PUT", body: { section, value } }); st.C = r.content; st.dirty = false;
  toast("Saved. The website updates within about a minute.");
}
// ---------------- dashboard ----------------
async function dash(v) {
  let L = [], F = [];
  if (can("leads")) { try { L = (await api("admin/leads")).leads; st.leads = L; } catch {} }
  if (can("testimonials")) { try { F = (await api("admin/feedback")).feedback.filter((f) => f.status === "pending"); } catch {} }
  if (!v.isConnected) return;
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const due = L.filter((l) => l.followUp && l.followUp <= today && !["Purchase Completed", "Closed"].includes(l.stage));
  v.innerHTML = `<h1>Dashboard</h1><div class="kpis">${can("leads") ? `<div class="kpi"><b>${L.filter((l) => l.stage === "New Enquiry").length}</b><span>New enquiries</span></div><div class="kpi"><b>${due.length}</b><span>Follow-ups due</span></div><div class="kpi"><b>${L.length}</b><span>Total leads</span></div>` : ""}${can("testimonials") ? `<div class="kpi"><b>${F.length}</b><span>Feedback awaiting review</span></div>` : ""}<div class="kpi"><b>${st.C.products.length}</b><span>Designs</span></div><div class="kpi"><b>${st.C.offers.filter((o) => o.active).length}</b><span>Active offers</span></div></div>
${can("leads") ? `<section class="card"><h2>Pipeline</h2><div class="pipe">${STAGES.map((s) => `<div><b>${L.filter((l) => l.stage === s).length}</b><span>${s}</span></div>`).join("")}</div></section>` : ""}
${due.length ? `<section class="card"><h2>Follow-ups due</h2><ul class="simple">${due.map((l) => `<li><button class="lnk" data-lead="${l.id}">${esc(l.id)} — ${esc(l.name)}</button> · ${esc(l.stage)} · due ${esc(l.followUp)}</li>`).join("")}</ul></section>` : ""}
<section class="card"><h2>Notes</h2><ul class="simple"><li>Site content is cached for about a minute — changes appear shortly after saving.</li><li>Sample images and “to confirm” labels stay visible until real photos and confirmed details are added.</li><li>New enquiries do not send email alerts yet (needs an email provider) — check this dashboard or the Leads tab.</li></ul></section>`;
  v.addEventListener("click", (e) => { const b = e.target.closest("[data-lead]"); if (b) { go("leads"); setTimeout(() => openLead(b.dataset.lead), 300); } });
}
// ---------------- leads ----------------
const KIND = { quote: "Quotation", booking: "Showroom booking", contact: "Contact" };
async function leads(v) {
  v.innerHTML = `<div class="hrow"><h1>Leads</h1><div class="acts"><button class="b" id="csv" type="button">Export CSV</button><button class="b" id="rel" type="button">Refresh</button></div></div>
<div class="filters"><input id="q" placeholder="Search name, phone, ID" aria-label="Search"><select id="fk" aria-label="Type"><option value="">All types</option>${Object.entries(KIND).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select><select id="fs" aria-label="Stage"><option value="">All stages</option>${STAGES.map((s) => `<option>${s}</option>`).join("")}</select></div>
<div class="tblw"><table class="tbl"><thead><tr><th>ID</th><th>Received</th><th>Type</th><th>Name</th><th>Phone</th><th>Stage</th><th>Follow-up</th></tr></thead><tbody id="lb"></tbody></table></div><div id="ld"></div>`;
  const load = async () => { const l = (await api("admin/leads")).leads; if (!v.isConnected) return; st.leads = l; draw(); };
  const draw = () => {
    const q = $("#q").value.toLowerCase(), k = $("#fk").value, s = $("#fs").value;
    const rows = st.leads.filter((l) => (!k || l.kind === k) && (!s || l.stage === s) && (!q || [l.id, l.name, l.phone, l.email].join(" ").toLowerCase().includes(q)));
    $("#lb").innerHTML = rows.length ? rows.map((l) => `<tr data-id="${l.id}" tabindex="0"><td><b>${esc(l.id)}</b></td><td>${ist(l.createdAt)}</td><td>${KIND[l.kind] || l.kind}</td><td>${esc(l.name)}</td><td>${esc(l.phone)}</td><td><span class="pill pill--s">${esc(l.stage)}</span></td><td>${esc(l.followUp || "")}</td></tr>`).join("") : `<tr><td colspan="7" class="muted">No leads yet.</td></tr>`;
  };
  ["q", "fk", "fs"].forEach((id) => $("#" + id).addEventListener("input", draw));
  $("#lb").addEventListener("click", (e) => { const tr = e.target.closest("tr[data-id]"); if (tr) openLead(tr.dataset.id); });
  $("#lb").addEventListener("keydown", (e) => { if (e.key === "Enter") { const tr = e.target.closest("tr[data-id]"); if (tr) openLead(tr.dataset.id); } });
  $("#csv").addEventListener("click", () => download("admin/export", `jauhari-leads-${new Date().toISOString().slice(0, 10)}.csv`).catch((x) => toast(x.message, 1)));
  $("#rel").addEventListener("click", load);
  await load();
}
async function openLead(id) {
  if (!$("#ld")) return;
  const L = await api("admin/lead?id=" + encodeURIComponent(id));
  const box = $("#ld"); if (!box) return;
  const F = [["Mobile", L.phone], ["WhatsApp", L.whatsapp], ["Email", L.email], ["Category", L.category], ["Design ref.", L.design], ["Budget", L.budget], ["Occasion", L.occasion], ["Required / preferred date", L.date], ["Preferred time", L.time], ["Appointment type", L.type], ["Requirement / message", L.req], ["Source", L.source], ["Page", L.page]].filter(([, x]) => x);
  const waNum = String(L.whatsapp || L.phone || "").replace(/\D/g, "").replace(/^(\d{10})$/, "91$1");
  box.innerHTML = `<div class="drawer" role="dialog" aria-modal="true" aria-label="Lead ${esc(L.id)}"><div class="drawer__in">
<div class="hrow"><h2>${esc(L.id)} · ${esc(L.name)}</h2><button class="b b--s" data-x type="button">Close</button></div>
<p class="muted">${KIND[L.kind] || L.kind} · received ${ist(L.createdAt)}</p>
<dl class="dl">${F.map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
${L.files?.length ? `<h3>Reference images</h3><div class="files" id="files">${L.files.map((p) => `<a href="#" data-file="${esc(p)}" class="file"><span>Loading…</span></a>`).join("")}</div>` : ""}
<h3>Pipeline</h3><div class="grid2">
<label class="fld"><span>Stage</span><select id="l-stage">${STAGES.map((s) => `<option${s === L.stage ? " selected" : ""}>${s}</option>`).join("")}</select></label>
<label class="fld"><span>Assigned salesperson</span><input id="l-assigned" value="${esc(L.assigned)}" maxlength="80"></label>
<label class="fld"><span>Follow-up date</span><input id="l-follow" type="date" value="${esc(L.followUp)}"></label>
<label class="fld"><span>Final status</span><input id="l-final" value="${esc(L.final)}" maxlength="120" placeholder="e.g. Purchased bridal set"></label>
<label class="fld fld--full"><span>Designs interested in</span><input id="l-designs" value="${esc(L.designs || L.design || "")}" maxlength="200"></label>
<label class="fld fld--full"><span>Add a note</span><textarea id="l-note" rows="2" maxlength="2000"></textarea></label></div>
<div class="acts"><button class="b b--p" id="l-save" type="button">Save</button>${waNum ? `<a class="b" href="https://wa.me/${waNum}?text=${encodeURIComponent(`Hello ${L.name}, thank you for contacting Jauhari Jewellery (Ref: ${L.id}).`)}" target="_blank" rel="noopener">WhatsApp customer</a>` : ""}${L.phone ? `<a class="b" href="tel:${esc(L.phone.replace(/\s/g, ""))}">Call</a>` : ""}${can("delete") ? `<button class="b b--d" id="l-del" type="button">Delete lead</button>` : ""}</div>
<h3>Notes &amp; history</h3><ul class="hist">${[...L.notes.map((n) => ({ at: n.at, t: `📝 ${n.text}`, by: n.by })), ...L.history.map((h) => ({ at: h.at, t: h.stage ? `Stage → ${h.stage}` : h.event, by: h.by })), ...L.quotes.map((q) => ({ at: q.at, t: `Quotation: total ₹${q.total || "—"} (valid ${q.validity || "—"})`, by: q.by }))].sort((a, b) => b.at.localeCompare(a.at)).map((h) => `<li><span class="muted">${ist(h.at)} · ${esc(h.by)}</span> ${esc(h.t)}</li>`).join("")}</ul>
<h3>Prepare quotation</h3><form id="qf" class="grid2">
${[["design", "Design ref.", L.design], ["purity", "Gold purity", ""], ["netWeight", "Net weight (g)", ""], ["rate", "Gold rate per gram (₹)", ""], ["stone", "Stone / diamond value (₹)", ""], ["making", "Making charges (₹)", ""], ["other", "Other charges (₹)", ""], ["gst", "GST (%)", "3"], ["validity", "Validity", ""]].map(([k, l, d]) => `<label class="fld"><span>${l}</span><input name="${k}" value="${esc(d || "")}" ${["netWeight", "rate", "stone", "making", "other", "gst"].includes(k) ? 'inputmode="decimal"' : ""}></label>`).join("")}
<label class="fld"><span>Total (₹)</span><input name="total" readonly></label>
<label class="fld fld--full"><span>Terms</span><textarea name="terms" rows="2">Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components. Prices are subject to the gold rate on the date of purchase.</textarea></label></form>
<div class="acts"><button class="b b--p" id="q-save" type="button">Save quotation</button><button class="b" id="q-pdf" type="button">Print / save as PDF</button>${waNum ? `<button class="b" id="q-wa" type="button">Share on WhatsApp</button>` : ""}</div>
<p class="muted">Quotation values are entered by staff. GST rate shown is a default — confirm before sharing.</p>
</div></div>`;
  const close = () => (box.innerHTML = "");
  $("[data-x]", box).addEventListener("click", close);
  box.querySelector(".drawer").addEventListener("click", (e) => { if (e.target.classList.contains("drawer")) close(); });
  $$("[data-file]", box).forEach(async (a) => { try { const r = await api("admin/file?p=" + encodeURIComponent(a.dataset.file), { raw: true }); const u = URL.createObjectURL(await r.blob()); a.innerHTML = `<img src="${u}" alt="Reference image">`; a.href = u; a.target = "_blank"; } catch { a.textContent = "Unavailable"; } });
  $("#l-save").addEventListener("click", async () => { try { await api("admin/lead?id=" + L.id, { method: "PATCH", body: { stage: $("#l-stage").value, assigned: $("#l-assigned").value, followUp: $("#l-follow").value, final: $("#l-final").value, designs: $("#l-designs").value, note: $("#l-note").value.trim() } }); toast("Lead updated"); openLead(L.id); const i = st.leads.findIndex((x) => x.id === L.id); if (i >= 0) st.leads[i].stage = $("#l-stage")?.value || st.leads[i].stage; } catch (x) { toast(x.message, 1); } });
  $("#l-del")?.addEventListener("click", async () => { if (!confirm(`Delete ${L.id} and its files permanently?`)) return; await api("admin/lead?id=" + L.id, { method: "DELETE" }); toast("Lead deleted"); close(); go("leads"); });
  const qf = $("#qf"), num = (n) => parseFloat(qf[n].value) || 0;
  const calc = () => { const base = num("netWeight") * num("rate") + num("stone") + num("making") + num("other"); qf.total.value = base ? Math.round(base * (1 + num("gst") / 100)).toLocaleString("en-IN") : ""; };
  qf.addEventListener("input", calc);
  const qv = () => Object.fromEntries([...new FormData(qf)]);
  $("#q-save").addEventListener("click", async () => { calc(); try { await api("admin/lead?id=" + L.id, { method: "PATCH", body: { quote: qv(), stage: L.stage === "Quotation Shared" ? undefined : "Quotation Shared" } }); toast("Quotation saved and stage set to Quotation Shared"); openLead(L.id); } catch (x) { toast(x.message, 1); } });
  const qText = () => { calc(); const q = qv(); return `JAUHARI Jewellery — Quotation\nRef: ${L.id}\nCustomer: ${L.name}\nDesign: ${q.design || "-"}\nGold purity: ${q.purity || "-"}\nNet weight: ${q.netWeight || "-"} g\nGold rate: ₹${q.rate || "-"} per gram\nStone/diamond value: ₹${q.stone || 0}\nMaking charges: ₹${q.making || 0}\nOther charges: ₹${q.other || 0}\nGST: ${q.gst || 0}%\nTotal: ₹${q.total || "-"}\nValid: ${q.validity || "-"}\n\n${q.terms}`; };
  $("#q-wa")?.addEventListener("click", () => window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(qText())}`, "_blank", "noopener"));
  $("#q-pdf").addEventListener("click", () => { calc(); const q = qv(); const w = window.open("", "_blank"); if (!w) return toast("Allow pop-ups to print", 1); w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Quotation ${esc(L.id)}</title><style>body{font:14px/1.5 system-ui,sans-serif;color:#111;max-width:720px;margin:40px auto;padding:0 20px}h1{font:400 30px Georgia,serif;letter-spacing:.2em;margin:0}p.s{color:#9a5a48;letter-spacing:.2em;font-size:11px;text-transform:uppercase;margin:4px 0 24px}table{width:100%;border-collapse:collapse;margin:16px 0}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left}tr.t td{font-weight:700;font-size:16px}.m{color:#555;font-size:12px}</style></head><body><h1>JAUHARI</h1><p class="s">Crafted Just For You · Azam Jewellers Pvt. Ltd.</p><p><b>Quotation</b> · Ref ${esc(L.id)} · ${new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</p><p>Customer: ${esc(L.name)} · ${esc(L.phone)}</p><table>${[["Design", q.design], ["Gold purity", q.purity], ["Net weight", q.netWeight && q.netWeight + " g"], ["Gold rate per gram", q.rate && "₹" + q.rate], ["Stone / diamond value", q.stone && "₹" + q.stone], ["Making charges", q.making && "₹" + q.making], ["Other charges", q.other && "₹" + q.other], ["GST", q.gst && q.gst + "%"]].map(([k, x]) => `<tr><th>${k}</th><td>${esc(x || "—")}</td></tr>`).join("")}<tr class="t"><td>Total</td><td>₹${esc(q.total || "—")}</td></tr></table><p>Valid: ${esc(q.validity || "—")}</p><p class="m">${esc(q.terms)}</p><p class="m">7 Tombs Road, Tolichowki, Hyderabad · +91 76748 43137 · azamjewellerspvt.ltd@gmail.com</p><script>print()<\/script></body></html>`); w.document.close(); });
}
// ---------------- generic list editor ----------------
const catOpts = () => st.C.collections.map((c) => [c.key, c.name]);
const SCHEMA = {
  products: { title: "Designs", label: (x) => `${x.name || "Untitled"} · ${x.id}`, img: (x) => x.images?.[0], hint: "Fields left blank are hidden on the website (price shows “Price on request”). Untick “Sample” only for real photographs of real stock.", fields: [["id", "Design ID", "text"], ["name", "Design name", "text"], ["category", "Category", "select", catOpts], ["subcategory", "Sub-category", "text"], ["images", "Photos", "imgs"], ["newArrival", "Show in New Arrivals", "check"], ["published", "Published", "check"], ["sample", "Sample / illustrative image", "check"], ["metal", "Metal", "text"], ["purity", "Purity", "text"], ["grossWeight", "Gross weight", "text"], ["netWeight", "Net weight", "text"], ["stones", "Stone details", "text"], ["diamond", "Diamond details", "text"], ["price", "Price (leave blank for “Price on request”)", "text"], ["availability", "Availability", "text"], ["customisable", "Customisation option", "text"], ["video", "Video URL", "text"], ["description", "Description", "textarea"]], blank: () => ({ id: "JD-" + Math.random().toString(36).slice(2, 7).toUpperCase(), name: "", category: st.C.collections[0]?.key, subcategory: "", images: [], newArrival: true, published: false, sample: false, metal: "", purity: "", grossWeight: "", netWeight: "", stones: "", diamond: "", description: "", video: "", price: "", availability: "", customisable: "", createdAt: new Date().toISOString() }) },
  collections: { title: "Collections", label: (x) => `${x.name}${x.active === false ? " (hidden)" : ""}`, img: (x) => x.img, hint: "Hidden collections disappear from the menu, pages and sitemap.", fields: [["name", "Name", "text"], ["key", "Key (used by designs)", "text"], ["slug", "Page address /collections/…", "text"], ["line", "Short line", "text"], ["intro", "Page introduction", "textarea"], ["img", "Image", "img"], ["subs", "Sub-categories (one per line)", "lines"], ["active", "Show on website", "check"]], blank: () => ({ key: "new", slug: "new-collection", name: "New collection", line: "", intro: "", img: "", subs: [], active: false }) },
  signature: { title: "Signature collections", label: (x) => x.name, img: (x) => x.img, fields: [["name", "Name", "text"], ["k", "Anchor key", "text"], ["line", "Description", "textarea"], ["img", "Image", "img"], ["bridal", "Use bridal WhatsApp message", "check"]], blank: () => ({ k: "new", name: "New collection", line: "", img: "", bridal: false }) },
  gallery: { title: "Gallery", label: (x) => `${x.title || x.id} · ${(GALLERY_SECTIONS.find((s) => s[0] === x.section) || [])[1] || x.section}`, img: (x) => x.img, hint: "Images marked as sample are labelled on the site automatically unless they are uploads.", fields: [["img", "Image", "img"], ["section", "Section", "select", () => GALLERY_SECTIONS], ["title", "Title (optional)", "text"], ["design", "Linked design ID (optional)", "text"], ["video", "Video URL (optional)", "text"]], blank: () => ({ id: "G-" + Math.random().toString(36).slice(2, 8), img: "", section: "bridal", title: "", design: "", video: "" }) },
  offers: { title: "Offers & campaigns", label: (x) => `${x.title || "Untitled"}${x.active ? "" : " (inactive)"}${x.end ? " · ends " + x.end : ""}`, img: (x) => x.banner, hint: "Only active offers within their dates are shown. Each offer gets its own landing page at /offers/<address>. Publish only offers approved by management.", fields: [["title", "Offer title", "text"], ["slug", "Page address /offers/…", "text"], ["summary", "Short summary", "text"], ["description", "Description", "textarea"], ["banner", "Banner image", "img"], ["collections", "Applicable collections", "multi", catOpts], ["start", "Start date", "date"], ["end", "End date (auto-expires after this day)", "date"], ["terms", "Terms & conditions", "textarea"], ["waText", "WhatsApp message (optional)", "textarea"], ["active", "Active", "check"]], blank: () => ({ title: "", slug: "", summary: "", description: "", banner: "", collections: [], start: "", end: "", terms: "", waText: "", active: false }) },
};
function fieldHTML(f, x, i) {
  const [k, l, t, opts] = f, v = x[k], id = `f-${i}-${k}`;
  if (t === "check") return `<label class="chk"><input type="checkbox" data-k="${k}" ${v ? "checked" : ""}><span>${l}</span></label>`;
  if (t === "textarea") return `<label class="fld fld--full"><span>${l}</span><textarea data-k="${k}" rows="3">${esc(v)}</textarea></label>`;
  if (t === "lines") return `<label class="fld fld--full"><span>${l}</span><textarea data-k="${k}" data-lines rows="4">${esc((v || []).join("\n"))}</textarea></label>`;
  if (t === "select") return `<label class="fld"><span>${l}</span><select data-k="${k}">${opts().map(([a, b]) => `<option value="${esc(a)}"${a === v ? " selected" : ""}>${esc(b)}</option>`).join("")}</select></label>`;
  if (t === "multi") return `<fieldset class="fld fld--full"><legend>${l}</legend><div class="multi">${opts().map(([a, b]) => `<label class="chk"><input type="checkbox" data-multi="${k}" value="${esc(a)}" ${(v || []).includes(a) ? "checked" : ""}><span>${esc(b)}</span></label>`).join("")}</div></fieldset>`;
  if (t === "img") return `<div class="fld fld--full imgf" data-imgk="${k}"><span>${l}</span><div class="imgf__r">${thumb(v) ? `<img src="${thumb(v)}" alt="">` : `<i class="noimg">No image</i>`}<input data-k="${k}" value="${esc(v)}" aria-label="${l} reference"><label class="b b--s">Upload<input type="file" accept="image/*" data-upk="${k}" hidden></label></div></div>`;
  if (t === "imgs") return `<div class="fld fld--full imgs" data-imgsk="${k}"><span>${l}</span><div class="imgs__l">${(v || []).map((im, j) => `<div class="imgs__i"><img src="${thumb(im)}" alt=""><button type="button" class="b b--s" data-rmimg="${j}" aria-label="Remove photo">×</button>${j ? `<button type="button" class="b b--s" data-firstimg="${j}" aria-label="Make main photo">★</button>` : ""}</div>`).join("")}<label class="b b--s">Add photos<input type="file" accept="image/*" multiple data-upks="${k}" hidden></label></div></div>`;
  return `<label class="fld"><span>${l}</span><input data-k="${k}" type="${t === "date" ? "date" : "text"}" value="${esc(v)}"></label>`;
}
function listEditor(v, section) {
  const S = SCHEMA[section]; let list = structuredClone(st.C[section] || []), open = -1;
  const draw = () => {
    v.innerHTML = `<div class="hrow"><h1>${S.title}</h1><div class="acts"><button class="b" id="add" type="button">Add new</button><button class="b b--p" id="save" type="button">Save changes</button></div></div>${S.hint ? `<p class="muted">${S.hint}</p>` : ""}
<ul class="items">${list.map((x, i) => `<li class="item${open === i ? " is-open" : ""}" data-i="${i}"><div class="item__h">${thumb(S.img(x)) ? `<img src="${thumb(S.img(x))}" alt="" loading="lazy">` : `<i class="noimg"></i>`}<button type="button" class="item__t" data-open="${i}">${esc(S.label(x))}</button><div class="item__a"><button type="button" class="b b--s" data-up="${i}" aria-label="Move up">↑</button><button type="button" class="b b--s" data-down="${i}" aria-label="Move down">↓</button><button type="button" class="b b--s b--d" data-del="${i}" aria-label="Delete">Delete</button></div></div>${open === i ? `<div class="item__f grid2">${S.fields.map((f) => fieldHTML(f, x, i)).join("")}</div>` : ""}</li>`).join("")}</ul>`;
  };
  const cur = () => list[open];
  v.oninput = v.onchange = (e) => {
    const t = e.target; if (open < 0) return; const x = cur();
    if (t.dataset.k) { x[t.dataset.k] = t.type === "checkbox" ? t.checked : t.dataset.lines !== undefined ? t.value.split("\n").map((s) => s.trim()).filter(Boolean) : t.value; st.dirty = true; if (t.closest(".imgf") && e.type === "change") draw(); }
    if (t.dataset.multi) { x[t.dataset.multi] = $$(`[data-multi="${t.dataset.multi}"]:checked`, v).map((c) => c.value); st.dirty = true; }
    if (t.dataset.upk && t.files[0]) { toast("Uploading…"); upload(t.files[0]).then((img) => { x[t.dataset.upk] = img; st.dirty = true; draw(); toast("Uploaded — remember to save"); }).catch((er) => toast(er.message, 1)); }
    if (t.dataset.upks && t.files.length) { toast("Uploading…"); Promise.all([...t.files].slice(0, 8).map(upload)).then((imgs) => { x[t.dataset.upks] = [...(x[t.dataset.upks] || []), ...imgs]; if (section === "products") x.sample = false; st.dirty = true; draw(); toast("Uploaded — remember to save"); }).catch((er) => toast(er.message, 1)); }
  };
  v.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (b.id === "add") { list.unshift(S.blank()); open = 0; st.dirty = true; draw(); }
    else if (b.id === "save") { try { await saveSection(section, list); list = structuredClone(st.C[section]); draw(); } catch (x) { toast(x.message, 1); } }
    else if (d.open !== undefined) { open = open === +d.open ? -1 : +d.open; draw(); }
    else if (d.up !== undefined && +d.up > 0) { const i = +d.up; [list[i - 1], list[i]] = [list[i], list[i - 1]]; open = -1; st.dirty = true; draw(); }
    else if (d.down !== undefined && +d.down < list.length - 1) { const i = +d.down; [list[i + 1], list[i]] = [list[i], list[i + 1]]; open = -1; st.dirty = true; draw(); }
    else if (d.del !== undefined) { if (confirm("Delete this item? (It is removed when you save.)")) { list.splice(+d.del, 1); open = -1; st.dirty = true; draw(); } }
    else if (d.rmimg !== undefined) { cur().images.splice(+d.rmimg, 1); st.dirty = true; draw(); }
    else if (d.firstimg !== undefined) { const a = cur().images; a.unshift(a.splice(+d.firstimg, 1)[0]); st.dirty = true; draw(); }
  };
  draw();
}
// ---------------- hero ----------------
function hero(v) {
  const H = structuredClone(st.C.hero);
  const draw = () => {
    v.innerHTML = `<div class="hrow"><h1>Hero &amp; banner</h1><button class="b b--p" id="save" type="button">Save changes</button></div>
<section class="card grid2"><label class="fld fld--full"><span>Eyebrow</span><input data-h="eyebrow" value="${esc(H.eyebrow)}"></label><label class="fld"><span>Headline line 1</span><input data-h="title1" value="${esc(H.title1)}"></label><label class="fld"><span>Headline line 2</span><input data-h="title2" value="${esc(H.title2)}"></label><label class="fld fld--full"><span>Sub-heading</span><textarea data-h="sub" rows="2">${esc(H.sub)}</textarea></label></section>
<section class="card"><div class="hrow"><h2>Slideshow</h2><label class="b b--s">Add slide (upload)<input type="file" accept="image/*" id="addslide" hidden></label></div><p class="muted">The first slide loads first — use your best landscape photograph (at least 1920 px wide). Uploaded photos are used as-is.</p><ul class="items">${H.slides.map((s, i) => `<li class="item"><div class="item__h"><img src="${thumb(s.img)}" alt=""><input data-sl="${i}" value="${esc(s.label)}" aria-label="Slide label"><div class="item__a"><button type="button" class="b b--s" data-up="${i}">↑</button><button type="button" class="b b--s b--d" data-del="${i}">Delete</button></div></div></li>`).join("")}</ul></section>
<section class="card grid2"><h2 class="fld--full">Promotional top bar</h2><label class="chk fld--full"><input type="checkbox" data-bar="active" ${H.bar.active ? "checked" : ""}><span>Show the bar above the header</span></label><label class="fld"><span>Text</span><input data-bar="text" value="${esc(H.bar.text)}" maxlength="120"></label><label class="fld"><span>Link (optional)</span><input data-bar="link" value="${esc(H.bar.link)}" placeholder="/offers/…"></label></section>`;
  };
  v.oninput = (e) => { const t = e.target; if (t.dataset.h) H[t.dataset.h] = t.value; if (t.dataset.sl) H.slides[+t.dataset.sl].label = t.value; if (t.dataset.bar) H.bar[t.dataset.bar] = t.type === "checkbox" ? t.checked : t.value; st.dirty = true; };
  v.onchange = (e) => { if (e.target.id === "addslide" && e.target.files[0]) { toast("Uploading…"); upload(e.target.files[0]).then((img) => { H.slides.push({ img, label: "Jewellery" }); st.dirty = true; draw(); }).catch((x) => toast(x.message, 1)); } };
  v.onclick = async (e) => { const b = e.target.closest("button"); if (!b) return; if (b.id === "save") { if (!H.slides.length) return toast("Keep at least one slide", 1); try { await saveSection("hero", H); } catch (x) { toast(x.message, 1); } } else if (b.dataset.up && +b.dataset.up > 0) { const i = +b.dataset.up; [H.slides[i - 1], H.slides[i]] = [H.slides[i], H.slides[i - 1]]; st.dirty = true; draw(); } else if (b.dataset.del !== undefined && confirm("Remove this slide?")) { H.slides.splice(+b.dataset.del, 1); st.dirty = true; draw(); } };
  draw();
}
// ---------------- gold rates ----------------
function goldRates(v) {
  const R = st.C.goldRates;
  v.innerHTML = `<h1>Gold rates</h1><section class="card grid2"><label class="fld"><span>24K per gram (₹)</span><input id="k24" inputmode="decimal" value="${esc(R.k24)}"></label><label class="fld"><span>22K per gram (₹)</span><input id="k22" inputmode="decimal" value="${esc(R.k22)}"></label><label class="fld"><span>18K per gram (₹)</span><input id="k18" inputmode="decimal" value="${esc(R.k18)}"></label><label class="chk"><input type="checkbox" id="show" ${R.show ? "checked" : ""}><span>Show gold rates on the website</span></label>
<p class="muted fld--full">Last updated: ${ist(R.updatedAt)}. The time stamp updates automatically when a rate changes. Leave all blank to show the sample layout. The disclaimer “Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components.” is always shown.</p><button class="b b--p" id="save" type="button">Save rates</button></section>`;
  $("#save").onclick = async () => { try { await saveSection("goldRates", { k24: $("#k24").value, k22: $("#k22").value, k18: $("#k18").value, show: $("#show").checked }); goldRates(v); } catch (x) { toast(x.message, 1); } };
}
// ---------------- testimonials ----------------
async function testimonials(v) {
  const F = (await api("admin/feedback")).feedback; if (!v.isConnected) return; const T = structuredClone(st.C.testimonials);
  const draw = () => {
    v.innerHTML = `<h1>Testimonials</h1><p class="muted">Only genuine feedback with the customer’s consent can be published. Feedback from the website form includes the customer’s consent; you must also tick the confirmation before publishing.</p>
<section class="card"><h2>Awaiting review (${F.filter((f) => f.status === "pending").length})</h2>${F.filter((f) => f.status === "pending").map((f) => `<article class="fb" data-id="${f.id}"><p><b>${esc(f.name)}</b> · ${esc(f.kind)} · ${ist(f.at)} · ${esc(f.contact)} · <span class="pill pill--s">${f.consent ? "Consent given on form" : "No consent"}</span></p><blockquote>${esc(f.text)}</blockquote>${f.photo ? `<p class="fb__ph" data-photo="${esc(f.photo)}">Loading photo…</p><label class="chk"><input type="checkbox" data-withphoto><span>Publish the photo too</span></label>` : ""}<label class="chk"><input type="checkbox" data-consent><span>I confirm this is genuine feedback and the customer consented to publication</span></label><div class="acts"><button class="b b--p" data-pub type="button">Publish</button><button class="b b--d" data-rej type="button">Reject &amp; delete</button></div></article>`).join("") || `<p class="muted">No new feedback.</p>`}</section>
<section class="card"><div class="hrow"><h2>Published &amp; manual testimonials</h2><div class="acts"><button class="b" id="addt" type="button">Add manually</button><button class="b b--p" id="savet" type="button">Save changes</button></div></div><ul class="items">${T.map((t, i) => `<li class="item"><div class="grid2 item__f"><label class="fld"><span>Name</span><input data-t="${i}" data-k="name" value="${esc(t.name)}"></label><label class="fld"><span>Type</span><input data-t="${i}" data-k="kind" value="${esc(t.kind)}"></label><label class="fld fld--full"><span>Testimonial</span><textarea data-t="${i}" data-k="text" rows="2">${esc(t.text)}</textarea></label><label class="fld"><span>Video URL (optional)</span><input data-t="${i}" data-k="video" value="${esc(t.video)}"></label><label class="chk"><input type="checkbox" data-t="${i}" data-k="consent" ${t.consent ? "checked" : ""}><span>Customer has consented to publication</span></label><label class="chk"><input type="checkbox" data-t="${i}" data-k="published" ${t.published ? "checked" : ""} ${t.consent ? "" : "disabled"}><span>Published</span></label><button type="button" class="b b--s b--d" data-tdel="${i}">Delete</button></div></li>`).join("") || `<li class="muted">No testimonials yet.</li>`}</ul></section>`;
    $$("[data-photo]", v).forEach(async (p) => { try { const r = await api("admin/file?p=" + encodeURIComponent(p.dataset.photo), { raw: true }); p.innerHTML = `<img src="${URL.createObjectURL(await r.blob())}" alt="Customer photo">`; } catch { p.textContent = "Photo unavailable"; } });
  };
  v.onchange = v.oninput = (e) => { const t = e.target; if (t.dataset.t === undefined) return; const x = T[+t.dataset.t]; x[t.dataset.k] = t.type === "checkbox" ? t.checked : t.value; if (t.dataset.k === "consent" && !t.checked) x.published = false; st.dirty = true; if (t.type === "checkbox") draw(); };
  v.onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return; const art = b.closest(".fb");
    try {
      if (b.dataset.pub !== undefined) { if (!$("[data-consent]", art).checked) return toast("Tick the consent confirmation first", 1); await api("admin/feedback", { method: "POST", body: { id: art.dataset.id, action: "publish", consentChecked: true, withPhoto: !!$("[data-withphoto]", art)?.checked } }); st.C = await api("admin/content"); toast("Published"); testimonials(v); }
      else if (b.dataset.rej !== undefined) { if (!confirm("Delete this feedback permanently?")) return; await api("admin/feedback", { method: "POST", body: { id: art.dataset.id, action: "reject" } }); toast("Deleted"); testimonials(v); }
      else if (b.id === "addt") { T.unshift({ id: "T-" + Date.now().toString(36), name: "", text: "", kind: "Customer review", photo: "", video: "", consent: false, published: false, at: new Date().toISOString() }); st.dirty = true; draw(); }
      else if (b.dataset.tdel !== undefined) { if (confirm("Delete this testimonial?")) { T.splice(+b.dataset.tdel, 1); st.dirty = true; draw(); } }
      else if (b.id === "savet") { await saveSection("testimonials", T); }
    } catch (x) { toast(x.message, 1); }
  };
  draw();
}
// ---------------- settings ----------------
function settings(v) {
  const S = structuredClone(st.C.settings);
  const f = (k, l, ph = "") => `<label class="fld"><span>${l}</span><input data-s="${k}" value="${esc(S[k])}" placeholder="${esc(ph)}"></label>`;
  v.innerHTML = `<div class="hrow"><h1>Settings</h1><button class="b b--p" id="save" type="button">Save changes</button></div>
<section class="card grid2"><h2 class="fld--full">Contact details</h2>${f("mobile", "Mobile (display)")}${f("whatsapp", "WhatsApp number (digits with country code)", "917674843137")}${f("landline", "Landline")}${f("email", "Email")}<label class="fld fld--full"><span>Address</span><input data-s="address" value="${esc(S.address)}"></label><label class="fld fld--full"><span>Google listing address</span><input data-s="addressAlt" value="${esc(S.addressAlt)}"></label>${f("hours", "Opening hours", "e.g. Mon–Sun 11 am – 9 pm")}${f("mapQuery", "Google Maps search text")}</section>
<section class="card grid2"><h2 class="fld--full">Confirmed details</h2><p class="muted fld--full">Until ticked, the website shows a small “to confirm” label next to the detail.</p>${Object.keys(S.confirmed).map((k) => `<label class="chk"><input type="checkbox" data-c="${k}" ${S.confirmed[k] ? "checked" : ""}><span>${k[0].toUpperCase() + k.slice(1)} confirmed</span></label>`).join("")}</section>
<section class="card grid2"><h2 class="fld--full">Social &amp; reviews</h2>${f("instagram", "Instagram URL")}${f("facebook", "Facebook URL")}${f("youtube", "YouTube URL")}${f("googleReview", "Google review link")}</section>
<section class="card grid2"><h2 class="fld--full">Mobile app (future)</h2><label class="chk fld--full"><input type="checkbox" data-app="show" ${S.app.show ? "checked" : ""}><span>Show the app section on Our Story</span></label><label class="fld"><span>App title</span><input data-app="intro" value="${esc(S.app.intro)}"></label><label class="fld"><span>App services</span><input data-app="services" value="${esc(S.app.services)}"></label><label class="fld"><span>App Store link</span><input data-app="appStore" value="${esc(S.app.appStore)}"></label><label class="fld"><span>Google Play link</span><input data-app="googlePlay" value="${esc(S.app.googlePlay)}"></label></section>
<section class="card grid2"><h2 class="fld--full">Analytics &amp; tracking</h2><p class="muted fld--full">Trackers load only after a visitor accepts cookies, and only when an ID is entered here.</p><label class="fld"><span>GA4 measurement ID</span><input data-an="ga4" value="${esc(S.analytics.ga4)}" placeholder="G-XXXXXXX"></label><label class="fld"><span>Meta Pixel ID</span><input data-an="metaPixel" value="${esc(S.analytics.metaPixel)}"></label><label class="fld"><span>Google Ads ID</span><input data-an="adsId" value="${esc(S.analytics.adsId)}" placeholder="AW-XXXXXXX"></label><label class="fld"><span>Search Console verification code</span><input data-an="gsc" value="${esc(S.analytics.gsc)}"></label></section>`;
  v.oninput = v.onchange = (e) => { const t = e.target, d = t.dataset; if (d.s) S[d.s] = t.value; if (d.c) S.confirmed[d.c] = t.checked; if (d.app) S.app[d.app] = t.type === "checkbox" ? t.checked : t.value; if (d.an) S.analytics[d.an] = t.value.trim(); st.dirty = true; };
  $("#save").onclick = async () => { try { if (!/^\d{11,13}$/.test(S.whatsapp.replace(/\D/g, ""))) return toast("WhatsApp number needs the country code, e.g. 917674843137", 1); S.whatsapp = S.whatsapp.replace(/\D/g, ""); await saveSection("settings", S); } catch (x) { toast(x.message, 1); } };
}
// ---------------- backup ----------------
function backup(v) {
  v.innerHTML = `<h1>Backup</h1><section class="card"><p>A full backup (site content, all leads and feedback) is saved automatically every day and the last 14 days are kept. You can also download a copy now.</p><button class="b b--p" id="dl" type="button">Download backup (JSON)</button><p class="muted">Uploaded images stay in secure storage and are referenced by the backup.</p></section>`;
  $("#dl").onclick = () => download("admin/backup", `jauhari-backup-${new Date().toISOString().slice(0, 10)}.json`).catch((x) => toast(x.message, 1));
}
boot();
