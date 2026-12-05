/* Loads your published projects from Supabase, then starts the normal site script.
   If Supabase is not set up, is slow, or is offline, the site falls back to the last
   projects it saw, and then to the list in js/data.js. The site never breaks. */
(() => {
  const C = window.HWS_CONFIG || {};
  const S = window.SITE;
  const CACHE = "hws-projects-v1";
  const WAIT_MS = 2500;

  const start = () => {
    const s = document.createElement("script");
    s.src = "js/site.js";
    s.async = false;
    document.body.append(s);
  };

  const text = (v) => (typeof v === "string" ? v : "");
  const clean = (r) => ({
    slug: text(r.slug), title: text(r.title), description: text(r.description),
    image: text(r.image), width: +r.width || 1600, height: +r.height || 900,
    live: text(r.live), source: text(r.source)
  });
  const valid = (list) => Array.isArray(list) && list.every((r) => r && /^[a-z0-9-]+$/.test(text(r.slug)) && text(r.title));

  async function load() {
    const url = (C.SUPABASE_URL || "").replace(/\/+$/, "");
    if (!/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$))/.test(url) || !C.SUPABASE_ANON_KEY) return; // not set up yet: keep data.js
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), WAIT_MS);
    try {
      const res = await fetch(`${url}/rest/v1/projects?select=slug,title,description,image,width,height,live,source&published=eq.true&order=sort_order.asc,created_at.asc`,
        { headers: { apikey: C.SUPABASE_ANON_KEY }, signal: ctl.signal });
      if (!res.ok) throw new Error(res.status);
      const rows = await res.json();
      if (!valid(rows)) throw new Error("unexpected data");
      S.projects = rows.map(clean);
      try { localStorage.setItem(CACHE, JSON.stringify(S.projects)); } catch { /* storage blocked */ }
    } catch {
      try {
        const saved = JSON.parse(localStorage.getItem(CACHE));
        if (valid(saved)) S.projects = saved.map(clean);
      } catch { /* keep data.js */ }
    } finally {
      clearTimeout(timer);
    }
  }

  load().then(start, start);
})();
