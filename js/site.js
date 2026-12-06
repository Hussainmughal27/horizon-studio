/* Shared layout, page rendering and animations. No libraries, no build step.
   Text effects: splitLines() = TextStagger, splitLetters() = AnimatedText.   */
(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const page = document.body.dataset.page;
  const home = page === "home" ? "" : "index.html";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const bar = (label, right = "© Horizon Web Studio") => `<div class="bar"><span>${label}</span><span>${right}</span></div>`;
  const icon = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>'; // up-right arrow, turns to point forward on hover
  const arrow = `<span class="arrow" aria-hidden="true">${icon}</span>`;
  const out = `<span class="out" aria-hidden="true">${icon}</span>`; // small version for text links
  const ext = 'target="_blank" rel="noopener noreferrer"';
  const C = S.contact;

  // the image box keeps the screenshot's own shape, so nothing is cropped or stretched
  const media = (p, cls = "", lazy = true) =>
    `<div class="media ${cls}" style="aspect-ratio:${p.width}/${p.height}"><img src="${esc(p.image)}" alt="Screenshot of the ${esc(p.title)} website" width="${p.width}" height="${p.height}" ${lazy ? 'loading="lazy"' : ""}></div>`;

  const projectLinks = (p, cls = "") => `<div class="project-links">
      ${p.live ? `<a class="btn accent ${cls}" href="${esc(p.live)}" ${ext} aria-label="Live preview of ${esc(p.title)}">Live Preview ${arrow}</a>` : ""}
      ${p.source ? `<a class="text-link" href="${esc(p.source)}" ${ext} aria-label="Source code of ${esc(p.title)}">Source code ${out}</a>` : ""}
    </div>`;

  const contactInfo = () => `
    <div class="contact-info">
      <div><h3>EMAIL</h3><p><a href="mailto:${C.email}">${C.email}</a></p></div>
      <div><h3>WHATSAPP</h3><p><a href="${C.whatsapp}" ${ext}>${C.phone}</a></p></div>
      <div><h3>SOCIAL</h3><p>${C.socials.map(([t, h]) => `<a href="${h}" ${ext}>${t} ${out}</a>`).join("<br>")}</p></div>
      <div><h3>FOUNDER</h3><p>Hussain</p><h3 class="gap">AVAILABILITY</h3><p class="status">Accepting New Projects</p></div>
    </div>`;

  const wanted = new URLSearchParams(location.search).get("package");
  const options = S.packages.map((p) => [p.id, p.name]).concat([["maintenance", "Maintenance"]]);

  const form = () => `
    <form class="form" data-contact method="post" action="${esc(S.formEndpoint.replace("/ajax/", "/"))}">
      <label class="field"><span class="label">Name</span><input name="name" placeholder="Your name" autocomplete="name" required></label>
      <label class="field"><span class="label">Email</span><input name="email" type="email" placeholder="you@company.com" autocomplete="email" required></label>
      <fieldset class="budget"><legend class="sr-only">Package</legend><span class="label" aria-hidden="true">Package</span>
        ${options.map(([v, t]) => `<label><input type="radio" name="package" value="${t}" data-id="${v}" ${v === wanted ? "checked" : ""}>${t}</label>`).join("")}
      </fieldset>
      <label class="field"><span class="label">Project details</span><textarea name="message" placeholder="Tell Hussain about your business, goals, and timeline..." required></textarea></label>
      <input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <input type="hidden" name="_subject" value="New project enquiry: Horizon Web Studio">
      <button class="btn accent" type="submit">Send enquiry ${arrow}</button>
      <p class="form-note" role="status"></p>
    </form>`;

  /* ---------- Navbar, menu panel + footer ---------- */
  const at = (id) => `${home}#${id}`;
  const navLinks = [["Home", "index.html"], ["Works", at("works")], ["Services", at("services-home")], ["Pricing", at("pricing")], ["Contact", "contact.html"]];
  const menuLinks = [["Projects", "projects.html"], ["Works", at("works")], ["Services", at("services-home")], ["Pricing", at("pricing")], ["Process", at("process")]];
  const footerLinks = [["Home", "index.html"], ["Studio", at("about-us")], ["Services", at("services-home")], ["Works", at("works")], ["Pricing", at("pricing")], ["Process", at("process")], ["Contact", "contact.html"]];
  // hover text roll: the word slides up and a coloured copy follows it
  const roll = (t) => `<span class="roll"><span data-t="${t}">${t}</span></span>`;
  const anchors = (list, cls = "") => list.map(([t, h], i) => `<a class="${cls}" style="--i:${i}" href="${h}">${roll(t)}</a>`).join("");
  const bars = '<span class="bars" aria-hidden="true"><i></i><i></i></span>';

  document.body.insertAdjacentHTML("afterbegin", `
    <header class="nav">
      <a class="brand" href="index.html" aria-label="Horizon Web Studio, home">Horizon</a>
      <nav class="nav-links" aria-label="Main">${anchors(navLinks)}</nav>
      <button class="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Open menu">${bars}</button>
    </header>
    <div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
      <div class="menu-top"><a class="brand" href="index.html" aria-label="Horizon Web Studio, home">Horizon</a><button class="menu-close" aria-label="Close menu">${bars}</button></div>
      <div class="menu-clip"><div class="menu-body">
        <nav aria-label="Menu">${anchors(menuLinks, "menu-link")}</nav>
        <div class="menu-toggles" style="--i:5">
          <button type="button" class="switch-btn heat-btn" role="switch" aria-checked="false" data-light="false" aria-keyshortcuts="L" aria-description="Double-click to switch between light and dark"><span>Hell mode</span><i aria-hidden="true"><b class="knob"><svg class="moon" viewBox="0 0 24 24"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg></b></i></button>
        </div>
        <div class="menu-foot" style="--i:6"><span>© 2026 Horizon</span><a href="mailto:${C.email}">${C.email}</a><span class="status">Accepting New Projects</span></div>
      </div></div>
    </div>`);

  document.body.insertAdjacentHTML("beforeend", `
    <footer class="footer" id="contact"><div class="wrap">
      ${bar("Contact")}
      <div class="footer-top">
        ${page === "contact" ? "<div></div>" : `<div class="head"><h2 class="title" data-letters>Let's Create Something Extraordinary.</h2>
          <p class="subtitle" data-reveal="left">Have an idea in mind? Let's turn it into a digital experience.</p></div>`}
        <nav class="footer-links" aria-label="Footer">${anchors(footerLinks)}</nav>
      </div>
      <div class="footer-main${page === "contact" ? " info-only" : ""}" data-reveal="fade">
        <div class="footer-info">${page === "contact" ? "" : contactInfo()}<div><p class="wordmark">Horizon</p><p class="mono">Beyond the Ordinary.</p></div></div>
        ${page === "contact" ? "" : form()}
      </div>
      <p class="mono copyright">© 2026 Horizon Web Studio. Founded by Hussain.</p>
    </div></footer>`);

  /* ---------- Light / dark theme (dark is the default) ---------- */
  const docEl = document.documentElement, modeBtn = $(".heat-btn");
  // Saves a small setting. Opened straight from a folder (file://), Firefox gives every page its own storage,
  // so the setting is also kept in window.name, which follows the tab from page to page.
  // A third way for file:// pages: the choice rides along in the link (?hws=rd means red + dark, cl = cyan + light).
  const carry = (href) => {
    if (location.protocol !== "file:") return href;
    try {
      const u = new URL(href, location.href);
      if (u.protocol !== "file:" || u.pathname === location.pathname) return href; // other sites, or a jump inside this page
      u.searchParams.set("hws", (docEl.dataset.heat === "red" ? "r" : "c") + (docEl.dataset.theme === "light" ? "l" : "d"));
      return u.href;
    } catch { return href; }
  };
  const keep = (k, v) => {
    try { localStorage.setItem(k, v); } catch { /* storage blocked: lasts for this page only */ }
    if (location.protocol !== "file:") return;
    try { const u = new URL(location.href); if (u.searchParams.has("hws")) { u.searchParams.set("hws", (docEl.dataset.heat === "red" ? "r" : "c") + (docEl.dataset.theme === "light" ? "l" : "d")); history.replaceState(null, "", u.href); } } catch { /* not allowed here: fine */ }
    try {
      const n = window.name ? JSON.parse(window.name) : {};
      if (n && typeof n === "object" && !Array.isArray(n)) { n.hws = n.hws || {}; n.hws[k] = v; window.name = JSON.stringify(n); }
    } catch { /* window.name belongs to something else: leave it alone */ }
  };
  const isLight = () => docEl.dataset.theme === "light";
  const isRed = () => docEl.dataset.heat === "red";
  function paintBrowserBar() {
    const c = isLight() ? (isRed() ? "#fbf1f0" : "#f4f8fb") : (isRed() ? "#0a0204" : "#03070d");
    $$('meta[name="theme-color"]').forEach((m) => { m.content = c; });
  }
  function setTheme(light) {
    if (light) docEl.dataset.theme = "light"; else delete docEl.dataset.theme;
    modeBtn.dataset.light = light;
    paintBrowserBar();
    $$('meta[name="color-scheme"]').forEach((m) => { m.content = light ? "light" : "dark"; });
  }
  const savedTheme = () => { try { return localStorage.getItem("hws-theme"); } catch { return null; } };
  setTheme(isLight());
  const flipTheme = () => {
    setTheme(!isLight());
    keep("hws-theme", isLight() ? "light" : "dark");
    if (hero) onScroll();
  };
  // One switch, two jobs: a tap switches Hell mode (red) on or off, a double tap on it switches light or dark.
  // The tap waits a moment to see whether a second one follows. Keyboard: Enter or Space = Hell mode, L = light or dark.
  let tapTimer = 0;
  modeBtn.addEventListener("click", (e) => {
    if (e.detail === 0) { setHeat(!isRed(), 0); return; }
    if (tapTimer) { clearTimeout(tapTimer); tapTimer = 0; flipTheme(); return; }
    tapTimer = setTimeout(() => { tapTimer = 0; setHeat(!isRed(), 0); }, 260);
  });
  modeBtn.addEventListener("keydown", (e) => { if ((e.key === "l" || e.key === "L") && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); flipTheme(); } });

  /* ---------- Page content built from data.js ---------- */
  const fill = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };

  $$("[data-ticker]").forEach((el) => {
    const names = S.services.map((x) => x.title);
    const html = [...names, ...names].map((t) => `<span class="ticker-item">${esc(t)}</span>`).join("");
    el.innerHTML = `<div class="ticker-track" aria-hidden="true">${html}${html}</div>`;
  });

  fill("#service-grid", S.services.map((s) => `<article class="service"><span class="mono num">${esc(s.label)}</span><h3>${esc(s.title)}</h3><p class="mono">${esc(s.text)}</p></article>`).join(""));

  fill("#project-info", S.projects.map((p, i) => `
    <div class="info${i ? "" : " active"}"><h2 class="title">${esc(p.title)}</h2><p class="subtitle">${esc(p.description)}</p>${projectLinks(p)}</div>`).join(""));
  fill("#thumbs", S.projects.map((p, i) => `<button type="button" class="thumb${i ? "" : " active"}" data-target="work-${i + 1}" aria-label="Show ${esc(p.title)}" aria-pressed="${!i}"><span class="media"><img src="${esc(p.image)}" alt=""></span></button>`).join(""));
  if ($("#thumbs")) $("#thumbs").insertAdjacentHTML("beforeend", '<i class="marker" aria-hidden="true"></i>');
  const cardArrow = `<span class="card-arrow" aria-hidden="true">${icon}</span>`;
  fill("#work-cards", S.projects.map((p, i) => `
    <article class="work" id="work-${i + 1}">
      <a class="work-card" href="project.html?slug=${p.slug}" aria-label="${esc(p.title)} details">${media(p)}${cardArrow}</a>
      <div class="work-caption"><h3>${esc(p.title)}</h3><p class="mono">${esc(p.description)}</p>${projectLinks(p)}</div>
    </article>`).join(""));

  // no published projects yet (for example everything is a draft)
  if (!S.projects.length) fill("#work-cards", '<p class="mono empty-note">New projects are on the way.</p>');

  /* ---------- Pricing: US dollars for everyone, plus one local currency ---------- */
  const BASE = "USD", CUR = S.currencies || {}, COUNTRY = S.countryCurrency || {};
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = keep;
  // time zones of the countries that get a local currency (used until the real country is known)
  const ZONE = { "Asia/Karachi": "PK", "Europe/London": "GB", "Europe/Isle_of_Man": "IM", "Europe/Jersey": "JE", "Europe/Guernsey": "GG",
    "Asia/Tokyo": "JP", "Asia/Singapore": "SG", "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN",
    "Europe/Zurich": "CH", "Pacific/Auckland": "NZ", "Pacific/Chatham": "NZ", "Europe/Rome": "IT", "Europe/Berlin": "DE", "Europe/Paris": "FR",
    "Europe/Madrid": "ES", "Europe/Amsterdam": "NL", "Europe/Brussels": "BE", "Europe/Vienna": "AT", "Europe/Lisbon": "PT", "Europe/Dublin": "IE",
    "Europe/Helsinki": "FI", "Europe/Athens": "GR", "Europe/Luxembourg": "LU", "Europe/Malta": "MT", "Europe/Tallinn": "EE", "Europe/Riga": "LV",
    "Europe/Vilnius": "LT", "Europe/Bratislava": "SK", "Europe/Ljubljana": "SI", "Europe/Zagreb": "HR", "Asia/Nicosia": "CY", "Europe/Sofia": "BG" };
  const CANADA = /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Glace_Bay|Goose_Bay|Iqaluit|Yellowknife|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Cambridge_Bay|Rankin_Inlet|Resolute|Swift_Current|Thunder_Bay|Nipigon|Rainy_River|Pangnirtung|Inuvik|Blanc-Sablon|Atikokan|Creston)$/;
  const cachedCountry = () => {
    try { const g = JSON.parse(lsGet("hws-geo") || "null"); if (g && /^[A-Z]{2}$/.test(g.c) && Date.now() - g.t < 30 * 864e5) return g.c; } catch { /* ignore */ }
    return "";
  };
  // 1) the country we already know, 2) the visitor's time zone, 3) the region of their browser language
  function guessCountry() {
    const known = cachedCountry();
    if (known) return known;
    let zone = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* ignore */ }
    if (CANADA.test(zone)) return "CA";
    if (/^Australia\//.test(zone)) return "AU";
    if (ZONE[zone]) return ZONE[zone];
    return ((navigator.language || "").split("-")[1] || "").toUpperCase();
  }
  const localFor = (country) => { const c = COUNTRY[country]; return c && c !== BASE && CUR[c] ? c : ""; };

  let CODES = [BASE];
  let cur = BASE;
  const startCode = (list) => {
    const saved = lsGet("hws-currency");
    if (list.includes(saved)) return saved;
    return S.startWithLocalCurrency && list[1] ? list[1] : BASE;
  };
  { const local = localFor(guessCountry()); CODES = local ? [BASE, local] : [BASE]; cur = startCode(CODES); }

  const priceOf = (p, code) => {
    if (code === BASE) return { price: p.price, bundle: p.bundle };
    if (p.prices && p.prices[code]) return p.prices[code];
    const c = CUR[code], round = (n) => Math.max(c.step, Math.round((n * c.rate) / c.step) * c.step);
    return { price: round(p.price), bundle: round(p.bundle) };
  };
  const money = (n, code) => code + " " + n.toLocaleString("en-US");
  const noteText = () => `All prices are one-time project prices in ${cur}. Website Maintenance is an additional service.`;
  const note = $("#pricing .one-liner");
  if (note) note.textContent = noteText();

  fill("#plans", S.packages.map((p) => { const v = priceOf(p, cur); return `
    <article class="plan${p.featured ? " featured" : ""}" data-reveal="up">
      <div><h3 class="tag"><i></i>${esc(p.name)}</h3>
        <div class="price" data-switch><span class="currency">${cur}</span><span class="counter" data-from="${Math.round(v.price * 0.95)}" data-counter="${v.price}">${v.price.toLocaleString("en-US")}</span></div>
        <p class="mono per">One-time project price</p>
        <p class="bundle"><span>Bundle price</span><b>${money(v.bundle, cur)}</b></p></div>
      <ul class="features">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <div class="plan-foot"><a class="btn${p.featured ? " accent" : ""}" href="contact.html?package=${p.id}" aria-label="Start a project: ${esc(p.name)} package">Start a Project ${arrow}</a></div>
    </article>`; }).join(""));

  // the USD + local-currency buttons (only when the visitor has a local currency)
  function drawSwitch(fade) {
    $(".currency-bar")?.remove();
    const box = $("#pricing"), plans = $("#plans");
    if (box) box.classList.toggle("has-switch", CODES.length > 1);
    if (!plans || CODES.length < 2) return;
    plans.insertAdjacentHTML("beforebegin", `<div class="currency-bar${fade ? " fade-in" : ""}">
      <div class="currency-switch" role="group" aria-label="Choose currency">${CODES.map((c) => `<button type="button" data-cur="${c}" aria-pressed="${c === cur}">${c}</button>`).join("")}</div></div>`);
  }
  drawSwitch(false);

  // Country found later (first visit): add, change or remove the local button without touching what the visitor sees
  function useCountry(country) {
    const local = localFor(country), next = local ? [BASE, local] : [BASE];
    if (next.join() === CODES.join()) return;
    CODES = next;
    if (!CODES.includes(cur)) { cur = BASE; showPrices(false); }
    else if (S.startWithLocalCurrency && !lsGet("hws-currency") && CODES[1] && cur === BASE) { cur = CODES[1]; showPrices(false); }
    drawSwitch(true);
  }
  if (!cachedCountry() && (window.HWS_CONFIG || {}).GEO_LOOKUP !== false && navigator.doNotTrack !== "1" && !(() => { try { return sessionStorage.getItem("hws-geo-fail"); } catch { return ""; } })()) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 2500);
    fetch("https://ipapi.co/country/", { signal: ctl.signal }).then((r) => r.text().then((t) => [r.ok, t.trim().toUpperCase()])).then(([ok, c]) => {
      if (ok && /^[A-Z]{2}$/.test(c)) { lsSet("hws-geo", JSON.stringify({ c, t: Date.now() })); useCountry(c); }
      else throw new Error("no country");
    }).catch(() => { try { sessionStorage.setItem("hws-geo-fail", "1"); } catch { /* fine */ } }).finally(() => clearTimeout(timer));
  }

  fill("#process-list", S.process.map((f, i) => `
    <div class="faq-item open" data-reveal="fade" style="--delay:${i * 0.12}s"><h3><button type="button" class="faq-q" aria-expanded="true" aria-controls="step-${i}"><span><em>0${i + 1}</em>${esc(f.title)}</span></button></h3>
    <div class="faq-a" id="step-${i}"><div><p class="mono">${esc(f.text)}</p></div></div></div>`).join(""));

  fill("#review-list", S.highlights.map((t, i) => `
    <article class="review" data-reveal="up"><span class="num">0${i + 1}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></article>`).join(""));

  if (page === "projects") {
    const [first, ...rest] = S.projects;
    if (!first) { fill("#latest", '<p class="mono empty-note">New projects are on the way.</p>'); $(".project-list")?.remove(); }
    else fill("#latest", `<a href="project.html?slug=${first.slug}">${media(first, "", false)}<span class="caption"><span class="mono">Featured project</span><b>${esc(first.title)}</b></span></a>`);
    fill("#project-grid", rest.map((p) => `<article class="pcard" data-reveal="up"><a href="project.html?slug=${p.slug}"><span class="shot">${media(p)}${cardArrow}</span><h2>${esc(p.title)}</h2></a><p class="mono">${esc(p.description)}</p>${projectLinks(p)}</article>`).join(""));
  }

  if (page === "project") {
    const slug = new URLSearchParams(location.search).get("slug");
    const p = S.projects.find((x) => x.slug === slug);
    if (!p) { location.replace("404.html"); return; }
    document.title = `${p.title} | Horizon Web Studio`;
    $('meta[name="description"]').content = p.description;
    fill("#case", `
      <section class="case-hero">
        <div class="case-image">${media(p, "", false)}</div>
        <div class="case-copy"><h1 class="title" data-reveal="left">${esc(p.title)}</h1><p>${esc(p.description)}</p>${projectLinks(p)}</div>
      </section>`);
  }

  if (page === "contact") { fill("#contact-info", contactInfo()); fill("#contact-form", form()); }

  /* ---------- Text splitting ---------- */
  function wordsOf(el) {
    // keeps <br> line breaks
    let i = 0;
    [...el.childNodes].forEach((node) => {
      if (node.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) { frag.append(part); return; }
        const span = document.createElement("span");
        span.className = "w"; span.textContent = part; span.style.setProperty("--i", i++);
        frag.append(span);
      });
      node.replaceWith(frag);
    });
    el.classList.add("ready"); // text was hidden until now, so it never shows twice
  }
  $$("[data-words]").forEach(wordsOf);

  function splitLetters(el) {
    const text = el.textContent;
    let i = 0;
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(" ").map((word) =>
      `<span class="w" aria-hidden="true">${[...word].map((c) => `<span class="ch" style="--i:${i++}">${esc(c)}</span>`).join("")}</span>`).join(" ");
  }
  $$("[data-letters]").forEach(splitLetters);

  function splitLines(el) {
    const text = el.dataset.text || (el.dataset.text = el.textContent.trim().replace(/\s+/g, " "));
    el.innerHTML = text.split(" ").map((w) => `<span>${esc(w)} </span>`).join("");
    const lines = [];
    let top = null;
    [...el.children].forEach((s) => {
      if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
      lines[lines.length - 1].push(s.textContent.trim());
    });
    el.innerHTML = `<span class="sr-only">${esc(text)}</span>` + lines.map((l, i) => `<span class="line" aria-hidden="true"><span style="--i:${i}">${esc(l.join(" "))}</span></span>`).join("");
  }
  const staggered = $$("[data-lines]");
  if (staggered.length && !reduced) {
    document.fonts.ready.then(() => {
      staggered.forEach(splitLines);
      let width = innerWidth, timer;
      addEventListener("resize", () => {
        if (innerWidth === width) return; // ignore mobile address-bar height changes
        width = innerWidth; clearTimeout(timer);
        timer = setTimeout(() => staggered.forEach(splitLines), 150);
      });
      staggered.forEach((el) => watch(el));
    });
  }

  /* ---------- Reveal on view ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  function watch(el) { io.observe(el); }
  $$("[data-reveal]").forEach(watch);
  requestAnimationFrame(() => requestAnimationFrame(() => $$("[data-words]").forEach(watch)));

  // AnimatedText replays every time it re-enters the screen
  const replay = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.intersectionRatio >= 0.5) e.target.classList.add("in");
    else if (!e.isIntersecting) e.target.classList.remove("in");
  }), { threshold: [0, 0.5] });
  $$("[data-letters]").forEach((el) => replay.observe(el));

  /* ---------- Rolling price counter ---------- */
  const fmt = (n) => n.toLocaleString("en-US");
  function buildCounter(el, from, to) {
    el.dataset.from = from; el.dataset.counter = to;
    el.setAttribute("role", "img"); el.setAttribute("aria-label", fmt(to));
    const a = fmt(from).padStart(fmt(to).length, " ");
    el.innerHTML = [...fmt(to)].map((c, i) => {
      if (!/\d/.test(c)) return `<span aria-hidden="true">${c}</span>`;
      const start = +a[i] || 0;
      // roll upward through at least one full turn, ending on the target digit
      const steps = 10 + ((+c - start + 10) % 10);
      const seq = Array.from({ length: steps + 1 }, (_, k) => (start + k) % 10);
      return `<span class="digit" aria-hidden="true"><span class="digit-strip" data-end="${steps}" style="transition-delay:${i * 0.05}s">${seq.map((n) => `<b>${n}</b>`).join("")}</span></span>`;
    }).join("");
  }
  const playCounter = (el) => $$(".digit-strip", el).forEach((s) => { s.style.transform = `translateY(${-1.1 * s.dataset.end}em)`; });
  $$("[data-counter]").forEach((el) => {
    buildCounter(el, +el.dataset.from, +el.dataset.counter);
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      playCounter(el);
      o.disconnect();
    }, { threshold: 0.6 }).observe(el);
  });

  /* ---------- Currency switch: old numbers fall with gravity, new ones roll in ---------- */
  // Breaks an element into pieces and drops them. Returns how long (seconds) the fall lasts.
  function fallApart(el, group) {
    let pieces = [...el.children];
    if (!pieces.length) {
      pieces = [...el.textContent].map((c) => { const p = document.createElement("span"); p.textContent = c === " " ? " " : c; return p; });
      el.replaceChildren(...pieces);
    }
    let longest = 0;
    pieces.forEach((p, i) => {
      const delay = group * 0.06 + i * 0.03;
      longest = Math.max(longest, delay + 0.72);
      p.style.setProperty("--dx", `${Math.round((Math.random() - 0.5) * 60)}px`);
      p.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 140)}deg`);
      p.style.setProperty("--d", `${delay.toFixed(2)}s`);
      p.classList.add("fall");
    });
    return longest;
  }
  const rise = (el) => { el.classList.remove("rise"); void el.offsetWidth; el.classList.add("rise"); };

  // Writes the prices for the current currency. animate = true: old numbers are already gone, new ones roll in.
  function showPrices(animate) {
    $$("#plans .plan").forEach((pl, i) => {
      const v = priceOf(S.packages[i], cur);
      const label = $(".currency", pl), counter = $(".counter", pl), bundle = $(".bundle b", pl);
      label.textContent = cur; bundle.textContent = money(v.bundle, cur);
      if (animate) {
        rise(label); rise(bundle);
        buildCounter(counter, Math.round(v.price * 0.95), v.price);
        void counter.offsetWidth; // start from the first frame, then roll to the new number
        playCounter(counter);
      } else {
        counter.textContent = fmt(v.price); counter.dataset.counter = v.price;
        counter.setAttribute("role", "img"); counter.setAttribute("aria-label", fmt(v.price));
      }
    });
    $$("[data-cur]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cur === cur)));
    if (note) note.textContent = noteText();
  }

  let switching = false;
  function setCurrency(code, byVisitor) {
    if (switching || code === cur || !CODES.includes(code)) return;
    switching = true; cur = code;
    if (byVisitor) lsSet("hws-currency", code);
    $$("[data-cur]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cur === code)));
    if (typeof window.gtag === "function") window.gtag("event", "currency_change", { currency: code });
    const plans = $$("#plans .plan");
    let wait = 0;
    if (!reduceMotion) {
      plans.forEach((pl, g) => [".currency", ".counter", ".bundle b"].forEach((q) => { const el = $(q, pl); if (el) wait = Math.max(wait, fallApart(el, g)); }));
    }
    setTimeout(() => {
      showPrices(true);
      switching = false;
    }, Math.round(wait * 1000));
  }
  $("#pricing")?.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-cur]");
    if (pill) return setCurrency(pill.dataset.cur, true);
    if (CODES.length > 1 && e.target.closest("[data-switch]")) setCurrency(CODES[(CODES.indexOf(cur) + 1) % CODES.length], true);
  });

  /* ---------- Scroll: navbar, hero fade/parallax, work sidebar ---------- */
  const nav = $(".nav"), hero = $(".hero"), about = $("#about-us"), thumbs = $$(".thumb"), cards = $$(".work-card"), infos = $$(".info");
  let selected = 0;
  function select(n) {
    if (n === selected) return;
    selected = n;
    thumbs.forEach((t, i) => { t.classList.toggle("active", i === n); t.setAttribute("aria-pressed", i === n); });
    infos.forEach((el, i) => el.classList.toggle("active", i === n));
    $("#thumbs").style.setProperty("--n", n);
  }
  let last = scrollY, ticking = false;
  function onScroll() {
    const y = Math.max(0, scrollY), d = y - last;
    if (Math.abs(d) > 4) {
      nav.classList.toggle("is-hidden", d > 0 && y > 80);
      last = y;
    }
    if (hero && about && !reduced) {
      const p = Math.min(1, Math.max(0, 1 - about.getBoundingClientRect().top / innerHeight));
      // a fading dark hero would look washed out over the light page, so it only fades in dark mode
      hero.style.opacity = isLight() ? 1 : 1 - p;
      hero.style.translate = `0 ${-0.1 * Math.min(y, innerHeight)}px`;
      hero.style.visibility = p >= 1 ? "hidden" : "";
    }
    if (thumbs.length) {
      let active = 0;
      // a card takes over within half a card height of its resting spot, so short tablet cards work too
      cards.forEach((c, i) => { const r = c.getBoundingClientRect(); if (r.top < Math.min(innerHeight * 0.5, 96 + r.height * 0.5)) active = i; });
      select(active);
    }
    ticking = false;
  }
  // a hero taller than the screen (very small phones) must scroll normally, not stick
  const fitHero = () => hero && hero.classList.toggle("tall", hero.offsetHeight > innerHeight + 2);
  fitHero(); addEventListener("resize", fitHero); addEventListener("load", fitHero);
  document.fonts.ready.then(fitHero);
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Hell mode: hold the black hole for 2 seconds ---------- */
  const heatBtn = $(".heat-btn"), HOLD_MS = 1500;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let holdTimer = 0, holding = false, settle = 0, startX = 0, startY = 0;

  function setHeat(red, seconds) {
    const t = seconds === 0 ? 0 : calm ? 0.4 : seconds;
    clearTimeout(settle);
    docEl.style.setProperty("--heat-dur", t + "s");
    docEl.style.setProperty("--heat-time", t + "s");
    if (hero) hero.classList.add("igniting");
    if (red) docEl.dataset.heat = "red"; else delete docEl.dataset.heat;
    if (heatBtn) heatBtn.setAttribute("aria-checked", red);
    paintBrowserBar();
    keep("hws-heat", red ? "red" : "cyan");
    settle = setTimeout(() => {
      docEl.style.removeProperty("--heat-dur"); docEl.style.removeProperty("--heat-time");
      if (hero) hero.classList.remove("igniting");
    }, t * 1000 + 250);
  }
  paintBrowserBar();
  if (heatBtn) heatBtn.setAttribute("aria-checked", isRed());

  if (hero) {
    const picture = $(".hero-bg img:not(.hero-red)", hero);
    // the black hole sits at the same spot of the picture on every screen size
    const zone = () => {
      const r = picture.getBoundingClientRect();
      return { x: r.left + r.width * 0.505, y: r.top + r.height * 0.504, r: r.width * 0.15, box: r };
    };
    const inZone = (x, y) => { const z = zone(); return Math.hypot(x - z.x, y - z.y) <= z.r; };

    const wave = () => {
      if (calm) return;
      const z = zone(), h = hero.getBoundingClientRect();
      hero.style.setProperty("--hx", z.x - h.left + "px");
      hero.style.setProperty("--hy", z.y - h.top + "px");
      hero.style.setProperty("--hr", z.r * 1.7 + "px");
      hero.classList.remove("wave"); void hero.offsetWidth; hero.classList.add("wave");
      setTimeout(() => hero.classList.remove("wave"), 3600);
    };
    const commit = () => {
      holding = false; hero.classList.remove("charging");
      try { navigator.vibrate && navigator.vibrate(40); } catch { /* not supported */ }
      wave();
      setHeat(!isRed(), 3.6);
    };
    const begin = () => {
      if (holding || hero.classList.contains("igniting")) return;
      holding = true; hero.classList.add("charging");
      holdTimer = setTimeout(commit, HOLD_MS);
    };
    const release = () => {
      if (!holding) return;
      holding = false; clearTimeout(holdTimer); hero.classList.remove("charging");
    };

    hero.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest("a, button")) return;
      if (!inZone(e.clientX, e.clientY)) return;
      startX = e.clientX; startY = e.clientY;
      begin();
    });
    addEventListener("pointermove", (e) => { if (holding && Math.hypot(e.clientX - startX, e.clientY - startY) > 26) release(); }, { passive: true });
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const on = !e.target.closest("a, button") && inZone(e.clientX, e.clientY);
      hero.classList.toggle("can-ignite", on);
    }, { passive: true });
    hero.addEventListener("pointerleave", () => hero.classList.remove("can-ignite"));
    ["pointerup", "pointercancel", "blur"].forEach((n) => addEventListener(n, release));
    document.addEventListener("visibilitychange", () => { if (document.hidden) release(); });
    // no pop-up menu or picture drag while holding (phones show one on a long press)
    hero.addEventListener("contextmenu", (e) => { if (holding || inZone(e.clientX, e.clientY)) e.preventDefault(); });
    hero.addEventListener("dragstart", (e) => e.preventDefault());
  }
  nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));

  /* ---------- Smooth wheel scrolling (stands in for Lenis) ---------- */
  let target = 0, current = 0, raf = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  function glide() {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.5) { current = target; scrollTo({ top: current, behavior: "instant" }); raf = 0; return; }
    scrollTo({ top: current, behavior: "instant" });
    raf = requestAnimationFrame(glide);
  }
  if (!reduced && matchMedia("(pointer: fine)").matches) {
    addEventListener("wheel", (e) => {
      // leave zoom, sideways scroll and scrollable fields to the browser
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest("textarea")) return;
      e.preventDefault();
      if (!raf) target = current = scrollY;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target + e.deltaY * unit));
      if (!raf) raf = requestAnimationFrame(glide);
    }, { passive: false });
    ["keydown", "mousedown", "touchstart", "hashchange"].forEach((n) => addEventListener(n, stop));
  }

  // content is injected by script, so jump to #section links once it exists
  if (location.hash.length > 1) addEventListener("load", () => document.getElementById(location.hash.slice(1))?.scrollIntoView());

  ["click", "auxclick"].forEach((n) => document.addEventListener(n, (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (a && location.protocol === "file:") a.href = carry(a.href);
  }, true));

  /* ---------- Page wipe ---------- */
  // Browsers that can animate between two pages use the CSS rule in styles.css.
  // Others (and files opened from disk) get this two-step wipe instead.
  const nativeWipe = "PageRevealEvent" in window && location.protocol !== "file:";
  const store = (fn) => { try { fn(sessionStorage); } catch { /* storage blocked: skip the second half */ } };
  store((st) => st.removeItem("hws-wipe"));
  setTimeout(() => document.documentElement.classList.remove("arriving"), 600);
  function go(href) {
    href = carry(href);
    if (nativeWipe || reduced) { location.href = href; return; }
    const cover = Object.assign(document.createElement("div"), { className: "cover" });
    cover.setAttribute("aria-hidden", "true");
    document.body.append(cover);
    setTimeout(() => { store((st) => st.setItem("hws-wipe", "1")); location.href = href; }, 380);
  }
  // coming back with the Back button must not leave the cover or the menu on screen
  addEventListener("pageshow", (e) => { if (e.persisted) { $$(".cover").forEach((c) => c.remove()); setMenu(false); const t = savedTheme(); if (t) setTheme(t === "light"); } });

  /* ---------- Menu panel ---------- */
  const menu = $(".menu"), menuBtn = $(".menu-btn"), closeBtn = $(".menu-close");
  let picking = false;
  function setMenu(open, focus) {
    menu.classList.toggle("open", open);
    if (!open) { menu.classList.remove("leaving"); $$(".picked", menu).forEach((a) => a.classList.remove("picked")); picking = false; }
    menuBtn.setAttribute("aria-expanded", open);
    nav.classList.toggle("under", open);
    menu.inert = !open;
    nav.inert = open;
    if (open) nav.classList.remove("is-hidden");
    if (focus) (open ? closeBtn : menuBtn).focus({ preventScroll: true });
  }
  setMenu(false);
  menuBtn.addEventListener("click", (e) => setMenu(true, e.detail === 0));
  closeBtn.addEventListener("click", (e) => setMenu(false, e.detail === 0));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) setMenu(false, true); });
  addEventListener("pointerdown", (e) => { if (menu.classList.contains("open") && !menu.contains(e.target)) setMenu(false); });

  /* ---------- Clicks ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const href = a.getAttribute("href"), samePage = href.startsWith("#");
    if (!samePage && !/^[\w-]+\.html([?#]|$)/.test(href)) return; // outside links and email behave normally
    const fromMenu = menu.contains(a);
    if (samePage && !fromMenu) return;
    e.preventDefault();
    if (!fromMenu) { go(href); return; }
    if (picking) return;
    picking = true;
    a.classList.add("picked"); // the chosen word changes colour first
    setTimeout(() => {
      if (samePage) {
        setMenu(false);
        history.pushState(null, "", href);
        stop();
        setTimeout(() => document.getElementById(href.slice(1))?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }), reduced ? 0 : 150);
        return;
      }
      menu.classList.add("leaving"); // words fade, the panel stays for the wipe
      setTimeout(() => go(href), reduced ? 0 : 180);
    }, reduced ? 0 : 320);
  });
  thumbs.forEach((t, i) => t.addEventListener("click", () => {
    stop(); select(i);
    document.getElementById(t.dataset.target).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }));
  $$(".faq-q").forEach((b) => b.addEventListener("click", () => {
    const open = b.closest(".faq-item").classList.toggle("open");
    b.setAttribute("aria-expanded", open);
  }));

  /* ---------- Contact forms ---------- */
  $$("[data-contact]").forEach((f) => f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const note = $(".form-note", f), button = $('button[type="submit"]', f);
    const fallback = ` Please email <a href="mailto:${C.email}">${C.email}</a> or <a href="${C.whatsapp}" ${ext}>message on WhatsApp</a>.`;
    if (location.protocol === "file:") { note.innerHTML = "Not sent: the form only works on a web server, not a file opened from your computer." + fallback; return; }
    button.disabled = true; note.textContent = "Sending…";
    try {
      const res = await fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
      const out = await res.json();
      // FormSubmit can answer HTTP 200 with success "false" (for example before activation)
      if (!res.ok || String(out.success) !== "true") throw new Error(out.message || res.status);
      f.reset(); note.textContent = "Enquiry sent. Thank you!";
    } catch { note.innerHTML = "Your enquiry was not sent." + fallback; }
    button.disabled = false;
  }));
})();
