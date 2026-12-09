// ALIMAXS — backend (Netlify Functions + Netlify Blobs). Alohida server yoki baza (Supabase) kerak emas.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const config = { path: "/api/*" };

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra } });

class HttpErr extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
const E = (m, s) => { throw new HttpErr(m, s); };

/* ---------- Kirish (login) ---------- */
const SECRET = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
const sign = (p) => crypto.createHmac("sha256", SECRET()).update(p).digest("base64url");
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const makeToken = () => { const p = Buffer.from(JSON.stringify({ exp: Date.now() + 1000 * 60 * 60 * 24 * 30 })).toString("base64url"); return p + "." + sign(p); };
function isAuthed(req) {
  const t = (req.headers.get("authorization") || "").replace("Bearer ", "");
  const [payload, sig] = t.split(".");
  if (!payload || !sig || !SECRET() || !safeEq(sig, sign(payload))) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}

/* ---------- Yordamchilar ---------- */
const STATUSES = ["Yangi", "Tasdiqlandi", "Yo‘lda", "Yetkazildi", "Bekor"];
const str = (v, n) => String(v ?? "").slice(0, n);
const num = (v, d = 0) => { const x = Number(v); return Number.isFinite(x) ? x : d; };
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const hv = (p) => Array.isArray(p.vals) && p.vals.length > 0;
const fixSt = (p) => { if (hv(p)) p.st = Object.values(p.vs || {}).reduce((a, b) => a + (+b || 0), 0); };
const price = (p) => (p.dOn && p.disc > 0 ? Math.round(p.p * (1 - p.disc / 100)) : p.p);
const cust = (o) => ({ ...o, items: o.items.map(({ cost, ...i }) => i) });   // mijozga tannarx ko‘rsatilmaydi
const pub = (p) => { const { c, ...r } = p; return r; };            // tannarx mijozga ko‘rinmaydi
const safeUrl = (u) => { u = str(u, 300); return /^(\/api\/img\/[\w-]+|https:\/\/[^\s"'<>()]+)$/.test(u) ? u : ""; };
const okey = (id) => { const m = /^AL-(\d{1,9})$/.exec(String(id)); return m ? "o/" + String(+m[1]).padStart(8, "0") : null; };

function cleanProduct(x) {
  if (!x || typeof x !== "object") E("Noto‘g‘ri mahsulot");
  const vals = Array.isArray(x.vals) ? x.vals.slice(0, 80).map((v) => str(v, 30)) : [];
  const vs = {};
  if (x.vs && typeof x.vs === "object") for (const k of Object.keys(x.vs)) if (vals.includes(k)) vs[k] = Math.max(0, Math.floor(num(x.vs[k])));
  const des = (Array.isArray(x.des) ? x.des : []).slice(0, 40).map((d) => ({
    id: str(d && d.id, 20) || Math.random().toString(36).slice(2, 8), n: str(d && d.n, 60),
    c: /^#[0-9a-f]{6}$/i.test(d && d.c) ? d.c : "#111111", img: safeUrl(d && d.img) }));
  const p = {
    id: str(x.id, 40), n: str(x.n, 120).trim(), type: str(x.type, 20) || "boshqa", cat: str(x.cat, 40),
    p: Math.max(0, Math.round(num(x.p))), c: Math.max(0, Math.round(num(x.c))), st: Math.max(0, Math.floor(num(x.st))),
    on: x.on ? 1 : 0, disc: Math.min(90, Math.max(0, Math.round(num(x.disc)))), dOn: x.dOn ? 1 : 0,
    img: safeUrl(x.img), d: str(x.d, 1500), vals, vs, des };
  if (!p.id || !p.n || !(p.p > 0)) E("Nom va narx kerak");
  if (!p.des.length) p.des = [{ id: "std", n: "Standart", c: "#111111", img: "" }];
  fixSt(p);
  return p;
}
const cleanSet = (s) => { const o = {}; for (const k of ["phone", "wa", "tg", "ig", "card", "cardn"]) if (s && s[k] !== undefined) o[k] = str(s[k], 80).trim(); return o; };
const cleanPromos = (l) => (Array.isArray(l) ? l : []).slice(0, 100).map((x) => ({ code: str(x && x.code, 30).trim().toUpperCase(), type: x && x.type === "sum" ? "sum" : "pct", val: Math.max(0, num(x && x.val)) })).filter((x) => x.code && x.val > 0);

/* ---------- Ombor (stock) ---------- */
function takeStock(arr, pid, opt, q) {
  const p = arr.find((x) => x.id === pid);
  if (!p || !p.on) E("Mahsulot topilmadi");
  if (hv(p)) {
    if (!own(p.vs, opt)) E("Variant tanlanmagan: " + p.n);
    if (p.vs[opt] < q) E("Omborda yetarli emas: " + p.n, 409);
    p.vs[opt] -= q; fixSt(p);
  } else {
    if ((p.st || 0) < q) E("Omborda yetarli emas: " + p.n, 409);
    p.st -= q;
  }
}
function giveStock(arr, pid, opt, q) {
  const p = arr.find((x) => x.id === pid);
  if (!p) return;
  if (hv(p)) { if (opt) { p.vs[opt] = Math.max(0, (p.vs[opt] || 0) + q); fixSt(p); } }
  else p.st = Math.max(0, (p.st || 0) + q);
}

export default async (req, context) => {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/?/, "");
  const m = req.method;
  const db = getStore("alimaxs");
  const imgs = getStore("alimaxs-images");
  const ip = str((context && context.ip) || req.headers.get("x-nf-client-connection-ip") || "0", 60).replace(/[^\w.:-]/g, "");

  let _seed;
  const seed = async () => { if (_seed) return _seed; try { _seed = await (await fetch(new URL("/data/seed.json", req.url))).json(); } catch { _seed = { products: [], set: {}, promos: [] }; } return _seed; };
  const initP = async () => ((await seed()).products || []).map(cleanProduct);
  const initM = async () => { const s = await seed(); return { set: cleanSet(s.set || {}), promos: cleanPromos(s.promos || []) }; };
  const loadP = async () => (await db.get("products", { type: "json" })) || (await initP());
  const loadM = async () => (await db.get("meta", { type: "json" })) || (await initM());

  // Bir vaqtda ko‘p kishi yozganda ma’lumot yo‘qolmasligi uchun: o‘qi → o‘zgartir → shartli yoz → kerak bo‘lsa qayta urin
  async function mutate(key, init, fn) {
    for (let i = 0; i < 8; i++) {
      const r = await db.getWithMetadata(key, { type: "json" });
      const cur = r && r.data != null ? r.data : await init();
      const out = await fn(cur);
      const res = await db.setJSON(key, cur, r && r.etag ? { onlyIfMatch: r.etag } : { onlyIfNew: true });
      if (!res || res.modified !== false) return out;
      await new Promise((x) => setTimeout(x, 30 + Math.random() * 120));
    }
    E("Server band. Bir necha soniyadan keyin qayta urinib ko‘ring", 503);
  }
  const cnt = async (k) => ((await db.get(k, { type: "json" })) || { n: 0 }).n;
  const inc = async (k) => { try { await db.setJSON(k, { n: (await cnt(k)) + 1 }); } catch {} };

  const listOrders = async (limit) => {
    const { blobs } = await db.list({ prefix: "o/" });
    const keys = blobs.map((b) => b.key).sort().slice(-limit).reverse();
    const out = [];
    for (let i = 0; i < keys.length; i += 25) {
      const chunk = await Promise.all(keys.slice(i, i + 25).map((k) => db.get(k, { type: "json" })));
      for (const r of chunk) if (r && r.order) out.push(r.order);
    }
    return out;
  };

  try {
    /* ===== OCHIQ ===== */
    if (route === "store" && m === "GET") {
      const [arr, meta] = await Promise.all([loadP(), loadM()]);
      return json({ products: arr.filter((p) => p.on).map(pub), set: meta.set || {} },
        200, { "Cache-Control": "public, max-age=10, s-maxage=20, stale-while-revalidate=60" });
    }

    if (route === "promo" && m === "POST") {
      const b = await req.json(); const code = str(b.code, 30).trim().toUpperCase();
      const pm = ((await loadM()).promos || []).find((x) => x.code === code);
      return json(pm ? { code: pm.code, type: pm.type, val: pm.val } : null);
    }

    if (route === "orders" && m === "POST") {
      const b = await req.json();
      const rq = str(b.req, 64);
      if (rq) { // takroriy yuborish: eski buyurtmani qaytaramiz
        const ex = await db.get("req/" + rq, { type: "json" });
        if (ex) { const o = await db.get(ex.k, { type: "json" }); if (o) return json({ id: o.order.id, token: o.token, order: cust(o.order) }); }
      }
      const name = str(b.name, 100).trim(), phone = str(b.phone, 30).trim(), addr = str(b.addr, 300).trim();
      const ch = ["wa", "tg", "ig"].includes(b.ch) ? b.ch : "wa";
      if (name.length < 2) E("Ism noto‘g‘ri");
      const dig = phone.replace(/\D/g, "");
      if (dig.length < 9 || dig.length > 15) E("Telefon raqami noto‘g‘ri");
      if (addr.length < 4) E("Manzil noto‘g‘ri");
      if (!Array.isArray(b.items) || b.items.length < 1 || b.items.length > 30) E("Savat bo‘sh yoki juda katta");
      const hour = new Date().toISOString().slice(0, 13);
      const kp = `rl/p/${dig}/${hour}`, ki = `rl/i/${ip}/${hour}`;
      if ((await cnt(kp)) >= 5 || (await cnt(ki)) >= 40) E("Juda ko‘p buyurtma. Keyinroq urinib ko‘ring", 429);

      const { items, sub } = await mutate("products", initP, async (arr) => {
        const items = []; let sub = 0;
        for (const it of b.items) {
          const q = Math.floor(num(it && it.q));
          if (!(q >= 1 && q <= 50)) E("Miqdor noto‘g‘ri");
          const pid = str(it.pid, 40), opt = str(it.opt, 30);
          const p0 = arr.find((x) => x.id === pid);
          if (!p0 || !p0.on) E("Mahsulot topilmadi");
          const d = (p0.des || []).find((x) => x.id === str(it.des, 20));
          const pr = price(p0);
          takeStock(arr, pid, opt, q);
          items.push({ pid, n: p0.n, t: p0.type, des: d ? d.n : "", model: hv(p0) ? opt : "", p: pr, cost: p0.c || 0, q });
          sub += pr * q;
        }
        return { items, sub };
      });

      let disc = 0;
      const code = str(b.promo, 30).trim().toUpperCase();
      if (code) { const pm = ((await loadM()).promos || []).find((x) => x.code === code); if (pm) disc = pm.type === "pct" ? Math.round(sub * pm.val / 100) : Math.min(pm.val, sub); }
      const total = sub - disc;

      let rec = null, key = null;
      try {
        for (let i = 0; i < 12 && !rec; i++) {
          const s = await db.get("seq", { type: "json" });
          const n = ((s && s.n) || 1000) + 1;
          await db.setJSON("seq", { n });
          const k = "o/" + String(n).padStart(8, "0");
          const order = { id: "AL-" + n, name, phone, addr, ch, items, total, disc, status: "Yangi", pay: "", ts: Date.now() };
          const r = { token: crypto.randomBytes(12).toString("hex"), order };
          const res = await db.setJSON(k, r, { onlyIfNew: true });
          if (!res || res.modified !== false) { rec = r; key = k; }
        }
        if (!rec) E("Buyurtmani saqlab bo‘lmadi", 503);
      } catch (e) { // saqlanmasa, ombor qaytariladi
        await mutate("products", initP, async (arr) => { for (const it of items) giveStock(arr, it.pid, it.model, it.q); }).catch(() => {});
        throw e;
      }
      if (rq) await db.setJSON("req/" + rq, { k: key }).catch(() => {});
      await Promise.all([inc(kp), inc(ki)]);
      return json({ id: rec.order.id, token: rec.token, order: cust(rec.order) });
    }

    if (route === "my" && m === "POST") {
      const b = await req.json(); const out = [];
      for (const e of (Array.isArray(b.list) ? b.list : []).slice(0, 60)) {
        const k = okey(e && e.id); if (!k) continue;
        const r = await db.get(k, { type: "json" });
        if (r && safeEq(r.token, str(e.token, 80))) out.push(cust(r.order));
      }
      return json(out);
    }

    if (route === "status") { // tekshiruv: /api/status (maxfiy ma’lumot yo‘q)
      let blobs = "ok"; try { await db.get("seq", { type: "json" }); } catch (e) { blobs = "xato: " + e.message; }
      return json({ api: "ok", ADMIN_USER: !!process.env.ADMIN_USER, ADMIN_PASSWORD: !!process.env.ADMIN_PASSWORD, SESSION_SECRET: !!process.env.SESSION_SECRET, blobs });
    }

    if (route === "find" && m === "POST") { // boshqa qurilmada buyurtmani raqam + telefon bilan topish
      const b = await req.json(); const k = okey(b.id); const dig = str(b.phone, 30).replace(/\D/g, "");
      const kf = `rl/f/${ip}/${new Date().toISOString().slice(0, 13)}`;
      if ((await cnt(kf)) >= 20) E("Juda ko‘p urinish. Keyinroq urinib ko‘ring", 429);
      await inc(kf);
      const r = k && dig.length >= 9 ? await db.get(k, { type: "json" }) : null;
      if (!r || String(r.order.phone).replace(/\D/g, "").slice(-9) !== dig.slice(-9)) E("Buyurtma topilmadi. Raqam va telefonni tekshiring", 404);
      return json({ token: r.token, order: cust(r.order) });
    }

    if (route.startsWith("img/") && m === "GET") {
      const r = await imgs.getWithMetadata(route.slice(4), { type: "arrayBuffer" });
      if (!r) return new Response("Topilmadi", { status: 404 });
      return new Response(r.data, { headers: { "Content-Type": (r.metadata && r.metadata.type) || "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
    }

    if (route === "login" && m === "POST") {
      const { user, password } = await req.json();
      if (!process.env.ADMIN_PASSWORD) return json({ error: "Netlify'da ADMIN_PASSWORD sozlanmagan" }, 500);
      const okUser = safeEq(user || "", process.env.ADMIN_USER || "admin");
      const okPass = safeEq(password || "", process.env.ADMIN_PASSWORD);
      if (!okUser || !okPass) { await new Promise((r) => setTimeout(r, 800)); return json({ error: "Login yoki parol noto‘g‘ri" }, 401); }
      return json({ token: makeToken() });
    }

    /* ===== FAQAT ADMIN ===== */
    if (!isAuthed(req)) return json({ error: "Kirish kerak" }, 401);

    if (route === "check") return json({ ok: true });

    if (route === "ping") {
      const { blobs } = await db.list({ prefix: "o/" });
      return json({ sig: crypto.createHash("md5").update(blobs.map((b) => b.key + (b.etag || "")).join("|")).digest("hex"), n: blobs.length });
    }

    if (route === "admin" && m === "GET") {
      const [products, meta, orders] = await Promise.all([loadP(), loadM(), listOrders(300)]);
      return json({ products, orders, promos: meta.promos || [], set: meta.set || {} });
    }

    if (route === "product" && m === "PUT") {
      const b = await req.json(); const cp = cleanProduct(b.product); const snap = b.snap;
      await mutate("products", initP, async (arr) => {
        const i = arr.findIndex((x) => x.id === cp.id), np = { ...cp };
        if (i >= 0 && snap) { // admin ochib turgan paytda mijozlar sotib olgan qoldiq ustiga yozilib ketmasin (farq qo‘shiladi)
          const cur = arr[i];
          if (hv(np)) {
            for (const k of Object.keys(np.vs)) {
              const sv = own(snap.vs, k) ? num(snap.vs[k]) : null, cv = own(cur.vs, k) ? cur.vs[k] : null;
              if (sv !== null && cv !== null) np.vs[k] = Math.max(0, cv + (np.vs[k] - sv));
            }
            fixSt(np);
          } else if (snap.st != null) np.st = Math.max(0, (cur.st || 0) + (np.st - num(snap.st)));
        }
        if (i >= 0) arr[i] = np; else arr.unshift(np);
      });
      return json({ ok: true });
    }
    if (route === "product" && m === "DELETE") {
      const id = str(url.searchParams.get("id"), 40);
      await mutate("products", initP, async (arr) => { const i = arr.findIndex((x) => x.id === id); if (i >= 0) arr.splice(i, 1); });
      return json({ ok: true });
    }
    if (route === "stock" && m === "POST") {
      const b = await req.json(); const q = Math.round(num(b.delta));
      await mutate("products", initP, async (arr) => giveStock(arr, str(b.pid, 40), str(b.opt, 30), q));
      return json({ ok: true });
    }

    if (route === "set" && m === "PUT") {
      const b = await req.json(); const s = cleanSet(b.set);
      await mutate("meta", initM, async (mm) => { mm.set = { ...(mm.set || {}), ...s }; });
      return json({ ok: true });
    }
    if (route === "promos" && m === "PUT") {
      const b = await req.json(); const l = cleanPromos(b.promos);
      await mutate("meta", initM, async (mm) => { mm.promos = l; });
      return json({ ok: true });
    }

    if (route === "upload" && m === "POST") {
      const { data, type } = await req.json();
      if (!data || !/^image\//.test(type || "")) return json({ error: "Faqat rasm" }, 400);
      const id = Date.now().toString(36) + crypto.randomBytes(4).toString("hex");
      await imgs.set(id, Buffer.from(data, "base64"), { metadata: { type } });
      return json({ url: "/api/img/" + id });
    }

    if (route === "orders") {
      if (m === "PATCH") {
        const b = await req.json(); const key = okey(b.id), pt = b.patch || {};
        if (!key) E("Noto‘g‘ri raqam");
        const rec = await db.get(key, { type: "json" });
        if (!rec) E("Topilmadi", 404);
        const o = rec.order; let nst = o.status;
        if (pt.status !== undefined) { if (!STATUSES.includes(pt.status)) E("Noto‘g‘ri holat"); nst = pt.status; }
        const was = o.status === "Bekor", now = nst === "Bekor";
        if (!was && now) await mutate("products", initP, async (arr) => { for (const it of o.items) giveStock(arr, it.pid, it.model, it.q); });
        if (was && !now) await mutate("products", initP, async (arr) => { for (const it of o.items) giveStock(arr, it.pid, it.model, -it.q); });
        o.status = nst;
        if (nst === "Yetkazildi" && !o.doneAt) o.doneAt = Date.now();
        if (nst === "Bekor" && !was) o.cancelAt = Date.now();
        if (pt.pay !== undefined) { o.pay = pt.pay === "ok" ? "ok" : ""; if (o.pay === "ok") { o.payAt = Date.now(); if (o.status === "Yangi") o.status = "Tasdiqlandi"; } }
        await db.setJSON(key, { ...rec, order: o });
        return json({ ok: true });
      }
      if (m === "DELETE") {
        const key = okey(url.searchParams.get("id")); if (!key) E("Noto‘g‘ri raqam");
        await db.delete(key);
        return json({ ok: true });
      }
    }
    return json({ error: "Topilmadi" }, 404);
  } catch (e) {
    return json({ error: e instanceof HttpErr ? e.message : "Server xatosi: " + e.message }, e instanceof HttpErr ? e.status : 500);
  }
};
