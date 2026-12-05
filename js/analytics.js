/* Visitor tracking: Google Analytics 4 plus a private page-view counter saved in your Supabase.
   Stores no names and no IP addresses. Skips visitors who send "Do Not Track", skips you
   (after you log in to /admin once on this browser), and skips local testing. */
(() => {
  const C = window.HWS_CONFIG || {};
  const me = document.currentScript;
  const store = (kind) => ({
    get: (k) => { try { return window[kind].getItem(k); } catch { return null; } },
    set: (k, v) => { try { window[kind].setItem(k, v); } catch { /* blocked: fine */ } }
  });
  const ls = store("localStorage"), ss = store("sessionStorage");

  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  if (ls.get("hws-owner")) return;
  if (location.protocol === "file:") return;
  if (!C.TRACK_LOCALHOST && /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)) return;

  /* ---------- Google Analytics 4 ---------- */
  if (/^G-[A-Z0-9]{4,}$/.test(C.GA_MEASUREMENT_ID || "")) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", C.GA_MEASUREMENT_ID);
    const g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.GA_MEASUREMENT_ID);
    document.head.append(g);
  }

  /* ---------- Private counter (Supabase) ---------- */
  const base = (C.SUPABASE_URL || "").replace(/\/+$/, "");
  if (!/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$))/.test(base) || !C.SUPABASE_ANON_KEY) return;

  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Array.from({ length: 4 }, () => Math.random().toString(16).slice(2, 10)).join(""));
  const visitor = ls.get("hws-vid") || (() => { const v = uid(); ls.set("hws-vid", v); return v; })();
  const session = ss.get("hws-sid") || (() => { const v = uid(); ss.set("hws-sid", v); return v; })();

  // page path relative to the site root, so it reads "/projects.html" even on github.io/repo-name/
  let root = "/";
  try { root = new URL("../", me.src).pathname; } catch { /* keep "/" */ }
  let path = location.pathname.startsWith(root) ? "/" + location.pathname.slice(root.length) : location.pathname;
  path = path.replace(/index\.html$/, "") || "/";
  if (/project\.html$/.test(path)) {
    const slug = (new URLSearchParams(location.search).get("slug") || "").replace(/[^a-z0-9-]/gi, "").slice(0, 80);
    if (slug) path += "?slug=" + slug;
  }

  // where did this visit come from? decided once per browser session
  const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|baidu|ecosia|startpage|qwant|brave)\.[a-z.]{2,6}$/;
  const SOCIAL = ["facebook.com", "fb.com", "fb.me", "instagram.com", "twitter.com", "t.co", "x.com", "linkedin.com", "lnkd.in",
    "youtube.com", "youtu.be", "reddit.com", "pinterest.com", "tiktok.com", "whatsapp.com", "wa.me", "t.me", "telegram.org", "snapchat.com", "threads.net"];
  const isSocial = (h) => SOCIAL.some((d) => h === d || h.endsWith("." + d));

  function attribution() {
    const saved = ss.get("hws-src");
    if (saved) { try { return JSON.parse(saved); } catch { /* recompute */ } }
    const q = new URLSearchParams(location.search);
    const own = location.hostname.replace(/^www\./, "");
    let host = "";
    try { host = new URL(document.referrer).hostname.replace(/^www\./, "").toLowerCase(); } catch { /* none */ }
    if (host === own) host = "";
    const utmSource = (q.get("utm_source") || "").toLowerCase().slice(0, 100);
    const medium = (q.get("utm_medium") || "").toLowerCase().slice(0, 100);
    const campaign = (q.get("utm_campaign") || "").slice(0, 100);
    let channel = "Direct";
    if (utmSource || medium) {
      if (/mail/.test(medium) || /mail/.test(utmSource)) channel = "Email";
      else if (/cpc|ppc|paid|ads|display|banner/.test(medium)) channel = "Campaign";
      else if (/social/.test(medium) || isSocial(utmSource + ".com") || isSocial(utmSource)) channel = "Social";
      else if (/organic|search/.test(medium)) channel = "Search";
      else channel = "Campaign";
    } else if (host) {
      channel = SEARCH.test(host) ? "Search" : isSocial(host) ? "Social" : "Referral";
    }
    const result = { source: (utmSource || host || "direct").slice(0, 200), channel, host: host.slice(0, 200), medium, campaign };
    ss.set("hws-src", JSON.stringify(result));
    return result;
  }

  function device() {
    const ua = navigator.userAgent;
    if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "Tablet";
    return /Mobi|iPhone|Android/i.test(ua) ? "Mobile" : "Desktop";
  }

  // Supabase usually tells the database the country itself. This is only the backup.
  async function country() {
    try {
      const c = JSON.parse(ls.get("hws-geo") || "null");
      if (c && /^[A-Z]{2}$/.test(c.c) && Date.now() - c.t < 30 * 864e5) return c.c;
    } catch { /* look it up */ }
    if (C.GEO_LOOKUP === false || ss.get("hws-geo-fail")) return "Unknown";
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 2000);
    try {
      const r = await fetch("https://ipapi.co/country/", { signal: ctl.signal });
      const t = (await r.text()).trim().toUpperCase();
      if (r.ok && /^[A-Z]{2}$/.test(t)) { ls.set("hws-geo", JSON.stringify({ c: t, t: Date.now() })); return t; }
    } catch { /* fall through */ } finally { clearTimeout(timer); }
    ss.set("hws-geo-fail", "1");
    return "Unknown";
  }

  (async () => {
    const a = attribution();
    const row = {
      visitor_id: visitor, session_id: session, path: path.slice(0, 300),
      referrer_host: a.host, source: a.source, channel: a.channel,
      utm_medium: a.medium, utm_campaign: a.campaign,
      country: await country(), device: device()
    };
    fetch(base + "/rest/v1/page_views", {
      method: "POST", keepalive: true,
      headers: { apikey: C.SUPABASE_ANON_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row)
    }).catch(() => { /* never bother the visitor */ });
  })();
})();
