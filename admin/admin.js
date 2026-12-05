/* Horizon admin panel: log in, manage projects, read analytics. No libraries. */
(() => {
  const SB = window.HWS_SB;
  const C = window.HWS_CONFIG || {};
  const BUCKET = "project-images";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = $("#app");
  const state = { tab: "projects", projects: [], days: 30, report: null };

  /* ---------- small helpers ---------- */
  function toast(msg, bad = false) {
    const t = document.createElement("div");
    t.className = "toast" + (bad ? " bad" : "");
    t.textContent = msg;
    $("#toasts").append(t);
    setTimeout(() => t.remove(), bad ? 7000 : 3500);
  }
  const nice = (e) => {
    if (!e) return "Something went wrong.";
    if (e.code === "invalid_credentials" || /invalid login/i.test(e.message)) return "Wrong email or password.";
    if (e.code === "23505") return "That web address (slug) is already used by another project. Choose a different one.";
    if (e.code === "23514") return "One of the fields is not valid. Check the links, slug and image.";
    if (e instanceof TypeError) return "Cannot reach the internet or Supabase. Check your connection and try again.";
    return e.message || String(e);
  };
  const imgSrc = (u) => (u && u.startsWith("assets/") ? "../" + u : u || "");
  const slugify = (t) => t.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
  const okUrl = (u) => /^https?:\/\/[^\s]+$/i.test(u);

  /* ---------- screens ---------- */
  function showSetup() {
    app.innerHTML = `<div class="login"><div class="card">
      <span class="brand-tag">Horizon admin</span><h1>Not connected yet</h1>
      <p>Open <b>js/config.js</b> and paste your Supabase project URL and publishable key. The guide (SETUP-GUIDE.md) shows where to find them.</p></div></div>`;
  }

  function showLogin(message = "") {
    app.innerHTML = `<div class="login"><form class="card" id="login" novalidate>
      <span class="brand-tag">Horizon admin</span><h1>Log in</h1>
      <p>Private area. Only the studio owner can sign in.</p>
      <label class="field"><span>Email</span><input type="email" name="email" autocomplete="username" required></label>
      <label class="field"><span>Password</span><input type="password" name="password" autocomplete="current-password" required></label>
      <p class="error" id="login-error" role="alert">${esc(message)}</p>
      <button class="btn primary" type="submit">Log in</button></form></div>`;
    $("#login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.currentTarget, btn = $("button", f), err = $("#login-error");
      const email = f.email.value.trim(), password = f.password.value;
      if (!email || !password) { err.textContent = "Enter your email and password."; return; }
      btn.disabled = true; err.textContent = ""; btn.textContent = "Logging in…";
      try {
        await SB.signIn(email, password);
        await enter();
      } catch (ex) {
        err.textContent = nice(ex);
        btn.disabled = false; btn.textContent = "Log in";
      }
    });
  }

  // after a login or a page reload: confirm this account really is an admin
  async function enter() {
    let admin = false;
    try { admin = (await SB.rpc("is_admin")) === true; }
    catch (e) {
      if (e.code === "expired" || e.status === 401) { showLogin("Your login expired. Please log in again."); return; }
      throw e;
    }
    if (!admin) {
      await SB.signOut();
      showLogin("This account is not an admin. Run setup/2-make-me-admin.sql with this email (see the guide).");
      return;
    }
    try { localStorage.setItem("hws-owner", "1"); } catch { /* fine */ } // stops counting your own visits on this browser
    startIdleTimer();
    renderShell();
    await show(state.tab);
  }

  function renderShell() {
    app.innerHTML = `
      <header class="top">
        <span class="brand">Horizon<small>Admin</small></span>
        <span class="who">${esc(SB.email())}</span>
        <a class="btn small" href="../index.html" target="_blank" rel="noopener">View site</a>
        <button class="btn small" id="logout" type="button">Log out</button>
        <div class="tabs" role="tablist">
          <button class="tab" role="tab" data-tab="projects" aria-selected="${state.tab === "projects"}">Projects</button>
          <button class="tab" role="tab" data-tab="analytics" aria-selected="${state.tab === "analytics"}">Analytics</button>
        </div>
      </header>
      <main id="view"></main>`;
    $("#logout").addEventListener("click", logout);
    $$(".tab").forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));
  }

  async function logout() {
    await SB.signOut();
    showLogin();
  }

  let idle;
  function startIdleTimer() {
    const reset = () => { clearTimeout(idle); idle = setTimeout(async () => { await SB.signOut(); showLogin("You were logged out after 30 minutes of no activity."); }, 30 * 60 * 1000); };
    ["pointerdown", "keydown", "touchstart"].forEach((n) => addEventListener(n, reset, { passive: true }));
    reset();
  }

  async function show(tab) {
    state.tab = tab;
    $$(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
    $("#view").innerHTML = '<p class="loading">Loading…</p>';
    try { await (tab === "projects" ? loadProjects() : loadAnalytics()); }
    catch (e) {
      if (e.code === "expired" || e.status === 401) { showLogin("Your login expired. Please log in again."); return; }
      $("#view").innerHTML = `<div class="empty">${esc(nice(e))}<br><br><button class="btn" id="retry" type="button">Try again</button></div>`;
      $("#retry").addEventListener("click", () => show(tab));
    }
  }

  /* =====================================================================
     PROJECTS
     ===================================================================== */
  async function loadProjects() {
    state.projects = await SB.select("projects", "select=*&order=sort_order.asc,created_at.asc");
    renderProjects();
  }

  function renderProjects() {
    const list = state.projects;
    $("#view").innerHTML = `
      <div class="row-head"><h2>Projects <span class="note">(${list.length})</span></h2>
        <button class="btn primary" id="add" type="button">+ Add project</button></div>
      ${list.length ? `<div class="list">${list.map((p, i) => `
        <article class="proj" data-id="${esc(p.id)}">
          <div class="thumb">${p.image ? `<img src="${esc(imgSrc(p.image))}" alt="" loading="lazy">` : "No image"}</div>
          <div class="info"><span class="name">${esc(p.title)}</span><span class="slug">/${esc(p.slug)}</span>
            <span class="pill ${p.published ? "live" : "draft"}">${p.published ? "Published" : "Draft"}</span></div>
          <div class="actions">
            <button class="btn small" data-act="up" ${i === 0 ? "disabled" : ""} aria-label="Move ${esc(p.title)} up">↑</button>
            <button class="btn small" data-act="down" ${i === list.length - 1 ? "disabled" : ""} aria-label="Move ${esc(p.title)} down">↓</button>
            <button class="btn small" data-act="edit">Edit</button>
            <button class="btn small" data-act="toggle">${p.published ? "Unpublish" : "Publish"}</button>
            <button class="btn small danger" data-act="delete">Delete</button>
          </div>
        </article>`).join("")}</div>
        <p class="note">Order here is the order on your website. Drafts are hidden from visitors.</p>`
        : '<div class="empty">No projects yet. Press “Add project” to create your first one.</div>'}`;
    $("#add").addEventListener("click", () => openEditor(null));
    $$(".proj").forEach((el) => el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (b) act(b.dataset.act, state.projects.find((p) => p.id === el.dataset.id), b);
    }));
  }

  async function act(what, p, btn) {
    if (!p) return;
    if (what === "edit") return openEditor(p);
    btn.disabled = true;
    try {
      if (what === "toggle") {
        if (!p.published && !p.image) throw new Error("Add an image before publishing this project.");
        await SB.update("projects", `id=eq.${p.id}`, { published: !p.published });
        toast(p.published ? "Unpublished. Visitors can no longer see it." : "Published. It is now on your website.");
      } else if (what === "delete") {
        if (!confirm(`Delete “${p.title}”?\n\nThis removes the project and its uploaded image. It cannot be undone.`)) { btn.disabled = false; return; }
        await SB.remove("projects", `id=eq.${p.id}`);
        const old = SB.pathInBucket(p.image, BUCKET);
        if (old) { try { await SB.removeFiles(BUCKET, [old]); } catch { /* image left behind, harmless */ } }
        toast("Project deleted.");
      } else if (what === "up" || what === "down") {
        await move(p, what === "up" ? -1 : 1);
      }
      await loadProjects();
    } catch (e) { toast(nice(e), true); btn.disabled = false; }
  }

  async function move(p, dir) {
    const list = [...state.projects];
    const i = list.findIndex((x) => x.id === p.id), j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    for (let k = 0; k < list.length; k++) {
      if (list[k].sort_order !== k + 1) await SB.update("projects", `id=eq.${list[k].id}`, { sort_order: k + 1 });
    }
  }

  /* ---------- image preparation: checks the file, shrinks very large screenshots ---------- */
  function loadImage(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); res(img); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("That file could not be read as an image.")); };
      img.src = url;
    });
  }
  const toBlob = (canvas, type, q) => new Promise((r) => canvas.toBlob(r, type, q));
  const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };

  async function prepareImage(file) {
    if (!EXT[file.type]) throw new Error("Please choose a PNG, JPG, WebP, GIF or AVIF picture.");
    if (file.size > 20 * 1024 * 1024) throw new Error("That picture is over 20 MB. Please choose a smaller one.");
    const img = await loadImage(file);
    const w = img.naturalWidth, h = img.naturalHeight;
    const MAX = 2000, LIMIT = 5 * 1024 * 1024;
    const heavy = w > MAX || file.size > 2 * 1024 * 1024;
    if (!heavy || file.type === "image/gif") {
      if (file.size > LIMIT) throw new Error("That picture is over 5 MB. Please choose a smaller one.");
      return { blob: file, ext: EXT[file.type], type: file.type, width: w, height: h };
    }
    const scale = Math.min(1, MAX / w), cw = Math.round(w * scale), ch = Math.round(h * scale);
    const canvas = document.createElement("canvas");
    canvas.width = cw; canvas.height = ch;
    canvas.getContext("2d").drawImage(img, 0, 0, cw, ch);
    let blob = await toBlob(canvas, "image/webp", 0.88), type = "image/webp";
    if (!blob || blob.type !== "image/webp") { blob = await toBlob(canvas, "image/jpeg", 0.88); type = "image/jpeg"; }
    if (!blob || blob.size > LIMIT) throw new Error("That picture is still over 5 MB after shrinking. Please choose a smaller one.");
    return { blob, ext: EXT[type], type, width: cw, height: ch };
  }

  /* ---------- add / edit dialog ---------- */
  function openEditor(p) {
    const isNew = !p;
    const dlg = document.createElement("dialog");
    dlg.setAttribute("aria-label", isNew ? "Add project" : "Edit project");
    dlg.innerHTML = `<form id="pf" novalidate>
      <h2>${isNew ? "Add project" : "Edit project"}</h2>
      <label class="field"><span>Title *</span><input type="text" name="title" maxlength="120" required value="${esc(p?.title)}"></label>
      <label class="field"><span>Web address (slug) *</span><input type="text" name="slug" maxlength="80" required value="${esc(p?.slug)}" autocapitalize="none" spellcheck="false">
        <span class="hint">Used in the page link: project.html?slug=<b id="slug-demo"></b>. Letters, numbers and dashes only.${isNew ? "" : " Changing it breaks old links to this project."}</span></label>
      <label class="field"><span>Description</span><textarea name="description" maxlength="5000">${esc(p?.description)}</textarea>
        <span class="hint">Line breaks are kept on the project page.</span></label>
      <label class="field"><span>Live website link</span><input type="url" name="live" inputmode="url" placeholder="https://" value="${esc(p?.live)}"></label>
      <label class="field"><span>Source code link (optional)</span><input type="url" name="source" inputmode="url" placeholder="https://github.com/…" value="${esc(p?.source)}"></label>
      <div class="field"><span>Screenshot</span>
        <div class="preview" id="preview">${p?.image ? `<img src="${esc(imgSrc(p.image))}" alt="Current screenshot">` : "No image yet"}</div>
        <input type="file" id="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif">
        <span class="hint">PNG, JPG or WebP. Big pictures are shrunk automatically. Choose a file only if you want to ${isNew ? "add" : "replace"} the image.</span></div>
      <label class="check"><input type="checkbox" name="published" ${p?.published ? "checked" : ""}> <span>Published (visible on the website)</span></label>
      <p class="error" id="pf-error" role="alert"></p>
      <div class="dialog-actions"><button class="btn" type="button" id="cancel">Cancel</button><button class="btn primary" type="submit" id="save">Save</button></div>
    </form>`;
    document.body.append(dlg);
    dlg.showModal();
    const f = $("#pf", dlg);
    let slugEdited = !isNew;
    let picked = null, previewUrl = null;
    const demo = () => { $("#slug-demo", dlg).textContent = f.slug.value || "your-slug"; };
    demo();
    f.title.addEventListener("input", () => { if (!slugEdited) { f.slug.value = slugify(f.title.value); demo(); } });
    f.slug.addEventListener("input", () => { slugEdited = true; demo(); });
    const close = () => { if (previewUrl) URL.revokeObjectURL(previewUrl); dlg.close(); dlg.remove(); };
    $("#cancel", dlg).addEventListener("click", close);
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });

    $("#file", dlg).addEventListener("change", async (e) => {
      const err = $("#pf-error", dlg); err.textContent = "";
      const file = e.target.files[0];
      if (!file) { picked = null; return; }
      try {
        picked = await prepareImage(file);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(picked.blob);
        $("#preview", dlg).innerHTML = `<img src="${previewUrl}" alt="New screenshot preview">`;
      } catch (ex) { picked = null; e.target.value = ""; err.textContent = ex.message; }
    });

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = $("#pf-error", dlg), save = $("#save", dlg);
      const data = {
        title: f.title.value.trim(), slug: f.slug.value.trim().toLowerCase(),
        description: f.description.value.trim(), live: f.live.value.trim(), source: f.source.value.trim(),
        published: f.published.checked
      };
      const problem =
        !data.title ? "Please enter a title." :
        !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.slug) ? "The slug can only use lowercase letters, numbers and single dashes, for example my-new-site." :
        data.live && !okUrl(data.live) ? "The live website link must start with https://" :
        data.source && !okUrl(data.source) ? "The source code link must start with https://" :
        data.published && !picked && !p?.image ? "Add a screenshot before publishing, or untick “Published” to save it as a draft." : "";
      if (problem) { err.textContent = problem; return; }

      save.disabled = true; err.textContent = ""; save.textContent = "Saving…";
      let uploaded = null;
      try {
        if (picked) {
          const name = `projects/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${picked.ext}`;
          data.image = await SB.upload(BUCKET, name, new Blob([picked.blob], { type: picked.type }));
          uploaded = name;
          data.width = picked.width; data.height = picked.height;
        }
        if (isNew) {
          data.sort_order = state.projects.reduce((m, x) => Math.max(m, x.sort_order), 0) + 1;
          await SB.insert("projects", data);
        } else {
          await SB.update("projects", `id=eq.${p.id}`, data);
          const old = picked && SB.pathInBucket(p.image, BUCKET);
          if (old) { try { await SB.removeFiles(BUCKET, [old]); } catch { /* old file left behind, harmless */ } }
        }
        toast(isNew ? "Project added." : "Changes saved.");
        close();
        await loadProjects();
      } catch (ex) {
        if (uploaded) { try { await SB.removeFiles(BUCKET, [uploaded]); } catch { /* ignore */ } } // do not leave a stray upload
        err.textContent = nice(ex);
        save.disabled = false; save.textContent = "Save";
      }
    });
    f.title.focus();
  }

  /* =====================================================================
     ANALYTICS
     ===================================================================== */
  async function loadAnalytics() {
    const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; } })();
    try { state.report = await SB.rpc("analytics_report", { p_days: state.days, p_tz: tz }); }
    catch (e) {
      if (e.status === 400 && /time zone/i.test(e.message)) state.report = await SB.rpc("analytics_report", { p_days: state.days, p_tz: "UTC" });
      else throw e;
    }
    renderAnalytics();
  }

  const num = (n) => Number(n || 0).toLocaleString("en-US");
  const regions = (() => { try { return new Intl.DisplayNames(["en"], { type: "region" }); } catch { return null; } })();
  const countryName = (c) => (c === "Unknown" ? "Unknown" : (regions && (() => { try { return regions.of(c); } catch { return null; } })()) || c);

  function delta(cur, prev) {
    if (!prev) return cur ? '<span class="d up">new</span>' : '<span class="d">no data yet</span>';
    const pct = Math.round(((cur - prev) / prev) * 100);
    return `<span class="d ${pct >= 0 ? "up" : "down"}">${pct >= 0 ? "▲" : "▼"} ${Math.abs(pct)}% vs previous ${state.report.days} days</span>`;
  }

  function rows(items, label, value, valueLabel) {
    if (!items.length) return '<p class="note">No data yet.</p>';
    const max = Math.max(...items.map((i) => value(i)), 1);
    return `<ul class="rows">${items.map((i) => `<li><span class="k">${label(i)}</span><span class="v">${num(value(i))}${valueLabel ? " " + (value(i) === 1 ? valueLabel.replace(/s$/, "") : valueLabel) : ""}</span><span class="meter"><i data-w="${Math.round((value(i) / max) * 100)}"></i></span></li>`).join("")}</ul>`;
  }

  function chart(daily) {
    const W = 720, H = 220, L = 34, B = 26, T = 10, R = 6;
    const max = Math.max(...daily.map((d) => d.views), 1);
    const step = Math.pow(10, Math.floor(Math.log10(max)));
    const top = Math.ceil(max / step) * step || 1;
    const bw = (W - L - R) / daily.length;
    const y = (v) => T + (H - T - B) * (1 - v / top);
    const fmt = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    const grid = [0, 0.5, 1].map((f) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(top * f)}" y2="${y(top * f)}"/><text x="${L - 6}" y="${y(top * f) + 4}" text-anchor="end">${num(Math.round(top * f))}</text>`).join("");
    const bars = daily.map((d, i) => `<rect class="bar" x="${(L + i * bw + bw * 0.12).toFixed(1)}" y="${y(d.views).toFixed(1)}" width="${Math.max(1, bw * 0.76).toFixed(1)}" height="${(H - B - y(d.views)).toFixed(1)}" rx="2"><title>${fmt(d.day)}: ${d.views} views, ${d.visitors} visitors</title></rect>`).join("");
    const every = Math.max(1, Math.ceil(daily.length / 6));
    const labels = daily.map((d, i) => (i % every === 0 ? `<text x="${(L + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${fmt(d.day)}</text>` : "")).join("");
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Page views per day. ${daily.reduce((s, d) => s + d.views, 0)} views in total.">${grid}${bars}${labels}</svg>`;
  }

  function renderAnalytics() {
    const r = state.report, t = r.totals, pv = r.previous;
    const perSession = t.sessions ? (t.views / t.sessions).toFixed(1) : "0";
    const mobile = t.visitors ? Math.round((t.mobile / t.visitors) * 100) : 0;
    const unknown = (r.countries.find((c) => c.country === "Unknown") || { visitors: 0 }).visitors;
    const embed = typeof C.LOOKER_STUDIO_EMBED_URL === "string" && C.LOOKER_STUDIO_EMBED_URL.startsWith("https://lookerstudio.google.com/");

    $("#view").innerHTML = `
      <div class="row-head"><h2>Analytics</h2>
        <div class="ranges" role="group" aria-label="Time range">${[7, 30, 90].map((d) => `<button type="button" data-days="${d}" aria-pressed="${state.days === d}">${d} days</button>`).join("")}<button type="button" id="refresh">Refresh</button></div></div>
      <div class="kpis">
        <div class="kpi"><span class="label">Visitors</span><span class="n">${num(t.visitors)}</span>${delta(t.visitors, pv.visitors)}</div>
        <div class="kpi"><span class="label">Page views</span><span class="n">${num(t.views)}</span>${delta(t.views, pv.views)}</div>
        <div class="kpi"><span class="label">Visits</span><span class="n">${num(t.sessions)}</span>${delta(t.sessions, pv.sessions)}</div>
        <div class="kpi"><span class="label">Pages / visit</span><span class="n">${perSession}</span><span class="d">average</span></div>
        <div class="kpi"><span class="label">On mobile</span><span class="n">${mobile}%</span><span class="d">of visitors</span></div>
      </div>
      <section class="panel"><h3>Page views per day</h3>${chart(r.daily)}</section>
      <div class="grid2">
        <section class="panel"><h3>Traffic sources</h3>${rows(r.sources, (s) => `${esc(s.source)} <span class="note">· ${esc(s.channel)}</span>`, (s) => s.sessions, "visits")}</section>
        <section class="panel"><h3>Traffic channels</h3>${rows(r.channels, (c) => esc(c.channel), (c) => c.sessions, "visits")}</section>
        <section class="panel"><h3>Countries</h3>${rows(r.countries, (c) => `${esc(countryName(c.country))}${c.country !== "Unknown" ? ` <span class="note">· ${esc(c.country)}</span>` : ""}`, (c) => c.visitors, "visitors")}
          ${t.visitors && unknown / t.visitors > 0.5 ? '<p class="note">Most countries show as Unknown. Check that GEO_LOOKUP is true in js/config.js (see the guide).</p>' : ""}</section>
        <section class="panel"><h3>Top pages</h3>${rows(r.pages, (p) => esc(p.path), (p) => p.views, "views")}</section>
        <section class="panel"><h3>Devices</h3>${rows(r.devices, (d) => esc(d.device), (d) => d.visitors, "visitors")}</section>
      </div>
      <section class="panel"><h3>Google Analytics 4</h3>
        ${embed ? `<iframe class="frame" title="Google Analytics report" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups" src="${esc(C.LOOKER_STUDIO_EMBED_URL)}"></iframe>`
          : '<p class="note">The numbers above come from your own private counter. Google Analytics 4 collects its own, more detailed report (audiences, engagement, real-time).</p>'}
        <a class="btn" href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">Open Google Analytics</a>
        <p class="note">The two can differ a little: some visitors block Google Analytics, and some browsers block the private counter.</p></section>`;
    $$("[data-w]").forEach((el) => el.style.setProperty("--w", el.dataset.w + "%"));
    $$("[data-days]").forEach((b) => b.addEventListener("click", () => { state.days = +b.dataset.days; show("analytics"); }));
    $("#refresh").addEventListener("click", () => show("analytics"));
  }

  /* ---------- start ---------- */
  (async () => {
    if (!SB || !SB.configured) { showSetup(); return; }
    if (!SB.loggedIn()) { showLogin(); return; }
    try { await enter(); }
    catch (e) { showLogin(nice(e)); }
  })();
})();
