/* A tiny Supabase client used only by the admin panel: login, database and image storage.
   Written without any third-party code so nothing else can touch your admin login. */
(() => {
  const C = window.HWS_CONFIG || {};
  const BASE = (C.SUPABASE_URL || "").replace(/\/+$/, "");
  const KEY = C.SUPABASE_ANON_KEY || "";
  const STORE = "hws-admin-session";

  const read = () => { try { return JSON.parse(localStorage.getItem(STORE)); } catch { return null; } };
  const write = (s) => { try { s ? localStorage.setItem(STORE, JSON.stringify(s)) : localStorage.removeItem(STORE); } catch { /* blocked */ } };
  let session = read();

  class SbError extends Error {
    constructor(message, status, code) { super(message); this.status = status; this.code = code; }
  }

  async function call(path, { method = "GET", headers = {}, body, token } = {}) {
    const h = { apikey: KEY, ...headers };
    if (token) h.Authorization = "Bearer " + token;
    const res = await fetch(BASE + path, { method, headers: h, body });
    const raw = await res.text();
    let data = null;
    try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
    if (!res.ok) {
      const msg = (data && (data.message || data.error_description || data.msg || data.error)) || res.statusText || "Request failed";
      throw new SbError(msg, res.status, data && (data.code || data.error_code));
    }
    return data;
  }

  function keep(r) {
    session = {
      access_token: r.access_token, refresh_token: r.refresh_token,
      expires_at: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600),
      user: r.user || (session && session.user) || null
    };
    write(session);
  }

  async function token() {
    if (!session) throw new SbError("Please log in.", 401, "no_session");
    if (session.expires_at - Date.now() / 1000 > 60) return session.access_token;
    try {
      keep(await call("/auth/v1/token?grant_type=refresh_token", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      }));
      return session.access_token;
    } catch (e) {
      if (e instanceof SbError && (e.status === 400 || e.status === 401)) { session = null; write(null); throw new SbError("Your login expired. Please log in again.", 401, "expired"); }
      throw e; // offline: keep the session, try again later
    }
  }

  const authed = async (path, opts = {}) => call(path, { ...opts, token: await token() });
  const json = { "Content-Type": "application/json" };
  const pathOf = (p) => p.split("/").map(encodeURIComponent).join("/");

  window.HWS_SB = {
    SbError,
    configured: /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$))/.test(BASE) && KEY.length > 20,
    loggedIn: () => !!session,
    email: () => (session && session.user && session.user.email) || "",

    async signIn(email, password) {
      keep(await call("/auth/v1/token?grant_type=password", { method: "POST", headers: json, body: JSON.stringify({ email, password }) }));
    },
    async signOut() {
      const t = session && session.access_token;
      session = null; write(null);
      if (t) { try { await call("/auth/v1/logout?scope=local", { method: "POST", token: t }); } catch { /* already signed out locally */ } }
    },

    rpc: (fn, args = {}) => authed("/rest/v1/rpc/" + fn, { method: "POST", headers: json, body: JSON.stringify(args) }),
    select: (table, query = "") => authed(`/rest/v1/${table}?${query}`),
    async insert(table, row) {
      const r = await authed(`/rest/v1/${table}`, { method: "POST", headers: { ...json, Prefer: "return=representation" }, body: JSON.stringify(row) });
      return r && r[0];
    },
    async update(table, query, patch) {
      const r = await authed(`/rest/v1/${table}?${query}`, { method: "PATCH", headers: { ...json, Prefer: "return=representation" }, body: JSON.stringify(patch) });
      if (!r || !r.length) throw new SbError("Nothing was changed. You may not be allowed to do this.", 403, "no_rows");
      return r[0];
    },
    async remove(table, query) {
      const r = await authed(`/rest/v1/${table}?${query}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
      if (!r || !r.length) throw new SbError("Nothing was deleted. You may not be allowed to do this.", 403, "no_rows");
    },

    async upload(bucket, path, blob) {
      const fd = new FormData();
      fd.append("cacheControl", "31536000");
      fd.append("", blob);
      await authed(`/storage/v1/object/${bucket}/${pathOf(path)}`, { method: "POST", headers: { "x-upsert": "false" }, body: fd });
      return `${BASE}/storage/v1/object/public/${bucket}/${pathOf(path)}`;
    },
    removeFiles: (bucket, paths) => authed(`/storage/v1/object/${bucket}`, { method: "DELETE", headers: json, body: JSON.stringify({ prefixes: paths }) }),
    pathInBucket(url, bucket) {
      const head = `${BASE}/storage/v1/object/public/${bucket}/`;
      return typeof url === "string" && url.startsWith(head) ? url.slice(head.length).split("/").map(decodeURIComponent).join("/") : null;
    }
  };
})();
