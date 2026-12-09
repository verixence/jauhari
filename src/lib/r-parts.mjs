// Shared components used by several pages.
import { esc, pic, wa, WA, SITE, SAMPLE, ico, TC, tc, S, C, catName, prodUrl, isSample, facet, today, catBy } from "./r-core.mjs";
import { APPOINTMENT_TYPES, OCCASIONS, BUDGETS } from "./seed.mjs";
export const hp = `<div class="hpf" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>`;
export const okPanel = (what) => `<div class="fok" data-form-ok hidden tabindex="-1"><p class="eyebrow">Thank you</p><h3>${what}</h3><p>Your reference number is <b class="fok__id" data-ok-id></b>. Please keep it for future communication.</p><p class="fine">Our team will contact you shortly. To speed things up, you can also send your details to us on WhatsApp.</p><a class="btn btn--rose" data-ok-wa href="#" target="_blank" rel="noopener" data-track="whatsapp">${ico.wa}<span>Continue on WhatsApp</span></a></div>`;
export const fErr = `<p class="ferr" role="alert" data-form-err></p>`;
export function card(p, { sizes = "(min-width: 1100px) 24vw, (min-width: 700px) 40vw, 76vw", li = true } = {}) {
  const img = p.images?.[0];
  const link = SITE + prodUrl(p);
  const inner = `<div class="nac__img"><a href="${prodUrl(p)}" tabindex="-1" aria-hidden="true">${pic(img, p.name + (isSample(img) ? " — sample design image" : ""), sizes)}</a>${isSample(img) ? SAMPLE : ""}<button class="wish" type="button" data-wish="${esc(p.id)}" aria-pressed="false" aria-label="Save ${esc(p.name)} to wishlist">${ico.heart}</button></div>
<div class="nac__b"><p class="nac__meta"><span>${esc(catName(p.category))}</span><span>Ref. ${esc(p.id)}</span></p><h3><a href="${prodUrl(p)}">${esc(p.name)}</a></h3>
<div class="nac__act"><a class="btn btn--sm btn--line" href="${prodUrl(p)}">View Details</a><a class="btn btn--sm btn--rose" href="/request-quotation?design=${encodeURIComponent(p.id)}" data-track="quotation">Request Quotation</a><a class="icbtn icbtn--wa" href="${wa(WA.product(p.name, p.id, link))}" target="_blank" rel="noopener" aria-label="WhatsApp enquiry for ${esc(p.name)}" data-track="whatsapp">${ico.wa}</a></div></div>`;
  return li ? `<li class="nac" data-nac data-cat="${esc(p.category)}" data-sub="${esc(p.subcategory || "")}">${inner}</li>` : inner;
}
export const grid = (list, empty) => list.length ? `<ul class="pgrid" role="list" data-pgrid>${list.map((p) => card(p)).join("")}</ul><p class="pgrid__none" data-pgrid-none hidden>No designs in this selection yet. <a href="${wa(WA.general)}" target="_blank" rel="noopener">Ask us on WhatsApp</a> — our team can share what is in the showroom.</p>` : empty;
export const emptyBox = (t, p, cta = "") => `<div class="empty"><p class="empty__t">${t}</p><p>${p}</p>${cta}</div>`;
export function booking({ preset = "", id = "book", title = "Request an appointment" } = {}) {
  return `<div class="bookw" id="${id}"><form class="book" data-form="booking" novalidate aria-labelledby="${id}-t"><h3 id="${id}-t">${title}</h3>
<label class="f f--full"><span>Appointment type</span><select name="type" required>${APPOINTMENT_TYPES.map((t) => `<option${t === preset ? " selected" : ""}>${t}</option>`).join("")}</select></label>
<label class="f"><span>Your name</span><input name="name" autocomplete="name" required maxlength="80"></label>
<label class="f"><span>Contact number</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ ]{10,15}" maxlength="15"></label>
<label class="f"><span>Preferred date</span><input name="date" type="date" required min="${today()}"></label>
<label class="f"><span>Preferred time</span><select name="time" required><option value="">Select</option><option>Morning (11 am – 1 pm)</option><option>Afternoon (1 pm – 4 pm)</option><option>Evening (4 pm – 8 pm)</option></select></label>
<label class="f f--full"><span>Jewellery requirement</span><textarea name="req" rows="2" maxlength="600" placeholder="e.g. bridal set, diamond ring, gifting"></textarea></label>
${hp}${fErr}
<button class="btn btn--rose f--full" type="submit"><span>Request appointment</span>${ico.arrow}</button>
<p class="fine f--full">Appointments are confirmed by our showroom team by phone or WhatsApp. Visiting hours ${S().hours ? esc(S().hours) : "to be announced"}${tc("hours")}.</p></form>${okPanel("Appointment request received")}</div>`;
}
export function rateTable({ big = false } = {}) {
  const r = C().goldRates, blank = !r.k24 && !r.k22 && !r.k18;
  const fmt = (v) => (v === "" || v == null ? "₹ —" : "₹ " + Number(v).toLocaleString("en-IN"));
  if (!r.show) return `<aside class="rate${big ? " rate--big" : ""}" aria-labelledby="gr-t"><div class="rate__h"><h3 id="gr-t">Today’s Gold Rate</h3></div><p>Gold rates are currently not published online. Please call or WhatsApp us for today’s rate.</p><p class="rate__d">Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components.</p></aside>`;
  return `<aside class="rate${big ? " rate--big" : ""}" aria-labelledby="gr-t"><div class="rate__h"><h3 id="gr-t">Today’s Gold Rate</h3>${blank ? `<span class="chip-sample">Sample layout</span>` : ""}</div>
<table><thead><tr><th scope="col">Purity</th><th scope="col">Rate per gram</th></tr></thead><tbody>${[["24K", r.k24], ["22K", r.k22], ["18K", r.k18]].map(([k, v]) => `<tr><th scope="row">${k} Gold</th><td>${fmt(v)}</td></tr>`).join("")}</tbody></table>
<p class="rate__u">Last updated: <span>${r.updatedAt ? esc(new Date(r.updatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })) + " IST" : "— (rates are entered by the showroom team)"}</span></p>
<p class="rate__d">Final jewellery prices depend on weight, purity, making charges, applicable taxes and other components.</p></aside>`;
}
export const fmtDate = (d) => (d ? new Date(d + "T00:00:00+05:30").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "");
export function offerCard(o) {
  return `<article class="ofc"><a href="/offers/${esc(o.slug)}"><div class="ofc__img">${pic(o.banner || "col-gifting", o.title, "(min-width: 900px) 40vw, 90vw")}${isSample(o.banner || "col-gifting") ? SAMPLE : ""}</div><div class="ofc__b"><p class="eyebrow">${o.end ? "Valid till " + fmtDate(o.end) : "Limited period"}</p><h3>${esc(o.title)}</h3><p>${esc(o.summary || o.description || "").slice(0, 160)}</p><span class="cc__go">View offer ${ico.arrow}</span></div></a></article>`;
}
export function testiCard(t) {
  return `<figure class="tst">${t.photo ? `<div class="tst__img">${pic(t.photo, "Photo shared by " + t.name, "(min-width: 900px) 30vw, 90vw")}</div>` : ""}<blockquote><p>${esc(t.text)}</p></blockquote>${t.video ? `<p><a href="${esc(t.video)}" target="_blank" rel="noopener">Watch video testimonial</a></p>` : ""}<figcaption><b>${esc(t.name)}</b>${t.kind ? `<span>${esc(t.kind)}</span>` : ""}</figcaption></figure>`;
}
export const showroomPh = () => `<div class="shw__ph">${facet("shw__facet")}<p><b>Showroom photographs</b><span>Coming soon</span></p></div>`;
export const mapBox = () => `<div class="map" data-map data-q="${esc(S().mapQuery)}"><button type="button" class="map__btn" data-map-load><span>${ico.arrow}</span>Load Google Map</button><p class="map__note">Tolichowki, Hyderabad · Map pin${tc("address")}</p></div>`;
export function infoList() {
  const s = S();
  return `<dl class="info">
<div><dt>Address${tc("address")}</dt><dd>${esc(s.address)}${s.addressAlt ? `<br><small>Google listing: ${esc(s.addressAlt)}</small>` : ""}</dd></div>
<div><dt>Mobile &amp; WhatsApp${tc("whatsapp")}</dt><dd><a href="tel:+${s.whatsapp}" data-track="call">${esc(s.mobile)}</a></dd></div>
<div><dt>Landline</dt><dd><a href="tel:+91${s.landline.replace(/\D/g, "").replace(/^0/, "")}" data-track="call">${esc(s.landline)}</a></dd></div>
<div><dt>Email</dt><dd><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></dd></div>
<div><dt>Opening hours${tc("hours")}</dt><dd>${s.hours ? esc(s.hours) : "To be confirmed"}</dd></div>
</dl>`;
}
export const catLink = (k) => { const c = catBy(k); return c ? `/collections/${c.slug}` : "/collections"; };
export { OCCASIONS, BUDGETS, APPOINTMENT_TYPES };
