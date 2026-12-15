// Admin auth: role PINs (scrypt hashes in env ADMIN_PINS), HMAC-signed httpOnly session cookie, lockout after failed attempts.
import crypto from "node:crypto";
const SECRET = () => process.env.SESSION_SECRET || (process.env.STORE === "fs" ? "local-dev-secret" : "");
const COOKIE = "jh_s", TTL = 8 * 3600;
export const ROLES = {
  management: ["leads", "content", "settings", "testimonials", "backup", "delete"],
  sales: ["leads"],
  content: ["content"],
};
export const can = (role, perm) => !!ROLES[role]?.includes(perm);
export function hashPin(pin, salt = crypto.randomBytes(16).toString("hex")) {
  return `scrypt$${salt}$${crypto.scryptSync(String(pin), salt, 32, { N: 16384, r: 8, p: 1 }).toString("hex")}`;
}
function checkPin(pin) {
  let pins = []; try { pins = JSON.parse(process.env.ADMIN_PINS || "[]"); } catch {}
  for (const { role, hash } of pins) {
    const [, salt, h] = String(hash).split("$");
    if (!salt || !h) continue;
    const got = crypto.scryptSync(String(pin), salt, 32, { N: 16384, r: 8, p: 1 });
    if (crypto.timingSafeEqual(got, Buffer.from(h, "hex"))) return role;
  }
  return null;
}
const b64 = (s) => Buffer.from(s).toString("base64url");
const sign = (v) => crypto.createHmac("sha256", SECRET()).update(v).digest("base64url");
export function makeSession(role) {
  const body = b64(JSON.stringify({ r: role, e: Math.floor(Date.now() / 1000) + TTL, n: crypto.randomBytes(8).toString("hex") }));
  return `${body}.${sign(body)}`;
}
export function readSession(req) {
  if (!SECRET()) return null;
  const m = String(req.headers.cookie || "").match(/(?:^|;\s*)jh_s=([^;]+)/); if (!m) return null;
  const [body, sig] = m[1].split("."); if (!body || !sig) return null;
  const exp = sign(body); if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return null;
  try { const s = JSON.parse(Buffer.from(body, "base64url").toString()); if (s.e < Date.now() / 1000 || !ROLES[s.r]) return null; return { role: s.r }; } catch { return null; }
}
export const cookieSet = (v, secure) => `${COOKIE}=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${TTL}${secure ? "; Secure" : ""}`;
export const cookieClear = (secure) => `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`;
// Lockout: 5 failures per IP within 15 min → 15 min lock; 25 failures site-wide within 1 h → 30 min lock.
// Lockout counters live in memory per function instance (best-effort): no Blob reads/writes for attempts.
// Trade-off: counters reset on cold starts and are not shared across instances; repeated failures also get an exponential delay.
const ATTEMPTS = { ip: {}, g: { n: 0, t: 0, lock: 0 } };
const delay = (n) => new Promise((r) => setTimeout(r, n >= 3 ? Math.min(4000, 250 * 2 ** (n - 3)) : 0));
const ipKey = (ip) => crypto.createHash("sha256").update(String(ip) + SECRET()).digest("hex").slice(0, 16);
export async function attemptLogin(pin, ip) {
  if (!SECRET()) return { ok: false, error: "not_configured", status: 503 };
  const now = Date.now(), k = ipKey(ip);
  const db = ATTEMPTS;
  const a = db.ip[k] || { n: 0, t: now, lock: 0 };
  if (a.lock > now || db.g.lock > now) return { ok: false, error: "locked", retryAfter: Math.ceil((Math.max(a.lock, db.g.lock) - now) / 1000), status: 429 };
  const role = /^\d{6,12}$/.test(String(pin)) ? checkPin(pin) : null;
  if (role) { delete db.ip[k];  return { ok: true, role }; }
  if (now - a.t > 15 * 60e3) { a.n = 0; a.t = now; }
  if (now - db.g.t > 60 * 60e3) { db.g.n = 0; db.g.t = now; }
  a.n++; db.g.n++;
  if (a.n >= 5) a.lock = now + 15 * 60e3;
  if (db.g.n >= 25) db.g.lock = now + 30 * 60e3;
  db.ip[k] = a;
  await delay(a.n);
  for (const [key, v] of Object.entries(db.ip)) if (now - v.t > 24 * 3600e3 && v.lock < now) delete db.ip[key];
  
  return { ok: false, error: a.lock > now ? "locked" : "wrong_pin", left: Math.max(0, 5 - a.n), status: a.lock > now ? 429 : 401 };
}
