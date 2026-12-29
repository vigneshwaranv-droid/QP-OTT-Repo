// QP Client Studio API — one Vercel serverless function.
// Storage: Upstash Redis over its REST API (env KV_REST_API_URL / KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL / _TOKEN).
// Team access: one shared password in env TEAM_PASSWORD. Sessions are signed cookies; changing the password signs everyone out.
"use strict";
const crypto = require("crypto");

const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const PASSWORD = process.env.TEAM_PASSWORD || "";
const COOKIE = "qp_studio";
const DAY = 86400;

// ---------------------------------------------------------------- redis
let mock = null; // in-memory stand-in for local tests (STUDIO_MOCK=1)
async function redis(...cmd) {
  if (process.env.STUDIO_MOCK === "1") return mockCmd(cmd);
  if (!RURL || !RTOK) throw Object.assign(new Error("The database isn't connected yet."), { status: 503 });
  const r = await fetch(RURL, { method: "POST", headers: { Authorization: `Bearer ${RTOK}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw Object.assign(new Error("Database error: " + (j.error || r.status)), { status: 502 });
  return j.result;
}
function mockCmd([op, k, ...a]) {
  mock = mock || { s: new Map(), h: new Map(), set: new Map() };
  const S = mock.s, H = mock.h, Z = mock.set;
  switch (op) {
    case "GET": return S.has(k) ? S.get(k) : null;
    case "SET": S.set(k, String(a[0])); return "OK";
    case "DEL": { let n = 0; for (const x of [k, ...a]) { n += S.delete(x) || H.delete(x) || Z.delete(x) ? 1 : 0; } return n; }
    case "INCR": { const v = Number(S.get(k) || 0) + 1; S.set(k, String(v)); return v; }
    case "EXPIRE": return 1;
    case "HSET": { const h = H.get(k) || new Map(); h.set(a[0], String(a[1])); H.set(k, h); return 1; }
    case "HGET": return (H.get(k) || new Map()).get(a[0]) ?? null;
    case "HDEL": return (H.get(k) || new Map()).delete(a[0]) ? 1 : 0;
    case "HGETALL": return [...(H.get(k) || new Map())].flat();
    case "SADD": { const z = Z.get(k) || new Set(); z.add(a[0]); Z.set(k, z); return 1; }
    case "SMEMBERS": return [...(Z.get(k) || [])];
    case "EVAL": { // only the compare-and-set script below
      const [, , docKey, revKey, doc, expect] = [k, ...a];
      if (String(S.get(revKey) || "0") !== String(expect)) return 0;
      S.set(docKey, doc); S.set(revKey, String(Number(S.get(revKey) || 0) + 1)); return 1;
    }
    default: throw new Error("mock: " + op);
  }
}
// save the doc only if nobody saved since we loaded it
const CAS = "if (redis.call('GET', KEYS[2]) or '0') == ARGV[2] then redis.call('SET', KEYS[1], ARGV[1]); redis.call('INCR', KEYS[2]); return 1 else return 0 end";

// ---------------------------------------------------------------- helpers
const b64u = (buf) => Buffer.from(buf).toString("base64url");
const sha = (s) => crypto.createHash("sha256").update(s).digest();
const secret = () => sha("qp-studio|" + PASSWORD + "|" + RTOK);
const sign = (payload) => { const p = b64u(JSON.stringify(payload)); return p + "." + b64u(crypto.createHmac("sha256", secret()).update(p).digest()); };
function verify(tok) {
  if (!tok || !PASSWORD) return null;
  const [p, s] = tok.split("."); if (!p || !s) return null;
  const want = crypto.createHmac("sha256", secret()).update(p).digest(), got = Buffer.from(s, "base64url");
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  try { const o = JSON.parse(Buffer.from(p, "base64url").toString()); return o.exp > Date.now() / 1000 ? o : null; } catch { return null; }
}
const id = (n = 12) => b64u(crypto.randomBytes(n)).replace(/[-_]/g, "x");
const cookies = (req) => Object.fromEntries(String(req.headers.cookie || "").split(/;\s*/).filter(Boolean).map((c) => { const i = c.indexOf("="); return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))]; }));
function send(res, status, body, headers = {}) {
  res.statusCode = status;
  for (const [k, v] of Object.entries({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers })) res.setHeader(k, v);
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
async function readBody(req) {
  if (req.body !== undefined && req.body !== null && req.body !== "") return typeof req.body === "string" ? JSON.parse(req.body) : Buffer.isBuffer(req.body) ? JSON.parse(req.body.toString()) : req.body;
  const chunks = []; for await (const c of req) chunks.push(c);
  const t = Buffer.concat(chunks).toString(); return t ? JSON.parse(t) : {};
}
const summary = (d) => ({ id: d.id, name: d.name, colors: d.brand && d.brand.colors, logo: d.brand && (d.brand.logoDark || d.brand.logoLight || null), pages: (d.pages || []).length, updatedAt: d.updatedAt, updatedBy: d.updatedBy, createdAt: d.createdAt, createdBy: d.createdBy, share: !!(d.share && d.share.enabled) });
const clean = (s, n = 60) => String(s || "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, n);

// ---------------------------------------------------------------- handler
module.exports = async (req, res) => {
  const url = new URL(req.url, "http://x"), op = url.searchParams.get("op") || "";
  const method = req.method || "GET";
  try {
    // ---- public: assets and view-only links
    if (op === "asset" && method === "GET") {
      const a = await redis("GET", "asset:" + clean(url.searchParams.get("id"), 40));
      if (!a) return send(res, 404, { error: "Not found" });
      const { type, data } = JSON.parse(a);
      const file = Buffer.from(data, "base64"), video = type.startsWith("video/");
      const m = video && /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || "")); // Safari only plays video served in ranges
      let part = file, status = 200; const extra = video ? { "Accept-Ranges": "bytes" } : {};
      if (m && (m[1] || m[2])) {
        const from = m[1] ? Number(m[1]) : Math.max(0, file.length - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), file.length - 1) : file.length - 1;
        if (from > to) return send(res, 416, "", { "Content-Range": `bytes */${file.length}` });
        part = file.subarray(from, to + 1); status = 206; extra["Content-Range"] = `bytes ${from}-${to}/${file.length}`;
      }
      return send(res, status, part, { ...extra, "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox", "Access-Control-Allow-Origin": "*" });
    }
    if (op === "view" && method === "GET") {
      const cid = await redis("GET", "share:" + clean(url.searchParams.get("t"), 40));
      const raw = cid && await redis("GET", "client:" + cid);
      if (!raw) return send(res, 404, { error: "This link isn't active." });
      const d = JSON.parse(raw);
      if (!d.share || !d.share.enabled) return send(res, 404, { error: "This link isn't active." });
      const { share, ...doc } = d; // share token not exposed
      const strip = (b) => { if (b && b.notes) delete b.notes; }; // internal notes never go to client links
      for (const p of doc.pages || []) for (const b of p.blocks || []) strip(b);
      if (doc.chrome) Object.values(doc.chrome).forEach(strip);
      return send(res, 200, { doc });
    }

    // ---- sign in / out
    if (op === "login" && method === "POST") {
      if (!PASSWORD) return send(res, 503, { error: "The team password isn't set up yet. Add TEAM_PASSWORD in Vercel → Settings → Environment Variables." });
      const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "x").split(",")[0].trim();
      const tries = await redis("INCR", "login:" + ip); if (tries === 1) await redis("EXPIRE", "login:" + ip, 900);
      if (tries > 10) return send(res, 429, { error: "Too many attempts. Try again in 15 minutes." });
      const b = await readBody(req), name = clean(b.name, 40);
      const ok = crypto.timingSafeEqual(sha(String(b.password || "")), sha(PASSWORD));
      if (!ok) { await new Promise((r) => setTimeout(r, 600)); return send(res, 401, { error: "That password isn't right." }); }
      if (!name) return send(res, 400, { error: "Add your name so the team can see who edited what." });
      const tok = sign({ name, exp: Math.floor(Date.now() / 1000) + 30 * DAY });
      const secure = (req.headers["x-forwarded-proto"] || "https") === "https" ? "; Secure" : "";
      return send(res, 200, { name }, { "Set-Cookie": `${COOKIE}=${tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * DAY}${secure}` });
    }
    if (op === "logout") return send(res, 200, { ok: true }, { "Set-Cookie": `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` });

    // ---- everything else needs a session
    const me = verify(cookies(req)[COOKIE]);
    if (op === "me") return send(res, 200, { me: me ? { name: me.name } : null, setup: { password: !!PASSWORD, database: !!(RURL && RTOK) || process.env.STUDIO_MOCK === "1" } });
    if (!me) return send(res, 401, { error: "Please sign in." });
    if (method !== "GET" && req.headers["x-qp"] !== "1") return send(res, 400, { error: "Bad request." }); // blocks cross-site form posts

    if (op === "clients" && method === "GET") {
      const flat = (await redis("HGETALL", "clients")) || [];
      const list = []; for (let i = 0; i < flat.length; i += 2) { try { list.push(JSON.parse(flat[i + 1])); } catch { /* skip */ } }
      list.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
      return send(res, 200, { clients: list });
    }
    if (op === "client" && method === "POST") { // create (or duplicate)
      const b = await readBody(req), now = new Date().toISOString(), cid = id(9);
      const d = { ...(b.doc || {}), id: cid, name: clean(b.doc && b.doc.name, 60) || "New client", createdAt: now, createdBy: me.name, updatedAt: now, updatedBy: me.name, share: { enabled: false } };
      await redis("SET", "client:" + cid, JSON.stringify(d)); await redis("SET", "rev:" + cid, "1");
      await redis("HSET", "clients", cid, JSON.stringify(summary(d)));
      return send(res, 200, { doc: d, rev: 1 });
    }
    const cid = clean(url.searchParams.get("id"), 20);
    if (op === "client" && method === "GET") {
      const raw = await redis("GET", "client:" + cid); if (!raw) return send(res, 404, { error: "Client not found." });
      return send(res, 200, { doc: JSON.parse(raw), rev: Number(await redis("GET", "rev:" + cid) || 1) });
    }
    if (op === "client" && method === "PUT") {
      const b = await readBody(req), raw = await redis("GET", "client:" + cid);
      if (!raw) return send(res, 404, { error: "Client not found." });
      const old = JSON.parse(raw), now = new Date().toISOString();
      const d = { ...b.doc, id: cid, createdAt: old.createdAt, createdBy: old.createdBy, share: old.share, name: clean(b.doc.name, 60) || old.name, updatedAt: now, updatedBy: me.name };
      const body = JSON.stringify(d);
      if (body.length > 900000) return send(res, 413, { error: "This client is too large to save. Remove some pages or images." });
      const ok = await redis("EVAL", CAS, 2, "client:" + cid, "rev:" + cid, body, String(b.rev));
      if (!ok) { const cur = await redis("GET", "client:" + cid); return send(res, 409, { error: "Someone else changed this client.", doc: JSON.parse(cur), rev: Number(await redis("GET", "rev:" + cid)) }); }
      await redis("HSET", "clients", cid, JSON.stringify(summary(d)));
      return send(res, 200, { rev: Number(b.rev) + 1, updatedAt: now, updatedBy: me.name });
    }
    if (op === "client" && method === "DELETE") {
      const raw = await redis("GET", "client:" + cid);
      if (raw) { const d = JSON.parse(raw); if (d.share && d.share.token) await redis("DEL", "share:" + d.share.token); }
      for (const a of (await redis("SMEMBERS", "assets:" + cid)) || []) await redis("DEL", "asset:" + a);
      await redis("DEL", "client:" + cid, "rev:" + cid, "assets:" + cid); await redis("HDEL", "clients", cid);
      return send(res, 200, { ok: true });
    }
    if (op === "share" && method === "POST") {
      const b = await readBody(req), raw = await redis("GET", "client:" + cid); if (!raw) return send(res, 404, { error: "Client not found." });
      const d = JSON.parse(raw), share = d.share || {};
      if (b.enabled && !share.token) share.token = id(12);
      if (b.reset && share.token) { await redis("DEL", "share:" + share.token); share.token = id(12); }
      share.enabled = !!b.enabled;
      if (share.token) { if (share.enabled) await redis("SET", "share:" + share.token, cid); else await redis("DEL", "share:" + share.token); }
      d.share = share; await redis("SET", "client:" + cid, JSON.stringify(d)); await redis("HSET", "clients", cid, JSON.stringify(summary(d)));
      return send(res, 200, { share });
    }
    if (op === "share" && method === "GET") {
      const raw = await redis("GET", "client:" + cid); if (!raw) return send(res, 404, { error: "Client not found." });
      return send(res, 200, { share: JSON.parse(raw).share || { enabled: false } });
    }
    if (op === "asset" && method === "POST") {
      const b = await readBody(req), type = clean(b.type, 60);
      if (!/^(image\/(png|jpeg|webp|gif|svg\+xml)|video\/(mp4|webm)|font\/(woff2?|ttf|otf)|application\/(font-woff2?|x-font-ttf|x-font-otf|octet-stream))$/.test(type)) return send(res, 400, { error: "Unsupported file type." });
      if (!b.data || b.data.length > 3_000_000) return send(res, 413, { error: "File too large (max about 2 MB)." });
      const aid = id(15);
      await redis("SET", "asset:" + aid, JSON.stringify({ type: type === "image/svg+xml" ? "image/svg+xml" : type, data: b.data }));
      if (cid) await redis("SADD", "assets:" + cid, aid);
      return send(res, 200, { id: aid, url: "/api/studio?op=asset&id=" + aid });
    }
    return send(res, 404, { error: "Unknown request." });
  } catch (e) {
    return send(res, e.status || 500, { error: e.message || "Something went wrong." });
  }
};
