/* QP Client Studio — sign in, clients, brand setup, builder with per-device styles, present and view-only links.
   Everything a client has is one document saved to the team's cloud database, autosaved as you work. */
(() => {
  "use strict";
  const R = window.QPRender, K = window.QPCatalog, { icon, esc } = R;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const DEV = {
    mobile: { label: "Mobile", mode: "mobile", size: { portrait: [412, 917], landscape: [917, 412] }, path: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2" },
    tablet: { label: "Tablet", mode: "tablet", size: { portrait: [834, 1194], landscape: [1194, 834] }, path: "M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2" },
    web: { label: "Web", mode: "web-1440", size: { landscape: [1440, 900] }, path: "M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 21h8M12 17v4" },
    tv: { label: "TV", mode: "tv", size: { landscape: [1920, 1080] }, path: "M3 5h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 21h8" },
  };
  const devIcon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${DEV[k].path}"/></svg>`;

  // ================================================================== API
  async function api(op, { method = "GET", id, body, query } = {}) {
    const q = new URLSearchParams({ op, ...(id ? { id } : {}), ...(query || {}) });
    const r = await fetch("/api/studio?" + q, { method, credentials: "same-origin", headers: { "X-QP": "1", ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    let j = {}; try { j = await r.json(); } catch { /* empty */ }
    if (!r.ok) throw Object.assign(new Error(j.error || `Something went wrong (${r.status}).`), { status: r.status, data: j });
    return j;
  }

  // ================================================================== state
  let ME = null, CLIENTS = [], D = null, REV = 0, VIEW_ONLY = false;
  // Inside the platform shell the Next.js app owns sign in, the client list and brand setup (React). This builder only
  // asks the shell to move there; opened on its own it still shows its own screens.
  const EMBEDDED = (() => { try { return window.parent !== window; } catch { return false; } })();
  const parentNav = (to, id) => window.parent.postMessage({ type: "qp-studio-nav", to, id }, location.origin);
  const UI = { view: "", device: "mobile", orientation: "portrait", mode: "dark", zoom: "fit", pageId: null, selected: null, menuOpen: false, step: 0, pPage: null, pDevice: "mobile", pMode: "dark", spDevice: "mobile" };
  const DEFAULT_BRAND = () => ({ colors: { primary: "#5b5bf6", secondary: "#ff6b35", bgDark: "", bgLight: "" }, palette: [], logoDark: null, logoLight: null, fonts: { heading: { source: "google", family: "Manrope" }, body: { source: "google", family: "Inter" } }, radius: "Soft", buttons: "Rounded", treatment: "static", modes: "both", defaultMode: "dark" });
  const page = () => (D && (D.pages.find((p) => p.id === UI.pageId) || D.pages[0])) || null;
  const sel = () => { if (!D) return undefined; if (/^chrome:/.test(UI.selected || "")) return D.chrome[UI.selected.slice(7)]; return page() ? page().blocks.find((b) => b.id === UI.selected) : undefined; };
  const isApp = (b) => !!(b && K.COMPONENTS[b.kind] && K.COMPONENTS[b.kind].app);
  const orientationOf = (dev, o) => (dev === "tablet" || dev === "mobile" ? o : DEV[dev].size.portrait ? "portrait" : "landscape");
  const modesAllowed = () => (D.brand.modes === "dark" ? ["dark"] : D.brand.modes === "light" ? ["light"] : ["dark", "light"]);

  // ================================================================== theme: the client's brand applied to every screen
  const hexRgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return null; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const toHex = (r, g, b) => "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
  const mix = (h, t, a) => { const A = hexRgb(h) || [0, 0, 0], B = hexRgb(t) || [0, 0, 0]; return toHex(A[0] + (B[0] - A[0]) * a, A[1] + (B[1] - A[1]) * a, A[2] + (B[2] - A[2]) * a); };
  const rgba = (h, a) => { const c = hexRgb(h) || [0, 0, 0]; return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  const lum = (h) => { const c = (hexRgb(h) || [0, 0, 0]).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const RADIUS = { Sharp: [2, 4, 2, 4, 3], Soft: [8, 12, 6, 8, 4], Rounded: [14, 20, 10, 12, 6], Round: [20, 28, 14, 16, 10] };
  const BTN = { Square: [4, 4], Rounded: [10, 8], Pill: [999, 999] };
  const famVar = (f, fallback) => (!f ? null : f.source === "upload" && f.asset ? `"QPC-${f.asset}", ${fallback}` : f.family ? `"${f.family}", ${fallback}` : null);
  const RADIUS_KEYS = [["card", "Cards"], ["hero", "Hero cards"], ["thumb", "Thumbnails"], ["input", "Text fields"], ["badge", "Badges and tags"]];
  // colour roles: the first four are the basics; the rest are optional and map onto more of the design tokens
  const ROLES = [
    ["primary", "Primary", "Buttons, highlights, progress and focus"], ["secondary", "Secondary", "Gradients and accents"],
    ["bgDark", "Dark background", "Surfaces, borders and fades are worked out from it"], ["bgLight", "Light background", ""],
    ["surfaceDark", "Dark surface", "Cards, sheets and fields in dark mode"], ["surfaceLight", "Light surface", "Cards, sheets and fields in light mode"],
    ["textDark", "Text on dark", "Main text in dark mode"], ["textLight", "Text on light", "Main text in light mode"],
    ["gradientStart", "Gradient start", "Gradient buttons and brand gradients"], ["gradientEnd", "Gradient end", ""],
    ["link", "Links", ""], ["live", "Live", "Live badges and dots"], ["premium", "Premium", "Premium badges, crowns and gold accents"],
    ["error", "Error", ""], ["success", "Success", ""], ["warning", "Warning", ""],
  ];
  const BASIC_ROLES = ["primary", "secondary", "bgDark", "bgLight"];
  const statusVars = (v, name, c, dark) => { if (!hexRgb(c)) return; v[`--qp-color-status-${name}-default`] = c; v[`--qp-color-status-${name}-text`] = dark ? mix(c, "#ffffff", 0.3) : mix(c, "#000000", 0.2); v[`--qp-color-status-${name}-subtle`] = rgba(c, 0.16); };
  const onColour = (c) => (lum(c) > 0.45 ? "#0a0a0a" : "#ffffff");
  function themeVars(brand, mode) {
    const v = {}, c = brand.colors || {}, dark = mode === "dark", fin = brand.treatment === "custom" ? { angle: 135, blur: 16, glass: 50, ...(brand.finish || {}) } : null, glass = fin ? fin.glass / 100 : 0.5;
    const gS = hexRgb(c.gradientStart) ? c.gradientStart : null, gE = hexRgb(c.gradientEnd) ? c.gradientEnd : null;
    if (hexRgb(c.primary)) {
      const p = c.primary, on = onColour(p);
      Object.assign(v, {
        "--qp-color-brand-primary-default": p, "--qp-color-brand-primary-hover": mix(p, dark ? "#ffffff" : "#000000", 0.12), "--qp-color-brand-primary-pressed": mix(p, "#000000", 0.18), "--qp-color-brand-primary-subtle": rgba(p, 0.18),
        "--qp-color-text-brand": dark ? mix(p, "#ffffff", 0.35) : mix(p, "#000000", 0.3), "--qp-color-icon-brand": dark ? mix(p, "#ffffff", 0.35) : mix(p, "#000000", 0.3), "--qp-color-text-link": dark ? mix(p, "#ffffff", 0.45) : mix(p, "#000000", 0.25),
        "--qp-color-border-brand": dark ? p : mix(p, "#000000", 0.35), "--qp-color-text-on-brand": on, "--qp-color-icon-on-brand": on, "--qp-color-focus-ring": p, "--qp-color-ott-progress-fill": p,
        "--qp-paint-action-primary-solid": p, "--qp-paint-action-primary-on-solid": on,
        "--qp-paint-action-primary-gradient-start": gS || mix(p, "#ffffff", 0.12), "--qp-paint-action-primary-gradient-end": gE || (hexRgb(c.secondary) ? c.secondary : mix(p, "#000000", 0.25)), "--qp-paint-action-primary-on-gradient": onColour(gS || p),
        "--qp-paint-action-primary-frost-start": rgba(p, glass), "--qp-paint-action-primary-frost-end": rgba(p, glass * 0.56), "--qp-paint-action-primary-on-frost": "#ffffff", "--qp-paint-action-primary-frost-stroke-start": rgba(p, Math.min(1, glass + 0.2)),
        "--qp-color-gradient-brand-start": gS || p, "--qp-color-gradient-brand-mid": mix(gS || p, gE || c.secondary || p, 0.5), "--qp-color-gradient-brand-end": gE || (hexRgb(c.secondary) ? c.secondary : mix(p, "#ffffff", 0.3)),
      });
    }
    if (hexRgb(c.secondary)) v["--qp-color-brand-secondary-default"] = c.secondary;
    const bg = dark ? c.bgDark : c.bgLight, ink = dark ? "#ffffff" : "#000000";
    if (hexRgb(bg)) Object.assign(v, {
      "--qp-color-background-canvas": bg, "--qp-color-background-elevated": mix(bg, ink, 0.05),
      "--qp-color-surface-default": mix(bg, ink, 0.07), "--qp-color-surface-raised": mix(bg, ink, 0.1), "--qp-color-surface-hover": mix(bg, ink, 0.14), "--qp-color-surface-selected": mix(bg, ink, 0.18),
      "--qp-color-border-subtle": rgba(ink, 0.08), "--qp-color-border-default": rgba(ink, 0.14), "--qp-color-border-strong": rgba(ink, 0.26),
      "--qp-color-scrim-canvas-solid": bg, "--qp-color-scrim-canvas-mid": rgba(bg, 0.72), "--qp-color-scrim-canvas-clear": rgba(bg, 0),
      "--qp-paint-surface-nav-solid": mix(bg, ink, 0.04), "--qp-paint-surface-nav-gradient-start": mix(bg, ink, 0.06), "--qp-paint-surface-nav-gradient-end": bg,
      "--qp-paint-surface-nav-frost-start": rgba(mix(bg, ink, 0.06), 0.72), "--qp-paint-surface-nav-frost-end": rgba(bg, 0.82),
    });
    const surf = dark ? c.surfaceDark : c.surfaceLight;
    if (hexRgb(surf)) Object.assign(v, { "--qp-color-surface-default": surf, "--qp-color-surface-raised": mix(surf, ink, 0.05), "--qp-color-surface-hover": mix(surf, ink, 0.1), "--qp-color-surface-selected": mix(surf, ink, 0.14), "--qp-color-background-elevated": surf, "--qp-paint-surface-nav-solid": surf });
    const txt = dark ? c.textDark : c.textLight;
    if (hexRgb(txt)) Object.assign(v, { "--qp-color-text-primary": txt, "--qp-color-text-secondary": rgba(txt, 0.72), "--qp-color-text-tertiary": rgba(txt, 0.5), "--qp-color-icon-primary": txt, "--qp-color-icon-secondary": rgba(txt, 0.72) });
    if (hexRgb(c.link)) v["--qp-color-text-link"] = c.link;
    if (hexRgb(c.live)) Object.assign(v, { "--qp-color-ott-live": c.live, "--qp-paint-badge-live-solid": c.live, "--qp-paint-badge-live-on-solid": onColour(c.live), "--qp-paint-badge-live-gradient-start": c.live, "--qp-paint-badge-live-gradient-end": mix(c.live, "#000000", 0.25), "--qp-paint-badge-live-on-gradient": onColour(c.live) });
    if (hexRgb(c.premium)) Object.assign(v, { "--qp-color-ott-premium": c.premium, "--qp-paint-badge-premium-solid": c.premium, "--qp-paint-badge-premium-on-solid": onColour(c.premium), "--qp-paint-badge-premium-gradient-start": mix(c.premium, "#ffffff", 0.15), "--qp-paint-badge-premium-gradient-end": mix(c.premium, "#000000", 0.2), "--qp-paint-badge-premium-on-gradient": onColour(c.premium) });
    statusVars(v, "error", c.error, dark); statusVars(v, "success", c.success, dark); statusVars(v, "warning", c.warning, dark);
    const hf = famVar(brand.fonts && brand.fonts.heading, "Manrope, Inter, sans-serif"), bf = famVar(brand.fonts && brand.fonts.body, "Inter, sans-serif");
    for (const sz of ["lg", "md", "sm"]) {
      if (hf) for (const r of ["display", "headline", "title"]) v[`--qp-type-${r}-${sz}-family`] = hf;
      if (bf) for (const r of ["body", "label", "caption"]) v[`--qp-type-${r}-${sz}-family`] = bf;
    }
    const R0 = RADIUS[brand.radius] || RADIUS.Soft, cr = brand.radius === "Custom" ? { card: R0[0], hero: R0[1], thumb: R0[2], input: R0[3], badge: R0[4], ...(brand.radii || {}) } : { card: R0[0], hero: R0[1], thumb: R0[2], input: R0[3], badge: R0[4] };
    const B0 = BTN[brand.buttons] || BTN.Rounded, cb = brand.buttons === "Custom" ? { button: B0[0], chip: B0[1], height: 0, ...(brand.btn || {}) } : { button: B0[0], chip: B0[1], height: 0 };
    Object.assign(v, { "--qp-shape-radius-card": cr.card + "px", "--qp-shape-radius-card-hero": cr.hero + "px", "--qp-shape-radius-thumbnail": cr.thumb + "px", "--qp-shape-radius-input": cr.input + "px", "--qp-shape-radius-badge": cr.badge + "px", "--qp-shape-radius-button": cb.button + "px", "--qp-shape-radius-chip": cb.chip + "px" });
    if (cb.height) Object.assign(v, { "--qp-size-control-md": cb.height + "px", "--qp-size-control-lg": cb.height + 8 + "px", "--qp-size-control-sm": Math.max(28, cb.height - 8) + "px" });
    if (fin) Object.assign(v, { "--qs-angle": fin.angle + "deg", "--qs-blur": fin.blur + "px" });
    return Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
  }
  const finishBase = (b) => (b.treatment === "custom" ? (b.finish && b.finish.base) || "gradient" : b.treatment || "static");
  const loadedGoogle = new Set();
  function loadFonts(brand) {
    const f = brand.fonts || {}, css = [];
    for (const k of ["heading", "body"]) {
      const x = f[k]; if (!x) continue;
      if (x.source === "upload" && x.asset) css.push(`@font-face{font-family:"QPC-${x.asset}";src:url("/api/studio?op=asset&id=${x.asset}");font-display:swap;font-weight:100 900}`);
      if (x.source === "google" && x.family && !loadedGoogle.has(x.family)) {
        loadedGoogle.add(x.family);
        const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(x.family).replace(/%20/g, "+")}:wght@400;500;600;700;800&display=swap`;
        l.onload = () => setTimeout(rerenderScreens, 50); document.head.appendChild(l);
      }
    }
    $("#clientFonts").textContent = css.join("\n");
  }
  const brandForRender = (mode) => ({ name: D.name, logo: mode === "dark" ? D.brand.logoDark || D.brand.logoLight : D.brand.logoLight || D.brand.logoDark, mark: "letter" });

  // ================================================================== rendering one screen
  function styleFor(kind, styles, device) {
    const list = (K.STYLES[kind] || {})[device] || [{ id: "s1", name: "Style 1", preset: {} }];
    const id = (styles || {})[device] || list[0].id;
    return list.find((s) => s.id === id) || list[0];
  }
  // content is shared, with per-device overrides in b.over[device]; an edit goes to the current device unless "All devices" is chosen
  const eff = (b, dev) => ({ ...((K.COMPONENTS[b.kind] || {}).defaults || {}), ...b, ...((b.over && b.over[dev]) || {}) });
  const getVal = (b, key) => eff(b, UI.device)[key];
  function setVal(b, key, val) {
    const f = ((K.COMPONENTS[b.kind] || {}).content || []).find((c) => c.key === key);
    // shared fields have one value for every device; so does the first image or video, until a device gets its own
    if (UI.scope === "all" || (f && (f.shared || (f.type === "media" && !b[key] && !overriddenOn(b, key).length)))) { b[key] = val; if (b.over) for (const d of Object.keys(b.over)) { delete b.over[d][key]; if (!Object.keys(b.over[d]).length) delete b.over[d]; } return; }
    b.over = b.over || {}; b.over[UI.device] = { ...(b.over[UI.device] || {}), [key]: val };
  }
  const overriddenOn = (b, key) => Object.keys(b.over || {}).filter((d) => key in b.over[d]);
  function renderBlock(b, ctx) {
    const def = K.COMPONENTS[b.kind]; if (!def) return "";
    const m = { ...eff(b, ctx.device), ...styleFor(b.kind, b.styles, ctx.device).preset, ...(def.fixed || {}) };
    if (def.base === "rail") { m.tags = !!m.tagText && m.tagText !== "None"; m.tagText = m.tagText === "None" ? "New Release" : m.tagText; }
    return R.RENDER[def.base](m, ctx);
  }
  // Quickplay demo catalogue: real artwork shown until the client adds their own
  const DEMO = {};
  async function loadDemo() {
    try {
      const c = await (await fetch("/studio/defaults/catalog.json")).json();
      for (const t of c.titles) DEMO["demo:" + t.id] = { url: t.port, port: t.port, land: t.land, title: t.title, sub: [t.genres && t.genres[0], t.rating].filter(Boolean).join(" · "), description: t.description, genres: t.genres, rating: t.rating, w: 2, h: 3 };
      R.IMG.defaults = Object.keys(DEMO);
      R.IMG.genres = {}; // genre image library: name and aliases → image
      for (const g of c.genres || []) for (const n of [g.name, ...(g.aliases || [])]) R.IMG.genres[String(n).toLowerCase()] ??= g.img;
    } catch { R.IMG.defaults = []; }
  }
  function syncImages() { R.IMG.byId = { ...DEMO }; R.IMG.useDefaults = !D || D.brand.defaultArt !== "sample"; for (const [k, im] of Object.entries(D.images || {})) { R.IMG.byId[k] = { ...im, url: im.url || im.port || im.land }; if (!im.url) { probe(im.port); probe(im.land); } } R.IMG.library = D.library || []; }
  const probed = new Set(); let badT = 0;
  function probe(u) { if (!u || probed.has(u)) return; probed.add(u); const im = new Image(); im.referrerPolicy = "no-referrer"; im.onerror = () => { R.IMG.bad.add(u); clearTimeout(badT); badT = setTimeout(rerenderScreens, 400); }; im.src = u; }
  // menu order: pages in D.chrome.nav.order first, then any others in page order
  function navPages() { const o = (D.chrome && D.chrome.nav.order) || [], at = (p) => { const i = o.indexOf(p.id); return i < 0 ? 1000 + D.pages.indexOf(p) : i; }; return [...D.pages].sort((a, b) => at(a) - at(b)); }
  function paint(el, { pg, device, orientation, mode, selectable }) {
    const ori = orientationOf(device, orientation), [W, H] = DEV[device].size[ori] || DEV[device].size.portrait || DEV[device].size.landscape;
    const tb = D.chrome.topbar, nv = D.chrome.nav;
    const ctx = { device, orientation: ori, brand: brandForRender(mode), page: pg, top: { ...eff(tb, device), style: styleFor("topbar", tb.styles, device).preset.top }, nav: { ...eff(nv, device), style: styleFor("nav", nv.styles, device).preset.nav } };
    el.setAttribute("data-qp-theme", "quickplay-base-" + mode); el.setAttribute("data-qp-device", DEV[device].mode);
    for (const a of ["actions", "surfaces", "badges"]) el.setAttribute("data-qp-" + a, finishBase(D.brand));
    el.setAttribute("style", `width:${W}px;height:${H}px;--qs-logo-scale:${(Number(eff(tb, device).logoScale) || 100) / 100};${themeVars(D.brand, mode)}`);
    el.className = `screen dev-${device} ori-${ori}`;
    const offDev = (b) => K.COMPONENTS[b.kind]?.mobileOnly && device !== "mobile";
    const blocks = pg.blocks.map((b, i) => eff(b, device).hidden || offDev(b) ? (selectable ? `<div class="blk is-hidden${b.id === UI.selected ? " is-sel" : ""}" data-id="${b.id}"><div class="hid-ph">${icon(K.COMPONENTS[b.kind].icon)}<span>${esc(K.COMPONENTS[b.kind].label)} ${offDev(b) ? "is for phones only" : "is hidden on " + DEV[device].label}</span></div></div>` : "") : `<div class="blk${selectable && b.id === UI.selected ? " is-sel" : ""}${(b.notes || []).some((n) => !n.done) && selectable ? " has-notes" : ""}" data-id="${b.id}"${selectable && (b.notes || []).some((n) => !n.done) ? ` data-notes="${(b.notes || []).filter((n) => !n.done).length}"` : ""}>${renderBlock(b, { ...ctx, firstRail: K.COMPONENTS[b.kind]?.base === "rail" && pg.blocks.findIndex((x) => K.COMPONENTS[x.kind]?.base === "rail") === i })}</div>`).join("");
    el.innerHTML = R.chrome(ctx, D.pages.includes(pg) ? navPages() : [pg, ...navPages()].filter((x, i, a) => a.indexOf(x) === i), pg.id, blocks || (selectable ? `<div class="empty-page"><b>Start building ${esc(pg.name)}</b><span>Add your first component, or drag one from the left panel.</span><div class="ep-add">${["hero", "cw", "portrait", "heading", "form", "list", "buttons", "onboarding"].map((k) => `<button data-add="${k}">${icon(K.COMPONENTS[k].icon)}${esc(K.COMPONENTS[k].label)}</button>`).join("")}</div></div>` : ""));
    restoreSlides(el);
    if (selectable && /^chrome:/.test(UI.selected || "")) { const c = el.querySelector(`[data-chrome="${UI.selected.slice(7)}"]`); if (c) c.classList.add("is-sel"); }
    return [W, H];
  }
  // hero carousels play in every preview; each remembers its slide across re-renders
  const slideAt = {};
  function setSlide(car, i) { car.dataset.i = i; [...car.children].forEach((s, k) => s.classList.toggle("on", k === i)); const scr = car.closest(".screen"); if (scr) slideAt[scr.id + ":" + car.dataset.bid] = i; }
  function restoreSlides(el) { el.querySelectorAll(".hero-car").forEach((c) => { const i = slideAt[el.id + ":" + c.dataset.bid]; if (i) setSlide(c, i % Number(c.dataset.n)); }); }
  setInterval(() => { if (document.hidden) return; $$(".hero-car").forEach((c) => { if (c.closest("[hidden]") || c.matches(":hover")) return; setSlide(c, (Number(c.dataset.i || 0) + 1) % Number(c.dataset.n)); }); }, 5000);
  function fitTo(stage, frame, screen, [W, H], zoom = "fit", pad = 64) {
    const avW = stage.clientWidth - pad, avH = stage.clientHeight - pad;
    const s = Math.max(0.12, zoom === "fit" ? Math.min(1, avW / W, avH / H) : Number(zoom));
    frame.style.width = W * s + "px"; frame.style.height = H * s + "px"; screen.style.transform = `scale(${s})`; return s;
  }
  function rerenderScreens() { if (!D) return; if (UI.view === "build") renderCanvas(); if (UI.view === "setup") renderSetupPreview(); if (UI.view === "present") renderPresent(); }

  // ================================================================== autosave
  let saveTimer = 0, saving = false, again = false, saveState = "saved", lastSaved = Date.now();
  function setSave(s) {
    saveState = s; if (s === "saved") lastSaved = Date.now();
    const txt = { saved: "Saved", saving: "Saving…", unsaved: "Saving…", error: "Not saved · retrying", conflict: "Not saved" }[s];
    $$("[data-save-state]").forEach((el) => { el.textContent = txt; el.className = "save-state s-" + s; el.title = s === "saved" && D ? `Saved for the team${D.updatedBy ? " · last edit by " + D.updatedBy : ""}` : ""; });
  }
  function scheduleSave() { if (VIEW_ONLY) return; setSave("unsaved"); clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 700); }
  async function saveNow() {
    if (!D || VIEW_ONLY) return;
    if (saving) { again = true; return; }
    saving = true; setSave("saving");
    try {
      const r = await api("client", { method: "PUT", id: D.id, body: { rev: REV, doc: D } });
      REV = r.rev; D.updatedAt = r.updatedAt; D.updatedBy = r.updatedBy; setSave("saved");
    } catch (e) {
      if (e.status === 409) { setSave("conflict"); conflict(e.data); }
      else if (e.status === 401) { setSave("error"); toast("Your session ended. Sign in again; your changes are kept in this tab."); showLogin(); } // stays in the builder so unsaved edits in this tab survive
      else { setSave("error"); clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 5000); if (e.status === 413) toast(e.message); }
    } finally { saving = false; if (again) { again = false; saveNow(); } }
  }
  function conflict(data) {
    dialog(`<h2>Someone else changed this client</h2><p class="muted">${esc(data.doc.updatedBy || "A teammate")} saved changes while you were editing. Load their version, or keep yours and replace theirs.</p><div class="row"><button class="btn ghost" data-dlg="theirs">Load their version</button><button class="btn primary" data-dlg="mine">Keep mine</button></div>`, (a) => {
      if (a === "theirs") { D = data.doc; REV = data.rev; hist.past = []; hist.future = []; syncImages(); loadFonts(D.brand); setSave("saved"); route(); }
      if (a === "mine") { REV = data.rev; saveNow(); }
    });
  }
  window.addEventListener("beforeunload", (e) => { if (saveState !== "saved" && D && !VIEW_ONLY) { e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("focus", async () => {
    if (!D || VIEW_ONLY || saveState !== "saved" || saving) return;
    try { const r = await api("client", { id: D.id }); if (r.rev > REV) { D = r.doc; REV = r.rev; syncImages(); loadFonts(D.brand); route(); toast(`Updated with ${D.updatedBy || "a teammate"}'s changes`); } } catch { /* offline */ }
  });

  // history (undo/redo of the client document)
  const hist = { past: [], future: [] }; let snap = "";
  function commit() { hist.past.push(snap); if (hist.past.length > 80) hist.past.shift(); hist.future = []; snap = JSON.stringify(D); scheduleSave(); }
  function undo() { if (!hist.past.length) return; hist.future.push(JSON.stringify(D)); D = JSON.parse(hist.past.pop()); snap = JSON.stringify(D); syncImages(); loadFonts(D.brand); scheduleSave(); route(); }
  function redo() { if (!hist.future.length) return; hist.past.push(JSON.stringify(D)); D = JSON.parse(hist.future.pop()); snap = JSON.stringify(D); syncImages(); loadFonts(D.brand); scheduleSave(); route(); }

  // ================================================================== small UI helpers
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200); }
  let dlgCb = null;
  function dialog(html, cb) { $("#dlgCard").innerHTML = html; $("#dlg").hidden = false; dlgCb = cb || null; const f = $("#dlgCard input"); if (f) setTimeout(() => f.focus(), 30); }
  function closeDialog() { $("#dlg").hidden = true; dlgCb = null; }
  const ago = (iso) => { if (!iso) return ""; const s = (Date.now() - new Date(iso)) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" }); };
  function show(view) { UI.view = view; for (const v of ["Login", "Clients", "Setup", "Build", "Present"]) $("#v" + v).hidden = v.toLowerCase() !== view; document.body.className = "v-" + view; }
  const toB64 = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.readAsDataURL(blob); });
  async function uploadAsset(blob, type) { const r = await api("asset", { method: "POST", id: D.id, body: { type, data: await toB64(blob) } }); return r; }
  async function downscale(file, max, type = "image/jpeg", q = 0.86) {
    if (file.type === "image/svg+xml") return { blob: file, type: file.type, w: 0, h: 0 };
    const bmp = await createImageBitmap(file), sc = Math.min(1, max / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").drawImage(bmp, 0, 0, w, h);
    return { blob: await new Promise((r) => cv.toBlob(r, type, q)), type, w, h };
  }

  // ================================================================== routing
  async function route() {
    const m = /^#\/c\/([\w]+)(?:\/(brand|present))?/.exec(location.hash);
    if (VIEW_ONLY) return showPresent();
    if (!ME) return EMBEDDED ? parentNav("login") : showLogin();
    if (!m) { D = null; return EMBEDDED ? parentNav("clients") : showClients(); }
    if (!D || D.id !== m[1]) {
      try { const r = await api("client", { id: m[1] }); D = r.doc; REV = r.rev; normalise(); snap = JSON.stringify(D); hist.past = []; hist.future = []; syncImages(); loadFonts(D.brand); setSave("saved"); UI.mode = D.brand.defaultMode || "dark"; UI.pageId = null; UI.selected = null; UI.ltab = null; }
      catch (e) { toast(e.message); if (EMBEDDED) parentNav("clients"); else location.hash = "#/"; return; }
    }
    if (m[2] === "brand") return EMBEDDED ? parentNav("brand", m[1]) : showSetup();
    if (m[2] === "present") return showPresent();
    showBuild();
  }
  function normalise() {
    D.brand = { ...DEFAULT_BRAND(), ...(D.brand || {}) }; D.brand.palette = D.brand.palette || []; D.brand.colors = { ...DEFAULT_BRAND().colors, ...(D.brand.colors || {}) }; D.brand.fonts = { ...DEFAULT_BRAND().fonts, ...(D.brand.fonts || {}) };
    D.pages = D.pages || []; D.images = D.images || {}; D.library = D.library || [];
    D.chrome = D.chrome || {};
    D.chrome.topbar = { ...clone(K.COMPONENTS.topbar.defaults), styles: {}, ...(D.chrome.topbar || {}), kind: "topbar", id: "chrome:topbar" };
    D.chrome.nav = { ...clone(K.COMPONENTS.nav.defaults), styles: (D.nav && D.nav.styles) || {}, ...(D.chrome.nav || {}), kind: "nav", id: "chrome:nav" };
    delete D.nav;
    if (!modesAllowed().includes(UI.mode)) UI.mode = modesAllowed()[0];
  }
  window.addEventListener("hashchange", route);

  // ================================================================== sign in
  function showLogin() { show("login"); setTimeout(() => ($("#loginName").value ? $("#loginPass") : $("#loginName")).focus(), 30); }
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault(); $("#loginErr").textContent = "";
    try { const r = await api("login", { method: "POST", body: { name: $("#loginName").value, password: $("#loginPass").value } }); ME = { name: r.name }; $("#loginPass").value = ""; try { localStorage.setItem("qp-studio-name", r.name); } catch { /* */ } if (D && saveState !== "saved") saveNow(); route(); }
    catch (err) { $("#loginErr").textContent = err.message; }
  });

  // ================================================================== clients
  async function showClients() {
    show("clients"); $("#whoName").textContent = ME.name;
    $("#clientGrid").innerHTML = `<p class="muted">Loading clients…</p>`;
    try { CLIENTS = (await api("clients")).clients; } catch (e) { $("#clientGrid").innerHTML = `<p class="login-err">${esc(e.message)}</p>`; return; }
    renderClients();
  }
  function renderClients() {
    const q = ($("#clientSearch").value || "").toLowerCase();
    const list = CLIENTS.filter((c) => !q || (c.name || "").toLowerCase().includes(q));
    $("#clientGrid").innerHTML = `<button class="client-card new" id="newClientCard">${icon("plus")}<b>New client</b><span>Set up their brand, then build their app</span></button>` + list.map((c) => {
      const col = c.colors || {}, p = col.primary || "#5b5bf6", s2 = col.secondary || "#ff6b35";
      return `<div class="client-card" data-open="${c.id}"><div class="cc-band" style="background:linear-gradient(120deg,${esc(p)},${esc(s2)})">${c.logo ? `<img src="${esc(c.logo)}" alt="">` : `<img src="/logo.png" alt="Quickplay" class="cc-qp">`}</div><div class="cc-body"><b>${esc(c.name)}</b><span>${c.pages || 0} page${c.pages === 1 ? "" : "s"}${c.share ? " · link on" : ""}</span><small>Edited ${ago(c.updatedAt)}${c.updatedBy ? " by " + esc(c.updatedBy) : ""}</small></div><div class="cc-acts"><button class="btn ghost sm" data-c-brand="${c.id}">Brand</button><button class="btn ghost sm" data-c-present="${c.id}">Present</button><button class="btn ghost sm" data-c-more="${c.id}" title="More">⋯</button></div></div>`;
    }).join("") + (CLIENTS.length && !list.length ? `<p class="muted">No clients match “${esc(q)}”.</p>` : "");
  }
  function newClientDialog(from) {
    dialog(`<h2>${from ? "Duplicate client" : "New client"}</h2><label class="fld"><span class="fl-l">Client name</span><input type="text" id="ncName" maxlength="60" value="${from ? esc(from.name + " copy") : ""}" placeholder="e.g. Sony LIV, Hoichoi, Sun NXT"></label><div class="row"><button class="btn ghost" data-dlg="cancel">Cancel</button><button class="btn primary" data-dlg="create">${from ? "Duplicate" : "Create and set up brand"}</button></div>`, async (a) => {
      if (a !== "create") return;
      const name = $("#ncName").value.trim() || "New client";
      try {
        const base = from ? { ...from, name } : { name, brand: DEFAULT_BRAND(), pages: [], images: {}, library: [], nav: { styles: {} } };
        const r = await api("client", { method: "POST", body: { doc: base } });
        D = r.doc; REV = r.rev; normalise(); snap = JSON.stringify(D); hist.past = []; syncImages(); loadFonts(D.brand); setSave("saved"); UI.step = 0;
        location.hash = from ? `#/c/${D.id}` : `#/c/${D.id}/brand`;
      } catch (e) { toast(e.message); }
    });
  }

  // ================================================================== brand setup (first step for a new client, and editable any time)
  const STEPS = ["Client and logo", "Colours", "Typography", "Shape and finish"];
  function showSetup() { show("setup"); renderSetup(); }
  function renderSetup() {
    const b = D.brand, c = b.colors;
    $("#setupSteps").innerHTML = STEPS.map((s, i) => `<button class="${i === UI.step ? "on" : ""}" data-step="${i}"><i>${i + 1}</i>${s}</button>`).join("");
    $("#setupDone").textContent = D.pages.length ? "Back to building →" : "Start building →";
    const logoBox = (k, label, bg) => `<div class="logo-up"><div class="lu-prev" style="background:${bg}">${b[k] ? `<img src="${esc(b[k])}" alt="">` : `<img src="/logo.png" alt="" class="lu-qp"><span>Quickplay logo until you add one</span>`}</div><div><b>${label}</b><div class="row"><label class="btn ghost sm">Upload<input type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" data-logo="${k}" hidden></label>${b[k] ? `<button class="btn ghost sm" data-logo-clear="${k}">Remove</button>` : ""}</div></div></div>`;
    const colour = (k, label, help, optional) => `<div class="fld"><span class="fl-l">${label}</span><div class="color"><input type="color" data-col="${k}" value="${esc(hexRgb(c[k]) ? c[k] : optional ? (k === "bgDark" ? "#0b0c10" : "#f5f6f8") : "#5b5bf6")}"><input type="text" data-col="${k}" value="${esc(c[k] || "")}" maxlength="7" placeholder="${optional ? "Use the default" : "#RRGGBB"}">${optional && c[k] ? `<button class="btn ghost sm" data-col-clear="${k}">Default</button>` : ""}</div>${help ? `<small class="fl-h">${help}</small>` : ""}</div>`;
    const fontPick = (k, label) => {
      const f = b.fonts[k] || {};
      return `<div class="font-pick"><div class="fp-h"><b>${label}</b><div class="seg sm">${["google", "upload"].map((s) => `<button class="${f.source === s ? "on" : ""}" data-fsrc="${k}" data-v="${s}">${s === "google" ? "Google Fonts" : "Upload file"}</button>`).join("")}</div></div>
        ${f.source === "upload" ? `<div class="row"><label class="btn ghost sm">${f.asset ? "Replace font file" : "Choose font file"}<input type="file" accept=".woff2,.woff,.ttf,.otf" data-ffile="${k}" hidden></label><span class="muted small">${esc(f.fileName || "WOFF2, WOFF, TTF or OTF")}</span></div>`
        : `<div class="row"><select data-gfont="${k}">${K.GOOGLE_FONTS.map((n) => `<option ${n === f.family ? "selected" : ""}>${esc(n)}</option>`).join("")}${f.family && !K.GOOGLE_FONTS.includes(f.family) ? `<option selected>${esc(f.family)}</option>` : ""}</select></div><input type="text" data-gtype="${k}" placeholder="Or type any Google font name, then press Enter" class="mt">`}
        <div class="fp-sample" style="font-family:${esc(famVar(f, "Inter, sans-serif") || "Inter")}">${k === "heading" ? "Unlimited movies, shows and live sport" : "Watch anywhere. Cancel anytime. New episodes every Friday."}</div></div>`;
    };
    const roleInfo = Object.fromEntries(ROLES.map(([k, l, h]) => [k, [l, h]]));
    const colourRow = (k, optional) => { const [label, help] = roleInfo[k], val = c[k] || "", fallback = { bgDark: "#0b0c10", bgLight: "#f5f6f8", surfaceDark: "#1a1c22", surfaceLight: "#ffffff", textDark: "#ffffff", textLight: "#111111" }[k] || "#888888";
      return `<div class="fld role"><span class="fl-l">${label}${help ? `<small>${esc(help)}</small>` : ""}</span><div class="color"><input type="color" data-col="${k}" value="${esc(hexRgb(val) ? val : fallback)}"><input type="text" data-col="${k}" value="${esc(val)}" maxlength="7" placeholder="${optional ? "Automatic" : "#RRGGBB"}">${(b.palette || []).length ? `<select data-col-pal="${k}" title="Use a palette colour"><option value="">Palette</option>${b.palette.map((x) => `<option value="${esc(x.value)}" ${x.value.toLowerCase() === val.toLowerCase() ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>` : ""}${optional && val ? `<button class="btn ghost sm" data-col-clear="${k}" title="Back to automatic">×</button>` : ""}</div></div>`; };
    const num = (grp, k, label, val, min, max, unit, help) => `<label class="fld num"><span class="fl-l">${label}</span><span class="num-in"><input type="number" data-num-grp="${grp}" data-num-k="${k}" value="${val}" min="${min}" max="${max}"><i>${unit}</i></span>${help ? `<small class="fl-h">${help}</small>` : ""}</label>`;
    const opt = (key, val, label, sub) => `<button class="opt${b[key] === val ? " on" : ""}" data-bopt="${key}" data-v="${val}">${label}${sub ? `<small>${sub}</small>` : ""}</button>`;
    const steps = [
      `<h2>Client and logo</h2><p class="muted">Start with the client's name and logo. You can change anything later, and every page updates.</p>
       <label class="fld"><span class="fl-l">Client name</span><input type="text" data-dname value="${esc(D.name)}" maxlength="60"></label>
       ${logoBox("logoDark", "Logo for dark backgrounds", "#101114")}${logoBox("logoLight", "Logo for light backgrounds", "#f4f5f7")}
       <p class="muted small">PNG with a transparent background, or SVG, works best. If there's only one logo, it's used for both.</p>`,
      `<h2>Colours</h2><p class="muted">Start with the primary and secondary colours. If the client has a palette in CSS or JSON, import it and assign colours to roles.</p>
       <div class="imp-box">${icon("download")}<div><b>Have a CSS or JSON file?</b><span>Import the client's colours, then pick which one is primary, background, text and so on.</span></div><button class="btn ghost sm" id="colImport">Import colours</button></div>
       ${colourRow("primary")}${colourRow("secondary")}
       <div class="fld"><span class="fl-l">Appearance</span><div class="opts">${opt("modes", "both", "Dark and light")}${opt("modes", "dark", "Dark only")}${opt("modes", "light", "Light only")}</div></div>
       ${b.modes !== "light" ? colourRow("bgDark", true) : ""}${b.modes !== "dark" ? colourRow("bgLight", true) : ""}
       ${b.modes === "both" ? `<div class="fld"><span class="fl-l">Show first</span><div class="opts">${opt("defaultMode", "dark", "Dark")}${opt("defaultMode", "light", "Light")}</div></div>` : ""}
       <details class="more-roles" ${ROLES.slice(4).some(([k]) => c[k]) ? "open" : ""}><summary>More colour roles <small>${ROLES.slice(4).filter(([k]) => c[k]).length} set</small></summary><p class="muted small">Optional. Anything left empty is worked out from the colours above.</p>
         ${ROLES.slice(4).filter(([k]) => !(b.modes === "dark" && /Light$/.test(k)) && !(b.modes === "light" && /Dark$/.test(k))).map(([k]) => colourRow(k, true)).join("")}</details>
       <div class="palette"><div class="pal-h"><b>Brand palette</b><span class="muted small">${(b.palette || []).length} colours</span><button class="btn ghost sm" id="palAdd">+ Add colour</button></div>
         ${(b.palette || []).length ? `<div class="pal-grid">${b.palette.map((x, i) => `<div class="pal-sw" title="${esc(x.name)} ${esc(x.value)}"><input type="color" value="${esc(x.value)}" data-pal-val="${i}"><input type="text" value="${esc(x.name)}" data-pal-name="${i}" maxlength="40"><small>${esc(x.value)}</small><button data-pal-del="${i}" title="Remove">×</button></div>`).join("")}</div>` : `<p class="muted small">Keep the client's extra colours here. Any role can use a palette colour from its menu.</p>`}</div>`,
      `<h2>Typography</h2><p class="muted">Pick a font for headings and titles, and one for body text, labels and buttons. Use Google Fonts, or upload the client's own font files.</p>${fontPick("heading", "Headings and titles")}${fontPick("body", "Body, labels and buttons")}`,
      `<h2>Shape and finish</h2><p class="muted">Corners, button shape and the finish of buttons, navigation and badges. Pick a preset, or Custom to type exact values.</p>
       <div class="fld"><span class="fl-l">Corners</span><div class="opts">${["Sharp", "Soft", "Rounded", "Round"].map((r) => opt("radius", r, `<i class="rad" style="border-radius:${RADIUS[r][0]}px"></i>${r}`)).join("")}${opt("radius", "Custom", `<i class="rad dashed"></i>Custom`)}</div></div>
       ${b.radius === "Custom" ? `<div class="custom-vals">${RADIUS_KEYS.map(([k, l], i) => num("radii", k, l, (b.radii || {})[k] ?? RADIUS.Soft[i], 0, 64, "px")).join("")}</div>` : ""}
       <div class="fld"><span class="fl-l">Buttons</span><div class="opts">${["Square", "Rounded", "Pill"].map((r) => opt("buttons", r, `<i class="btnshape" style="border-radius:${Math.min(BTN[r][0], 14)}px"></i>${r}`)).join("")}${opt("buttons", "Custom", `<i class="btnshape dashed"></i>Custom`)}</div></div>
       ${b.buttons === "Custom" ? `<div class="custom-vals">${num("btn", "button", "Button corners", (b.btn || {}).button ?? 10, 0, 999, "px", "Use 999 for a pill")}${num("btn", "chip", "Chip corners", (b.btn || {}).chip ?? 8, 0, 999, "px")}${num("btn", "height", "Button height", (b.btn || {}).height || 44, 28, 72, "px")}</div>` : ""}
       <div class="fld"><span class="fl-l">Finish</span><div class="opts">${opt("treatment", "static", "Solid", "Flat colour")}${opt("treatment", "gradient", "Gradient", "Primary to secondary")}${opt("treatment", "frost", "Frost", "Glass and blur")}${opt("treatment", "custom", "Custom", "Your own values")}</div></div>
       ${b.treatment === "custom" ? `<div class="custom-vals"><div class="fld"><span class="fl-l">Based on</span><div class="seg">${["static", "gradient", "frost"].map((x) => `<button class="${((b.finish || {}).base || "gradient") === x ? "on" : ""}" data-fin-base="${x}">${{ static: "Solid", gradient: "Gradient", frost: "Frost" }[x]}</button>`).join("")}</div></div>${num("finish", "angle", "Gradient angle", (b.finish || {}).angle ?? 135, 0, 360, "°")}${num("finish", "blur", "Frost blur", (b.finish || {}).blur ?? 16, 0, 48, "px")}${num("finish", "glass", "Glass strength", (b.finish || {}).glass ?? 50, 5, 95, "%")}<small class="fl-h">Gradient start and end colours can be set under Colours → More colour roles.</small></div>` : ""}`,
    ];
    $("#setupForm").innerHTML = steps[UI.step] + `<div class="setup-nav">${UI.step ? `<button class="btn ghost" data-step="${UI.step - 1}">← Back</button>` : "<span></span>"}${UI.step < STEPS.length - 1 ? `<button class="btn primary" data-step="${UI.step + 1}">Next →</button>` : `<button class="btn primary" id="setupDone2">${D.pages.length ? "Back to building →" : "Start building →"}</button>`}</div>`;
    renderSetupPreview();
  }
  function renderSetupPreview() {
    if (UI.view !== "setup") return;
    const modes = modesAllowed(); if (!modes.includes(UI.mode)) UI.mode = modes[0];
    $("#spDevice").innerHTML = Object.keys(DEV).map((k) => `<button class="${UI.spDevice === k ? "on" : ""}" data-spdev="${k}">${devIcon(k)}${DEV[k].label}</button>`).join("");
    $$("#spMode button").forEach((x) => { x.classList.toggle("on", x.dataset.mode === UI.mode); x.hidden = !modes.includes(x.dataset.mode); });
    const sample = D.pages.find((p) => p.inNav) || D.pages[0] || { id: "_s", name: "Home", kind: "home", inNav: true, blocks: K.TEMPLATES.home.blocks.slice(0, 5).map((t, i) => ({ id: "s" + i, seed: i * 5, styles: {}, ...clone(K.COMPONENTS[t.kind].defaults), ...t })) };
    const keepPages = D.pages; if (!D.pages.length) D.pages = [sample];
    const size = paint($("#spScreen"), { pg: sample, device: UI.spDevice, orientation: "portrait", mode: UI.mode });
    D.pages = keepPages;
    fitTo($("#spStage"), $("#spFrame"), $("#spScreen"), size, "fit", 48);
  }
  async function onLogo(input) {
    const f = input.files[0]; if (!f) return;
    try { toast("Uploading logo…"); const d = await downscale(f, 900, "image/png"); const a = await uploadAsset(d.blob, d.type); D.brand[input.dataset.logo] = a.url; commit(); renderSetup(); toast("Logo added"); }
    catch (e) { toast(e.message || "Couldn't upload that file."); }
  }
  async function onFontFile(input) {
    const f = input.files[0]; if (!f) return; const k = input.dataset.ffile;
    const ext = (f.name.split(".").pop() || "").toLowerCase(), type = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" }[ext];
    if (!type) return toast("Choose a WOFF2, WOFF, TTF or OTF file.");
    try { toast("Uploading font…"); const a = await uploadAsset(f, type); D.brand.fonts[k] = { source: "upload", asset: a.id, fileName: f.name, family: f.name.replace(/\.[^.]+$/, "") }; commit(); loadFonts(D.brand); setTimeout(renderSetup, 150); toast("Font added"); }
    catch (e) { toast(e.message); }
  }

  // ---- import colours from CSS, SCSS, JSON (including design-token files) or a plain list
  const cv2d = document.createElement("canvas").getContext("2d");
  function cssToHex(v) {
    v = String(v).trim(); if (!/^(#[0-9a-f]{3,8}|rgba?\(|hsla?\()/i.test(v)) return null;
    cv2d.fillStyle = "#010203"; cv2d.fillStyle = v; const o = cv2d.fillStyle;
    if (o === "#010203" && !/^#010203$/i.test(v)) return null;
    if (o.startsWith("#")) return o.toLowerCase();
    const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(o); return m ? toHex2(+m[1], +m[2], +m[3]) : null;
  }
  const toHex2 = (r, g, b) => "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
  const COLOUR_RE = /#[0-9a-f]{8}\b|#[0-9a-f]{6}\b|#[0-9a-f]{3,4}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi;
  function parseColours(text) {
    const out = [], seen = new Set(), add = (name, raw) => { const hex = cssToHex(raw); if (!hex) return; const n = (name || "").replace(/^[-$@]+|^(color|colour|colors|colours)[-._]/gi, "").replace(/[._]/g, "-").trim() || `Colour ${out.length + 1}`; const key = n.toLowerCase() + hex; if (seen.has(key)) return; seen.add(key); out.push({ name: n.slice(0, 40), value: hex }); };
    const t = String(text || "").trim(); if (!t) return out;
    try { // JSON: flat, nested, or design tokens with value / $value
      const walk = (o, path) => {
        if (typeof o === "string") return add(path.join("-"), o);
        if (!o || typeof o !== "object") return;
        if (typeof o.value === "string" || typeof o.$value === "string") return add(path.join("-"), o.value ?? o.$value);
        for (const [k, v] of Object.entries(o)) if (!/^\$(type|description)$/.test(k)) walk(v, [...path, k]);
      };
      walk(JSON.parse(t), []); if (out.length) return out;
    } catch { /* not JSON */ }
    // CSS custom properties, SCSS / LESS variables, "name: value" lines
    const decl = /([-$@]{0,2}[a-z][\w-]*)\s*[:=]\s*([^;\n}]*)/gi; let m;
    while ((m = decl.exec(t))) { const v = (m[2].match(COLOUR_RE) || [])[0]; if (v) add(m[1], v); }
    if (!out.length) (t.match(COLOUR_RE) || []).forEach((v) => add("", v)); // bare list of colours
    return out.slice(0, 200);
  }
  function guessRole(name, hex) {
    const n = name.toLowerCase(), light = lum(hex) > 0.4;
    const rules = [[/gradient.*(start|from|1)\b/, "gradientStart"], [/gradient.*(end|to|2)\b/, "gradientEnd"], [/secondary/, "secondary"], [/primary|brand|main|key/, "primary"],
      [/(background|bg|canvas|base)\b|background|^bg/, light ? "bgLight" : "bgDark"], [/surface|card|panel|sheet|elevat|container/, light ? "surfaceLight" : "surfaceDark"],
      [/text|foreground|fg|on-?(bg|background|surface)|ink|copy/, light ? "textDark" : "textLight"], [/link/, "link"], [/live/, "live"], [/premium|gold|vip/, "premium"],
      [/error|danger|negative|critical/, "error"], [/success|positive|valid/, "success"], [/warning|caution|alert/, "warning"], [/accent|tertiary/, "secondary"]];
    for (const [re, r] of rules) if (re.test(n)) return r;
    return "";
  }
  function colourImportDialog() {
    dialog(`<h2>Import colours</h2><p class="muted">Paste the client's CSS, SCSS or JSON, or choose the file. Custom properties (<code>--brand-primary: #e50914</code>), SCSS variables, nested JSON and design-token files (<code>{"color":{"primary":{"value":"#e50914"}}}</code>) all work, and so does a plain list of colours.</p>
      <textarea id="ciText" rows="7" placeholder=":root {&#10;  --brand-primary: #e50914;&#10;  --brand-secondary: #ffb703;&#10;  --bg-dark: #0b0b0f;&#10;}"></textarea>
      <div class="row wrap"><label class="btn ghost sm">Choose a file<input type="file" id="ciFile" accept=".css,.scss,.less,.json,.txt,.js,.ts" hidden></label><button class="btn primary sm" id="ciFind">Find colours</button><span class="muted small" id="ciMsg"></span></div>
      <div id="ciResults"></div>`);
  }
  let ciFound = [];
  function renderColourResults() {
    const roleOpts = (sel) => `<option value="">Palette only</option>${ROLES.map(([k, l]) => `<option value="${k}" ${sel === k ? "selected" : ""}>${esc(l)}</option>`).join("")}`;
    $("#ciResults").innerHTML = ciFound.length ? `<div class="ci-list">${ciFound.map((x, i) => `<div class="ci-row"><span class="ci-sw" style="background:${esc(x.value)}"></span><span class="ci-name"><b>${esc(x.name)}</b><small>${esc(x.value)}</small></span><select data-ci-role="${i}">${roleOpts(x.role)}</select></div>`).join("")}</div>
      <label class="fld inline"><span class="fl-l">Also add all ${ciFound.length} to the brand palette</span><span class="sw"><input type="checkbox" id="ciPal" checked><i></i></span></label>
      <p class="muted small">If two colours are given the same role, the lower one in the list wins.</p>
      <div class="row"><button class="btn ghost" data-dlg="close">Cancel</button><button class="btn primary" id="ciApply">Apply colours</button></div>` : "";
  }
  function findColours(text) {
    ciFound = parseColours(text); const used = new Set();
    for (const x of ciFound) { const r = guessRole(x.name, x.value); x.role = r && !used.has(r) ? r : ""; if (x.role) used.add(x.role); }
    $("#ciMsg").textContent = ciFound.length ? `Found ${ciFound.length} colour${ciFound.length > 1 ? "s" : ""}. Check the roles, then apply.` : "No colours found. Check the format and try again.";
    renderColourResults();
  }
  function applyColours() {
    const b = D.brand;
    for (const x of ciFound) if (x.role) b.colors[x.role] = x.value;
    if ($("#ciPal").checked) { const have = new Set(b.palette.map((p) => p.name.toLowerCase() + p.value)); for (const x of ciFound) if (!have.has(x.name.toLowerCase() + x.value)) b.palette.push({ name: x.name, value: x.value }); }
    if (ciFound.some((x) => x.role === "bgLight") && !ciFound.some((x) => x.role === "bgDark") && b.modes === "dark") b.modes = "both";
    commit(); closeDialog(); renderSetup(); toast(`Applied ${ciFound.filter((x) => x.role).length} roles${$("#ciPal") ? "" : ""}`);
  }

  // ================================================================== builder
  function showBuild() { show("build"); if (!modesAllowed().includes(UI.mode)) UI.mode = modesAllowed()[0]; renderBuild(); }
  function renderBuild() { renderLtabs(); renderTop(); renderPages(); renderLibrary(); renderLayers(); renderProps(); renderImgLib(); renderCanvas(); }
  const refresh = () => { renderLtabs(); renderTop(); renderPages(); renderLayers(); renderProps(); renderImgLib(); renderCanvas(); };
  const RAIL_IC = {
    pages: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    components: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><path d="M17 13.5v7M13.5 17h7"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5"/>',
    images: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5L6 20"/>',
  };
  function renderLtabs() {
    if (!UI.ltab) UI.ltab = D.pages.length ? "components" : "pages";
    const p = page(), n = { pages: D.pages.length, components: Object.values(K.COMPONENTS).filter((c) => !c.app).length, layers: p ? p.blocks.length : 0, images: (D.library || []).length };
    const lab = { pages: "Pages", components: "Components", layers: "Layers", images: "Images" };
    const open = UI.lopen !== false;
    $("#ltabs").innerHTML = Object.keys(lab).map((k) => `<button class="${UI.ltab === k && open ? "on" : ""}" data-ltab="${k}" role="tab" aria-selected="${UI.ltab === k}" aria-label="${lab[k]}" title="${lab[k]} (${n[k]})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RAIL_IC[k]}</svg></button>`).join("");
    $$("[data-lpanel]").forEach((x) => (x.hidden = x.dataset.lpanel !== UI.ltab));
    $("#work").classList.toggle("l-closed", !open);
    $("#lTitle").textContent = lab[UI.ltab]; $("#lCount").textContent = n[UI.ltab];
    $("#lSearchBox").hidden = UI.ltab === "images";
    $("#lSearch").placeholder = { pages: "Search pages", components: "Search components", layers: "Search layers" }[UI.ltab] || "Search";
  }
  function renderTop() {
    const lg = D.brand.logoDark || D.brand.logoLight; // the studio is dark, so prefer the logo made for dark backgrounds
    $("#clientChip").title = D.name;
    $("#clientChip").innerHTML = lg ? `<img class="cc-logo" src="${esc(lg)}" alt="${esc(D.name)}" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:this.alt}))">` : `<img class="cc-qp" src="/logo.png" alt=""><b>${esc(D.name)}</b>`;
    $("#deviceSeg").innerHTML = Object.keys(DEV).map((k) => `<button class="${UI.device === k ? "on" : ""}" data-device="${k}">${devIcon(k)}<span>${DEV[k].label}</span></button>`).join("");
    { const turns = UI.device === "tablet" || UI.device === "mobile", ob = $("#oriBtn"); ob.disabled = !turns; ob.textContent = orientationOf(UI.device, UI.orientation) === "portrait" ? "Portrait" : "Landscape"; ob.title = turns ? "Rotate the screen" : DEV[UI.device].label + " is landscape only"; } // always there, so nothing shifts when the device changes
    const modes = modesAllowed(); $$("#appearSeg button").forEach((b) => { b.classList.toggle("on", b.dataset.v === UI.mode); b.hidden = !modes.includes(b.dataset.v); });
    $("#undoBtn").disabled = !hist.past.length; $("#redoBtn").disabled = !hist.future.length;
  }
  // ---- wireframe skeletons: a tiny, label-free sketch of each component, so the side panels read like a layout
  const SK = (() => {
    const l = (w, c = "") => `<u class="sk-l${c ? " " + c : ""}" style="width:${w}%"></u>`, pill = (w) => `<u class="sk-pill"${w ? ` style="width:${w}%"` : ""}></u>`;
    const cards = (n, c, inner = "") => `<span class="sk-row">${`<b class="sk-c ${c}">${inner}</b>`.repeat(n)}</span>`;
    const rail = (n, c, inner) => l(36, "h") + cards(n, c, inner);
    const ep = (n) => Array.from({ length: n }, () => `<span class="sk-ep"><b class="sk-c l"></b><span>${l(82)}${l(54)}</span></span>`).join("");
    const M = {
      hero: `<b class="sk-art"></b><span class="sk-end">${l(58, "h")}${l(38)}${pill(34)}</span>`,
      cw: l(36, "h") + cards(3, "l", '<i class="sk-bar"></i>'), portrait: rail(4, "p"), landscape: rail(3, "l"), top10: l(36, "h") + cards(4, "p", "<em></em>"),
      square: rail(4, "s"), circle: rail(5, "o"), live: l(36, "h") + cards(3, "l", '<s class="sk-live"></s>'),
      matches: l(36, "h") + `<span class="sk-row">${'<b class="sk-c m"><i class="sk-dot"></i><i class="sk-dot"></i></b>'.repeat(2)}</span>`,
      shorts: rail(4, "v"), feature: l(36, "h") + cards(1, "w") + l(50), branded: l(36, "h") + cards(4, "s"),
      chips: `<span class="sk-row">${'<u class="sk-pill chip"></u>'.repeat(4)}</span>`,
      banner: `<b class="sk-ban">${l(52, "h")}${l(34)}${pill(24)}</b>`,
      grid: `<span class="sk-grid">${'<b class="sk-c p"></b>'.repeat(6)}</span>`,
      search: `<span class="sk-search"><i class="sk-dot"></i>${l(40)}</span>`,
      detail: cards(1, "w") + l(60, "h") + l(40) + `<span class="sk-row">${pill()}${pill()}</span>`,
      player: `<b class="sk-c w play"><i class="sk-play"></i><i class="sk-seek"></i></b>`,
      episodes: l(30, "h") + ep(2), heading: l(52, "h") + l(34),
      form: '<u class="sk-in"></u>'.repeat(3) + `<u class="sk-btn"></u>`, buttons: '<u class="sk-btn"></u><u class="sk-btn ghost"></u>', spacer: '<u class="sk-space"></u>',
      profile: `<span class="sk-ep"><b class="sk-c o"></b><span>${l(60, "h")}${l(40)}</span></span>`,
      list: `<span class="sk-li">${l(52)}<i class="sk-chev"></i></span>`.repeat(3),
      plans: `<span class="sk-row">${'<b class="sk-c q"></b>'.repeat(2)}</span>`,
      onboarding: cards(1, "w") + `<u class="sk-dots"></u><u class="sk-btn"></u>`,
      choices: `<span class="sk-grid g4">${'<b class="sk-c o"></b>'.repeat(8)}</span>`,
    };
    return (k) => `<span class="sk k-${k}">${M[k] || M.heading}</span>`;
  })();
  // a whole page as a miniature sketch: shared top bar, its components stacked, shared navigation
  const pageThumb = (kinds, chrome = true) => `<span class="pt">${chrome ? '<span class="pt-top"><u class="a"></u><u></u><u></u></span>' : ""}<span class="pt-in${chrome ? "" : " bare"}">${kinds.slice(0, 7).map(SK).join("") || '<span class="pt-empty"></span>'}</span>${chrome ? '<span class="pt-nav"><u class="on"></u><u></u><u></u><u></u></span>' : ""}</span>`;
  const blankBtn = `<button class="np-blank" data-newpage="blank">${icon("plus")}<span><b>Blank page</b><small>Start from scratch and add components</small></span></button>`;
  const newPageMenu = (big) => blankBtn + K.TEMPLATE_GROUPS.map(([g, items]) => `<div class="np-g">${esc(g)}</div>` + (big
    ? `<div class="np-items big">${items.map(([k, l]) => `<button data-newpage="${k}">${icon(K.PAGE_ICONS[k] || "grid")}<span>${esc(l)}</span></button>`).join("")}</div>`
    : `<div class="np-items cards">${items.map(([k, l]) => { const t = K.TEMPLATES[k]; return `<button data-newpage="${k}" title="${esc(l)}">${pageThumb(t.blocks.map((b) => b.kind), t.chrome !== "none")}<span class="np-l">${esc(l)}</span></button>`; }).join("")}</div>`)).join("");
  function renderPages() {
    $("#newMenu").innerHTML = UI.menuOpen ? newPageMenu() : ""; $("#newMenu").hidden = !UI.menuOpen;
    $("#pageList").innerHTML = (D.pages.length ? "" : `<p class="muted small lp-empty">No pages yet. Use + New page to start from a blank page or a template.</p>`) + D.pages.map((p) => `<button class="pg${page() && p.id === page().id ? " on" : ""}" data-page="${p.id}" title="${esc(p.name)}">${pageThumb(p.blocks.map((b) => b.kind), p.chrome !== "none")}<span class="pg-n"><span class="pg-t">${icon(K.PAGE_ICONS[p.kind] || "grid")}<b>${esc(p.name)}</b>${p.inNav ? '<i class="nav-dot" title="In navigation"></i>' : ""}</span><small>${p.blocks.length} ${p.blocks.length === 1 ? "component" : "components"}</small></span></button>`).join("");
    applySearch();
  }
  function renderLibrary() {
    $("#library").innerHTML = K.GROUPS.map(([g, keys]) => `<div class="lib-g">${esc(g)}</div>` + keys.map((k) => { const d = K.COMPONENTS[k]; return `<button class="lib" data-add="${k}" draggable="true" title="Add ${esc(d.label)} · ${esc(d.hint)}"><span class="lib-th">${SK(k)}<i class="lib-plus">${icon("plus")}</i></span><span class="lib-n"><b>${esc(d.label)}</b></span></button>`; }).join("")).join("");
    applySearch();
  }
  // the search box in the side panel filters whichever list is open; group headings hide when nothing under them matches
  function applySearch() {
    const q = (UI.q || "").trim().toLowerCase(), hit = (el) => !q || el.textContent.toLowerCase().includes(q);
    $$("#pageList .pg, #layers .ly:not(.app-wide), #newMenu .np-blank, #newMenu .np-items > button, #library .lib").forEach((el) => (el.hidden = !hit(el)));
    let head = null, any = false;
    const close = () => { if (head) head.hidden = !!q && !any; };
    for (const el of $("#library").children) { if (el.classList.contains("lib-g")) { close(); head = el; any = false; } else any ||= !el.hidden; }
    close();
    $$("#newMenu .np-items").forEach((g) => { const some = [...g.children].some((c) => !c.hidden); g.hidden = !some; if (g.previousElementSibling) g.previousElementSibling.hidden = !some; });
  }
  function renderLayers() {
    const p = page(); if (!p) { $("#layers").innerHTML = `<p class="muted">No page yet.</p>`; return; }
    const appRow = (k) => { const c = D.chrome[k], d = K.COMPONENTS[k]; return `<div class="ly app-wide${UI.selected === "chrome:" + k ? " on" : ""}" data-sel="chrome:${k}">${icon(d.icon)}<span class="ly-name">${esc(d.label)}</span><small title="Shared by all pages">${esc(styleFor(k, c.styles, UI.device).name)}</small></div>`; };
    const showBars = p.chrome !== "none";
    $("#layers").innerHTML = (showBars ? appRow("topbar") + '<div class="ly-sep"></div>' : "") + p.blocks.map((b, i) => { const d = K.COMPONENTS[b.kind]; const st = styleFor(b.kind, b.styles, UI.device); return `<div class="ly${b.id === UI.selected ? " on" : ""}" data-sel="${b.id}" draggable="true" data-idx="${i}"><span class="grip">⋮⋮</span>${icon(d.icon)}<span class="ly-name">${esc(b.title && d.base === "rail" ? b.title : d.label)}</span>${eff(b, UI.device).hidden ? `<small class="ly-hid" title="Hidden on ${DEV[UI.device].label}">hidden</small>` : ""}${(b.notes || []).some((n) => !n.done) ? `<small class="ly-note" title="Open notes">● ${(b.notes || []).filter((n) => !n.done).length}</small>` : ""}${Object.keys(b.over || {}).length ? `<small class="ly-ovr" title="Has device-specific content">◐</small>` : ""}<small>${esc(st.name)}</small></div>`; }).join("") + (p.blocks.length ? "" : `<p class="muted small">No components on this page yet.</p>`) + (showBars ? '<div class="ly-sep"></div>' + appRow("nav") : "");
  }
  function renderCanvas() {
    if (UI.view !== "build") return;
    const p = page(), screen = $("#screen");
    if (!p) {
      const size = paint(screen, { pg: { id: "_none", name: "", blocks: [], chrome: "none" }, device: UI.device, orientation: UI.orientation, mode: UI.mode, selectable: true });
      screen.innerHTML = `<div class="app is-bare"><main class="app-main"><div class="start-app"><div class="sa-head">${icon("flame")}<b>Build ${esc(D.name)}'s app</b><span>Pick a starting point. Every component starts on Style 1 for each device.</span></div>${newPageMenu(true)}</div></main></div>`;
      UI.size = size; refit(); renderBpBar(); return;
    }
    const key = p.id + UI.device + UI.orientation, prev = $("#screen .app-main"), same = prev && renderCanvas.key === key, st = same ? prev.scrollTop : 0;
    const samePage = prev && String(renderCanvas.key || "").startsWith(p.id);
    // keep each block's sideways scroll (rails, chips, thumbnails) across re-renders
    const side = {}; if (samePage) $$("#screen .blk[data-id]").forEach((el) => { const all = [...el.querySelectorAll("*")]; all.forEach((n, i) => { if (n.scrollLeft > 0) (side[el.dataset.id] ||= []).push([i, n.scrollLeft]); }); });
    const size = paint(screen, { pg: p, device: UI.device, orientation: UI.orientation, mode: UI.mode, selectable: true });
    renderCanvas.key = key; UI.size = size;
    if (!same) { const f = $("#frame"); f.classList.remove("in"); void f.offsetWidth; f.classList.add("in"); }
    const main = $("#screen .app-main");
    if (main) {
      main.scrollTop = st;
      // another device of the same page: bring the selected component into view instead of jumping to the top
      const selEl = !same && samePage && UI.selected && !String(UI.selected).startsWith("chrome:") && $(`#screen .blk[data-id="${UI.selected}"]`);
      if (selEl) { let y = 0, n = selEl; while (n && n !== main) { y += n.offsetTop; n = n.offsetParent; } main.scrollTop = Math.max(0, y - 72); }
      for (const [id, list] of Object.entries(side)) { const el = $(`#screen .blk[data-id="${id}"]`); if (!el) continue; const all = el.querySelectorAll("*"); for (const [i, x] of list) if (all[i]) all[i].scrollLeft = x; }
      main.addEventListener("scroll", onAppScroll, { passive: true }); onAppScroll.call(main);
    }
    refit(); renderBpBar();
    if (UI.flash) { const el = $(`#screen .blk[data-id="${UI.flash}"]`); if (el) el.classList.add("blk-in"); UI.flash = null; }
  }
  // fit or zoom the screen into the stage, and keep the readouts in step
  function refit() {
    if (UI.view !== "build" || !UI.size) return;
    const s = fitTo($("#stage"), $("#frame"), $("#screen"), UI.size, UI.zoom); UI.scale = s;
    $("#zoomLabel").textContent = Math.round(s * 100) + "%"; positionOverlay();
  }
  function zoomAnim() { const st = $("#stage"); st.classList.add("zooming"); clearTimeout(zoomAnim.t); zoomAnim.t = setTimeout(() => { st.classList.remove("zooming"); positionOverlay(); }, 380); }
  // the bar above the screen shows its size; the device itself is chosen in the top bar
  function renderBpBar() {
    if (!UI.size) return;
    const [W, H] = UI.size;
    $("#bpMeta").innerHTML = `<b>${W}</b> × ${H}`;
  }
  function onAppScroll() { const app = this.closest(".app"); if (app) app.classList.toggle("is-scrolled", this.scrollTop > 40); positionOverlay(); }
  function positionOverlay() {
    const ov = $("#selbox"), b = sel(); if (!b || UI.view !== "build") { ov.hidden = true; return; }
    const el = isApp(b) ? $(`#screen [data-chrome="${b.kind}"]`) : $(`#screen .blk[data-id="${b.id}"]`); if (!el) { ov.hidden = true; return; }
    const st = $("#stage").getBoundingClientRect(), r = el.getBoundingClientRect(), mainEl = el.closest(".app-main"), main = mainEl ? mainEl.getBoundingClientRect() : r;
    const top = Math.max(r.top, main.top), bottom = Math.min(r.bottom, main.bottom); if (bottom <= top) { ov.hidden = true; return; }
    ov.hidden = false; Object.assign(ov.style, { left: r.left - st.left + $("#stage").scrollLeft + "px", top: top - st.top + $("#stage").scrollTop + "px", width: r.width + "px", height: bottom - top + "px" });
    $("#selname").textContent = `${K.COMPONENTS[b.kind].label} · ${styleFor(b.kind, b.styles, UI.device).name}`;
  }

  // ---- properties
  function styleSection(kind, styles) {
    const total = Object.keys(DEV).reduce((n, d) => n + ((K.STYLES[kind] || {})[d] || []).length, 0);
    return `<div class="style-box"><div class="sb-h"><b>Style</b><span>Chosen separately for each device</span></div>
      ${Object.keys(DEV).map((d) => { const list = (K.STYLES[kind] || {})[d] || [], cur = styleFor(kind, styles, d);
        return `<div class="sb-row${d === UI.device ? " on" : ""}"><button class="sb-dev" data-device="${d}" title="Preview on ${DEV[d].label}">${devIcon(d)}<span>${DEV[d].label}</span></button><select data-style-dev="${d}" ${list.length < 2 ? "" : ""} aria-label="${DEV[d].label} style">${list.map((x) => `<option value="${x.id}" ${x.id === cur.id ? "selected" : ""}>${esc(x.name)}${x.note ? " · " + esc(x.note) : ""}</option>`).join("")}</select></div>`; }).join("")}
      ${total <= 4 ? `<p class="muted small">One style per device so far. Styles added to the Figma style repo appear in these menus.</p>` : ""}</div>`;
  }
  // segmented buttons only when every label fits comfortably; otherwise a dropdown
  const segFits = (labels) => labels.length <= 4 && labels.join("").length <= 22 && Math.max(...labels.map((l) => l.length)) <= 10;
  const info = (txt) => (txt ? `<span class="info" tabindex="0" title="${esc(txt)}">i</span>` : "");
  function field(p, b) {
    let val = getVal(b, p.key); const opts = p.options;
    if (val === undefined && p.dflt !== undefined) val = typeof p.dflt === "function" ? p.dflt(eff(b, UI.device), styleFor(b.kind, b.styles, UI.device).preset || {}) : p.dflt;
    const lab = (o, i) => (p.labels ? p.labels[i] : o), ovr = overriddenOn(b, p.key);
    let input = "";
    if (p.type === "toggle") input = `<label class="sw"><input type="checkbox" data-k="${p.key}" ${val ? "checked" : ""}><i></i></label>`;
    else if (p.type === "seg" && !segFits(opts.map((o, i) => String(lab(o, i))))) input = `<select data-k="${p.key}">${opts.map((o, i) => `<option value="${esc(o)}" ${String(o) === String(val) ? "selected" : ""}>${esc(lab(o, i))}</option>`).join("")}</select>`;
    else if (p.type === "seg") input = `<div class="seg">${opts.map((o, i) => `<button class="${String(o) === String(val) ? "on" : ""}" data-k="${p.key}" data-v="${esc(o)}">${esc(lab(o, i))}</button>`).join("")}</div>`;
    else if (p.type === "select") input = `<select data-k="${p.key}">${opts.map((o, i) => `<option value="${esc(o)}" ${String(o) === String(val) ? "selected" : ""}>${esc(lab(o, i))}</option>`).join("")}</select>`;
    else if (p.type === "textarea") input = `<textarea data-k="${p.key}" rows="${p.rows || 3}">${esc(val ?? "")}</textarea>`;
    else if (p.type === "text") input = `<input type="text" data-k="${p.key}" value="${esc(val ?? "")}" placeholder="${esc(p.placeholder || "")}">`;
    else if (p.type === "range") input = `<div class="rng"><input type="range" data-k="${p.key}" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${val}" data-unit="${p.unit || ""}"><output>${val}${p.unit || ""}</output></div>`;
    else if (p.type === "media") input = `${val && val.url ? `<p class="muted small">${esc(val.name || val.url)}</p>` : ""}<div class="row"><label class="btn ghost sm">${val && val.url ? "Replace" : "Upload image or video"}<input type="file" accept="image/*,video/mp4,video/webm" data-media="${p.key}" hidden></label>${val && val.url ? `<button class="btn ghost sm" data-media-clear="${p.key}">Remove</button>` : ""}</div>`;
    else if (p.type === "navitems") {
      const items = navPages().filter((x) => x.inNav), others = D.pages.filter((x) => !x.inNav);
      input = `<div class="nv-list">${items.map((x, i) => `<div class="nv-row${i >= 5 ? " over" : ""}"><span class="nv-ic">${icon(x.navIcon || R.NAV_ICONS[x.kind] || "grid")}</span><select data-nav-icon="${x.id}" title="Icon">${K.NAV_ICONS.map((n) => `<option ${n === (x.navIcon || R.NAV_ICONS[x.kind] || "grid") ? "selected" : ""}>${n}</option>`).join("")}</select><input type="text" data-nav-name="${x.id}" value="${esc(x.name)}" maxlength="24"><button class="btn icon sm" data-nav-mv="-1" data-pid="${x.id}" ${i ? "" : "disabled"} title="Move up">↑</button><button class="btn icon sm" data-nav-mv="1" data-pid="${x.id}" ${i < items.length - 1 ? "" : "disabled"} title="Move down">↓</button><button class="btn icon sm" data-nav-rm="${x.id}" title="Remove from the menu">×</button></div>`).join("") || `<p class="muted small">No menu items yet.</p>`}</div>
        <select data-nav-add><option value="">+ Add menu item…</option>${others.length ? `<optgroup label="Existing pages">${others.map((x) => `<option value="page:${x.id}">${esc(x.name)}</option>`).join("")}</optgroup>` : ""}<optgroup label="New page">${[["home", "Home"], ["movies", "Movies"], ["shows", "Shows"], ["sports", "Sports"], ["kids", "Kids"], ["mylist", "My List"], ["search", "Search"], ["list", "Downloads"], ["settings", "Settings"], ["blank", "Blank page"]].map(([k, l]) => `<option value="tpl:${k}">${l}</option>`).join("")}</optgroup></select>
        ${items.length > 5 ? `<small class="fl-h">Phones and tablets show the first 5. The rest appear on web and TV.</small>` : `<small class="fl-h">${items.length} of 5 on phones and tablets. Web and TV show them all.</small>`}`;
    }
    else if (p.type === "images") {
      const K2 = p.key, ids = (getVal(b, K2) || []).filter((id) => R.IMG.byId[id]), lib = (D.library || []).filter((id) => R.IMG.byId[id]).length, a = (x) => `data-img-key="${K2}" ${x}`;
      input = (ids.length ? `<div class="im-grid${p.alpha ? " alpha" : ""}">${ids.map((id, i) => { const im = R.IMG.byId[id]; return `<div class="im-th" title="${esc(im.title || "Untitled")} · click to rename"><span ${a(`data-img-act="title" data-i="${i}"`)} class="${R.IMG.bad.has(im.url) ? "bad" : ""}" style="background-image:url('${esc(im.url)}')"></span><small>${i + 1}</small><button ${a(`data-img-act="del" data-i="${i}"`)} title="Remove">×</button>${i ? `<button class="mv l" ${a(`data-img-act="left" data-i="${i}"`)}>‹</button>` : ""}${i < ids.length - 1 ? `<button class="mv r" ${a(`data-img-act="right" data-i="${i}"`)}>›</button>` : ""}</div>`; }).join("")}</div>` : "")
        + `<div class="row"><label class="btn ghost sm">${p.alpha ? "Upload title art" : "Upload images"}<input type="file" accept="${p.alpha ? "image/png,image/svg+xml,image/webp" : "image/*"}" multiple data-upload="block" data-img-key="${K2}" ${p.alpha ? "data-alpha=\"1\"" : ""} hidden></label>${ids.length ? `<button class="btn ghost sm" ${a('data-img-act="clear"')}>Remove all</button>` : p.alpha ? "" : '<button class="btn ghost sm" data-shuffle="1">Shuffle</button>'}</div>`
        + (true ? "" : `<small class="fl-h">${ids.length ? "Image 1 goes on card or slide 1, and so on." : lib ? "Using the client's image library." : R.IMG.useDefaults && R.IMG.defaults.length ? "Showing the Quickplay demo catalogue. Upload the client's artwork here, or drop files onto the component." : "Showing sample artwork. Upload the client's artwork here, or drop files onto the component."}</small>`);
    }
    const help = p.type === "images" ? [p.help, (getVal(b, p.key) || []).length ? "Image 1 goes on card or slide 1, and so on." : (D.library || []).length ? "Using the client's image library until you upload here." : R.IMG.useDefaults && R.IMG.defaults.length ? "Showing the Quickplay demo catalogue until you upload here. You can also drop files onto the component." : "Showing sample artwork until you upload here."].filter(Boolean).join(" ") : p.help;
    const dot = ovr.includes(UI.device) ? `<button class="ovr-dot" data-reset-k="${p.key}" title="${DEV[UI.device].label} has its own value. Click to use the shared value."></button>` : ovr.length ? `<span class="ovr-dot other" title="Own value on ${ovr.map((d) => DEV[d].label).join(", ")}"></span>` : "";
    const head = `<span class="fl-l"><span class="fl-t">${esc(p.label)}</span>${info(help)}${dot}</span>`;
    return p.type === "toggle" ? `<div class="fld tg">${head}${input}</div>` : `<div class="fld">${head}${input}</div>`;
  }
  function renderRtabs() {
    const p = page(), open = p ? [...p.blocks, D.chrome.topbar, D.chrome.nav].reduce((n, x) => n + (x.notes || []).filter((q) => !q.done).length, 0) : 0;
    UI.rtab = UI.rtab || "design";
    $("#rtabs").innerHTML = `<button class="${UI.rtab === "design" ? "on" : ""}" data-rtab="design">Design</button><button class="${UI.rtab === "notes" ? "on" : ""}" data-rtab="notes" title="${open ? open + " open" : "No open notes"}">Notes${open ? `<i class="dot"></i>` : ""}</button>`;
    $("#vBuild").classList.toggle("notes-on", UI.rtab === "notes"); // note counts show on the canvas and layers only on this tab
    $("#props").hidden = UI.rtab !== "design"; $("#notesPane").hidden = UI.rtab !== "notes";
    if (UI.rtab === "notes") renderNotes();
  }
  function renderNotes() {
    const el = $("#notesPane"), p = page(); if (!p) { el.innerHTML = `<p class="muted small">Add a page first.</p>`; return; }
    const b = sel(), list = [...p.blocks, D.chrome.topbar, D.chrome.nav].filter((x) => (x.notes || []).length);
    const label = (x) => (K.COMPONENTS[x.kind].base === "rail" && x.title ? x.title : K.COMPONENTS[x.kind].label);
    const thread = (x) => (x.notes || []).map((n) => `<div class="note t-${n.type}${n.done ? " done" : ""}"><div class="n-h"><span class="n-av">${esc((n.by || "?").charAt(0))}</span><b>${esc(n.by || "Someone")}</b><span class="n-by">${ago(n.at)}</span></div><p>${esc(n.text)}</p><div class="n-tags"><span class="n-type">${esc((NOTE_TYPES.find(([k]) => k === n.type) || [0, "Note"])[1])}</span>${n.device && n.device !== "all" ? `<span class="n-dev">${esc(DEV[n.device].label)}</span>` : ""}<span class="n-acts"><button data-note-done="${n.id}" data-note-of="${x.id}">${n.done ? "Reopen" : "Resolve"}</button><button data-note-del="${n.id}" data-note-of="${x.id}">Delete</button></span></div></div>`).join("");
    const composer = b ? `<div class="note-add"><textarea id="noteText" rows="3" placeholder="Comment on ${esc(label(b))}…"></textarea><div class="row"><select id="noteType">${NOTE_TYPES.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select><select id="noteDev"><option value="all">All devices</option>${Object.keys(DEV).map((d) => `<option value="${d}">${DEV[d].label}</option>`).join("")}</select></div><button class="btn primary sm" id="noteAdd">Post</button></div>` : `<p class="muted small">Select a component on the screen to comment on it.</p>`;
    el.innerHTML = (b ? `<div class="ph"><h2>${esc(label(b))}</h2></div>${thread(b) || `<p class="muted small">No notes yet.</p>`}${composer}` : composer)
      + (list.filter((x) => x !== b).length ? `<div class="grp">Other notes on ${esc(p.name)}</div>${list.filter((x) => x !== b).map((x) => { const open = (x.notes || []).filter((n) => !n.done); const last = (x.notes || [])[(x.notes || []).length - 1]; return `<button class="nt-item" data-sel="${x.id}"><b>${esc(label(x))}</b><span>${esc((last && last.text) || "").slice(0, 80)}</span><small>${open.length} open · ${(x.notes || []).length - open.length} resolved</small></button>`; }).join("")}` : "");
  }
  function renderProps() {
    renderRtabs();
    const el = $("#props"), b = sel(), p = page();
    if (!p) { el.innerHTML = `<div class="ph"><h2>Start the app</h2><span class="muted">No pages yet</span></div><p class="muted small">Use <b>+ New page</b>, or a starting point on the screen.</p>`; return; }
    if (!b) {
      el.innerHTML = `<div class="ph"><h2>Page</h2><span class="muted">${esc(p.name)}</span></div>
        <div class="fld"><span class="fl-l">Page name</span><input type="text" data-page-k="name" value="${esc(p.name)}"></div>
        <div class="fld inline"><span class="fl-l">Show in navigation</span><label class="sw"><input type="checkbox" data-page-k="inNav" ${p.inNav ? "checked" : ""}><i></i></label></div>
        <div class="fld"><span class="fl-l"><span class="fl-t">Screen</span>${info("Full screen hides the top bar and navigation, for onboarding, sign-in and profile pickers.")}</span><select data-page-chrome-sel>${[["auto", "With app bars"], ["back", "Back bar"], ["none", "Full screen"]].map(([k, l]) => `<option value="${k}" ${(p.chrome || "auto") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="fld inline"><span class="fl-l">Page order</span><div class="row"><button class="btn icon" id="pageUp" ${D.pages.indexOf(p) === 0 ? "disabled" : ""}>↑</button><button class="btn icon" id="pageDown" ${D.pages.indexOf(p) === D.pages.length - 1 ? "disabled" : ""}>↓</button></div></div>
        <div class="row wrap"><button class="btn ghost sm" id="dupPage">Duplicate page</button><button class="btn ghost sm" id="clearPage" ${p.blocks.length ? "" : "disabled"}>Clear page</button><button class="btn danger sm" id="delPage">Delete page</button></div>
        <div class="ph"><h2>App bars</h2><span class="muted">Shared by every page</span></div>
        <div class="row wrap"><button class="btn ghost sm" data-sel="chrome:topbar">${icon("tv")} Top bar · ${esc(styleFor("topbar", D.chrome.topbar.styles, UI.device).name)}</button><button class="btn ghost sm" data-sel="chrome:nav">${icon("home")} Navigation · ${esc(styleFor("nav", D.chrome.nav.styles, UI.device).name)}</button></div>
        <p class="muted small">You can also click the top bar or navigation on the screen.</p>
        <div class="tip">${icon("grid")}<span>Click a component on the screen to choose its style for each device and edit its content.</span></div>`;
      return;
    }
    const def = K.COMPONENTS[b.kind], idx = p.blocks.indexOf(b);
    el.innerHTML = `<div class="ph"><h2>${esc(def.label)}</h2><span class="muted">${esc(def.hint)}</span></div>
      ${isApp(b) ? `<p class="app-note">${icon("grid")}<span>Shared by every page that shows app bars. ${esc(def.note || "")}</span></p>` : `<div class="acts"><button class="btn icon" data-act="up" ${idx === 0 ? "disabled" : ""} title="Move up">↑</button><button class="btn icon" data-act="down" ${idx === p.blocks.length - 1 ? "disabled" : ""} title="Move down">↓</button><button class="btn icon" data-act="dup" title="Duplicate">⧉</button><button class="btn danger" data-act="del">Delete</button></div>`}
      ${styleSection(b.kind, b.styles)}
      <div class="ph ph-row"><h2>Content</h2><select class="mini-sel" data-scope-sel title="Where your edits apply"><option value="device" ${(UI.scope || "device") === "device" ? "selected" : ""}>Edit ${DEV[UI.device].label} only</option><option value="all" ${UI.scope === "all" ? "selected" : ""}>Edit all devices</option></select></div>
      ${isApp(b) ? "" : `<div class="fld tg"><span class="fl-l"><span class="fl-t">Show on ${DEV[UI.device].label}</span></span><label class="sw"><input type="checkbox" data-show-dev ${eff(b, UI.device).hidden ? "" : "checked"}><i></i></label></div>`}
      ${(() => { let g = null; return def.content.filter((c) => !c.when || c.when(eff(b, UI.device), styleFor(b.kind, b.styles, UI.device).preset || {})).map((c) => { const h = c.group && c.group !== g ? `<div class="grp">${esc(c.group)}</div>` : ""; g = c.group || g; return h + field(c, b); }).join(""); })()}
      ${Object.keys((b.over || {})[UI.device] || {}).filter((k) => k !== "hidden").length ? `<div class="ovr-links"><button data-ovr-apply>Copy ${DEV[UI.device].label} to all devices</button><button data-ovr-clear>Reset ${DEV[UI.device].label}</button></div>` : ""}
      <div class="figma-ref">${icon("grid")}<span>Built from <b>${esc(def.figma)}</b>.</span></div>`;
  }
  // notes for developers, designers and stakeholders, kept on each component (never shown on client links)
  const NOTE_TYPES = [["dev", "Development"], ["design", "Design"], ["req", "Requirement"], ["question", "Question"]];
  function notesSection(b) {
    const ns = b.notes || [], open = ns.filter((n) => !n.done).length;
    return `<div class="notes"><div class="ph"><h2>Notes</h2><span class="muted">${ns.length ? `${open} open · ${ns.length - open} resolved` : "For development, design and requirements"}</span></div>
      ${ns.map((n) => `<div class="note t-${n.type}${n.done ? " done" : ""}"><div class="n-h"><span class="n-type">${esc((NOTE_TYPES.find(([k]) => k === n.type) || [0, "Note"])[1])}</span>${n.device && n.device !== "all" ? `<span class="n-dev">${esc(DEV[n.device].label)}</span>` : ""}<span class="n-by">${esc(n.by || "")} · ${ago(n.at)}</span></div><p>${esc(n.text)}</p><div class="n-acts"><button data-note-done="${n.id}">${n.done ? "Reopen" : "Resolve"}</button><button data-note-del="${n.id}">Delete</button></div></div>`).join("")}
      <div class="note-add"><textarea id="noteText" rows="3" placeholder="Add a note for developers, designers or the client team…"></textarea>
        <div class="row"><select id="noteType">${NOTE_TYPES.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select><select id="noteDev"><option value="all">All devices</option>${Object.keys(DEV).map((d) => `<option value="${d}">${DEV[d].label}</option>`).join("")}</select><button class="btn primary sm" id="noteAdd">Add note</button></div></div></div>`;
  }
  function pageNotes(p) {
    const all = [...(p.blocks || []), D.chrome.topbar, D.chrome.nav].flatMap((b) => (b.notes || []).filter((n) => !n.done).map((n) => ({ b, n })));
    if (!all.length) return "";
    return `<div class="ph"><h2>Open notes</h2><span class="muted">${all.length} on this page and the app bars</span></div><div class="note-index">${all.map(({ b, n }) => `<button data-sel="${b.id}"><b>${esc(K.COMPONENTS[b.kind].label)}${b.title && K.COMPONENTS[b.kind].base === "rail" ? " · " + esc(b.title) : ""}</b><span>${esc(n.text.slice(0, 90))}</span></button>`).join("")}</div>`;
  }
  function renderImgLib() {
    const ids = (D.library || []).filter((id) => R.IMG.byId[id]), b = sel(), canAdd = b && K.COMPONENTS[b.kind].content.some((c) => c.type === "images");
    $("#imgLib").innerHTML = (ids.length ? `<div class="im-grid">${ids.map((id) => { const im = R.IMG.byId[id]; return `<div class="im-th sm" title="${esc(im.title || "Untitled")}"><span data-lib-add="${id}" class="${R.IMG.bad.has(im.url) ? "bad" : ""}" style="background-image:url('${esc(im.url)}')"></span><button data-lib-del="${id}" title="Remove from library">×</button></div>`; }).join("")}</div>` : `<p class="muted small">No artwork yet. Sample artwork is shown until you add the client's.</p>`)
      + `<div class="fld"><span class="fl-l"><span class="fl-t">Without client artwork, show</span>${info("Used wherever a component has no images of its own and the client library is empty.")}</span><select data-default-art-sel>${[["demo", `Demo catalogue (${R.IMG.defaults.length} titles)`], ["sample", "Abstract samples"]].map(([k, l]) => `<option value="${k}" ${(D.brand.defaultArt || "demo") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>`
      + `<div class="row wrap"><label class="btn ghost sm">Upload images<input type="file" accept="image/*" multiple data-upload="library" hidden></label><button class="btn ghost sm" id="sheetOpen">Import from sheet</button>${ids.length ? '<button class="btn ghost sm" id="libClear">Clear</button>' : ""}</div>`
      + (ids.length ? `<p class="muted small">${ids.length} images replace sample artwork across the app.${canAdd ? " Click one to add it to the selected component." : ""}</p>` : "");
  }

  // ---- mutations
  const newBlock = (kind, content = {}) => ({ id: uid(), kind, seed: Math.floor(Math.random() * 24), styles: { mobile: "s1", tablet: "s1", web: "s1", tv: "s1" }, ...clone(K.COMPONENTS[kind].defaults), ...content });
  const uniqueName = (base) => { let n = base, k = 2; while (D.pages.some((p) => p.name === n)) n = `${base} ${k++}`; return n; };
  function addPage(kind = "blank") {
    UI.menuOpen = false;
    const t = kind !== "blank" && K.TEMPLATES[kind];
    const p = t ? { id: "p" + uid(), kind, name: uniqueName(t.name), inNav: t.inNav || (!D.pages.length && /^(home|movies|shows|sports|mylist)$/.test(kind)), chrome: t.chrome, blocks: t.blocks.map(({ kind: k, ...c }) => newBlock(k, c)) } : { id: "p" + uid(), kind: "custom", name: uniqueName(D.pages.length ? "New page" : "Page 1"), inNav: false, blocks: [] };
    D.pages.push(p); UI.pageId = p.id; UI.selected = null; UI.ltab = t ? "layers" : "components"; commit(); refresh(); renderCanvas.key = "";
    toast(t ? `${p.name} page added` : "Blank page added · name it, then add components");
  }
  function addBlock(kind, at) {
    if (!page()) { const np = { id: "p" + uid(), kind: "custom", name: uniqueName("Page 1"), inNav: false, blocks: [] }; D.pages.push(np); UI.pageId = np.id; }
    const p = page(), b = newBlock(kind), i = at != null ? at : UI.selected ? p.blocks.findIndex((x) => x.id === UI.selected) + 1 : p.blocks.length;
    if (kind === "splash" && !p.blocks.length) p.chrome = "none"; // a splash covers the app bars
    p.blocks.splice(i, 0, b); UI.selected = b.id; UI.flash = b.id; commit(); refresh();
    requestAnimationFrame(() => { const el = $(`#screen .blk[data-id="${b.id}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(positionOverlay, 400); });
    toast(`${K.COMPONENTS[kind].label} added`);
  }
  function act(a) {
    if (isApp(sel())) return;
    const p = page(), i = p ? p.blocks.findIndex((x) => x.id === UI.selected) : -1; if (i < 0) return;
    if (a === "up" && i > 0) [p.blocks[i - 1], p.blocks[i]] = [p.blocks[i], p.blocks[i - 1]];
    if (a === "down" && i < p.blocks.length - 1) [p.blocks[i + 1], p.blocks[i]] = [p.blocks[i], p.blocks[i + 1]];
    if (a === "dup") { const c2 = { ...clone(p.blocks[i]), id: uid() }; p.blocks.splice(i + 1, 0, c2); UI.selected = c2.id; }
    if (a === "del") { p.blocks.splice(i, 1); UI.selected = (p.blocks[i] || p.blocks[i - 1] || {}).id || null; }
    commit(); refresh();
  }
  async function uploadMedia(file, key) {
    const b = sel(), video = /^video\/(mp4|webm)$/.test(file.type); if (!b) return;
    if (!video && !/^image\//.test(file.type)) return toast("Choose an image, or an MP4 or WebM video.");
    if (video && file.size > 2_000_000) return toast("Videos can be up to 2 MB here. For a bigger one, add a link in the new workspace.");
    try { toast("Uploading…"); const d = video ? { blob: file, type: file.type } : await downscale(file, 1920); const a = await uploadAsset(d.blob, d.type); setVal(b, key, { url: a.url, type: video ? "video" : "image", name: file.name }); commit(); refresh(); toast(video ? "Video added" : "Image added"); }
    catch (e) { toast(e.message); }
  }
  async function uploadImages(files, target, key = "images", alpha = false) {
    files = [...files].filter((f) => /^image\//.test(f.type)).slice(0, 60); if (!files.length) return toast("Choose image files (JPG, PNG or WebP).");
    toast(`Uploading ${files.length} image${files.length > 1 ? "s" : ""}…`); const ids = [];
    for (const f of files) {
      try { const d = alpha ? await downscale(f, 1000, "image/png") : await downscale(f, 1600); const a = await uploadAsset(d.blob, d.type); const t = f.name.replace(/\.[^.]+$/, "").replace(/[_]+|-(?=\S)/g, " ").trim(); D.images[a.id] = { url: a.url, title: /^(img|dsc|image|screenshot|photo|whatsapp)\b|^[\d\s]+$/i.test(t) ? "" : t, w: d.w, h: d.h }; ids.push(a.id); }
      catch (e) { toast(e.message); }
    }
    if (target === "library") D.library = [...D.library, ...ids]; else { const b = page().blocks.find((x) => x.id === target); if (b) setVal(b, key, [...(getVal(b, key) || []), ...ids]); }
    syncImages(); commit(); refresh(); toast(`${ids.length} image${ids.length === 1 ? "" : "s"} added`);
  }

  // ---- spreadsheet import (Google Sheets link or .xlsx/.csv): each tab becomes a rail
  async function loadXLSX() { if (window.XLSX) return; await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "/builder/vendor/xlsx.mini.min.js"; s.onload = res; s.onerror = () => rej(new Error("Couldn't load the spreadsheet reader.")); document.head.appendChild(s); }); }
  const isUrl = (v) => /^https?:\/\/\S+$/i.test(v || "");
  const cellText = (c) => { if (!c) return ""; if (c.f) { const m = /image\(\s*"([^"]+)"/i.exec(c.f); if (m) return m[1]; } if (c.l && c.l.Target && isUrl(c.l.Target)) return c.l.Target; return c.v == null ? "" : String(c.v).trim(); };
  function parseWorkbook(wb) {
    const trays = [];
    for (const name of wb.SheetNames) {
      const sh = wb.Sheets[name]; if (!sh || !sh["!ref"]) continue;
      const rg = XLSX.utils.decode_range(sh["!ref"]), rows = [];
      for (let r = rg.s.r; r <= Math.min(rg.e.r, rg.s.r + 300); r++) { const row = []; for (let c = rg.s.c; c <= Math.min(rg.e.c, rg.s.c + 30); c++) row.push(cellText(sh[XLSX.utils.encode_cell({ r, c })])); rows.push(row); }
      const fd = rows.findIndex((r) => r.some(isUrl)); if (fd < 0) continue;
      const hdr = fd > 0 ? rows[fd - 1].map((v) => v.toLowerCase()) : [], data = rows.slice(fd), col = (re) => hdr.findIndex((v) => re.test(v));
      const urlCols = rows[fd].map((_, i) => i).filter((i) => data.some((r) => isUrl(r[i])));
      let cP = col(/2\s*[x×:]\s*3|poster|portrait|vertical/), cL = col(/16\s*[x×:]\s*9|landscape|wide|horizontal|banner|thumb/);
      if (cP < 0 && cL < 0) { cP = urlCols[0]; cL = urlCols[1] ?? -1; }
      let cT = col(/name|title|movie|show|series|program/); if (cT < 0) cT = rows[fd].findIndex((_, i) => !urlCols.includes(i));
      const cR = col(/rating|imdb|score|stars/);
      const items = data.map((r) => ({ title: (r[cT] || "").replace(/[.…\s]+$/, "").trim(), port: isUrl(r[cP]) ? r[cP] : "", land: cL >= 0 && isUrl(r[cL]) ? r[cL] : "", rating: cR >= 0 && /^\d+(\.\d+)?$/.test(r[cR]) ? r[cR] : "" })).filter((x) => x.port || x.land);
      if (items.length) trays.push({ name: name.trim(), items });
    }
    return trays;
  }
  function trayKind(name, items) {
    const k = name.toLowerCase(), port = items.some((x) => x.port);
    if (/top\s*10|top ten/.test(k)) return ["top10", {}];
    if (/continue/.test(k)) return ["cw", {}];
    if (/news|live/.test(k)) return ["live", { tagText: "Live" }];
    if (/collection|editor|feature/.test(k)) return ["feature", {}];
    if (/rent|buy|store/.test(k)) return ["portrait", { entitlement: "Rent" }];
    if (/series|show|season/.test(k)) return [port ? "portrait" : "landscape", { tagText: "New Season" }];
    return [port ? "portrait" : "landscape", {}];
  }
  const hashStr = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  function sheetDialog() {
    dialog(`<h2>Import artwork from a spreadsheet</h2><p class="muted">Each tab becomes a rail named after the tab. The sheet needs a title column and image link columns such as <b>Image 2x3</b> and <b>Image 16x9</b>.</p>
      <label class="fld"><span class="fl-l">Google Sheets link</span><input type="text" id="sheetUrl" placeholder="https://docs.google.com/spreadsheets/d/…"><small class="fl-h">Shared as “Anyone with the link can view”.</small></label>
      <div class="row wrap"><button class="btn primary" id="sheetGo">Import from link</button><span class="muted">or</span><label class="btn ghost">Choose .xlsx or .csv<input type="file" id="sheetFile" accept=".xlsx,.xls,.csv" hidden></label></div>
      <div class="fld inline"><span class="fl-l">Make a page with a rail for each tab</span><label class="sw"><input type="checkbox" id="sheetPage" checked><i></i></label></div>
      <div class="fld inline"><span class="fl-l">Use the images across the app</span><label class="sw"><input type="checkbox" id="sheetLib" checked><i></i></label></div>
      <p id="sheetMsg" class="small muted"></p><div class="row"><button class="btn ghost" data-dlg="close">Close</button></div>`);
  }
  async function importSheet(src) {
    const msg = (t, bad) => { const m = $("#sheetMsg"); if (m) { m.textContent = t; m.classList.toggle("err", !!bad); } };
    try {
      msg("Reading the sheet…"); await loadXLSX(); let wb, fileName = "";
      if (typeof src === "string") {
        const m = /\/spreadsheets\/d\/([\w-]{20,})/.exec(src); if (!m) throw new Error("Paste a Google Sheets link.");
        let buf = null; try { buf = await (await fetch(`https://docs.google.com/spreadsheets/d/${m[1]}/export?format=xlsx`)).arrayBuffer(); } catch { /* */ }
        const h = buf && new Uint8Array(buf.slice(0, 2)); if (!h || h[0] !== 0x50 || h[1] !== 0x4b) throw new Error("Couldn't open that sheet. Set it to “Anyone with the link can view”, or download it as .xlsx and choose the file.");
        wb = XLSX.read(buf, { type: "array", cellFormula: true });
      } else { fileName = src.name.replace(/\.[^.]+$/, ""); wb = /\.csv$/i.test(src.name) ? XLSX.read(await src.text(), { type: "string" }) : XLSX.read(await src.arrayBuffer(), { type: "array", cellFormula: true }); }
      const trays = parseWorkbook(wb); if (!trays.length) throw new Error("No image links found.");
      const all = [], blocks = [];
      for (const tr of trays) {
        const ids = tr.items.map((it) => { const id = "u" + hashStr(it.port + "|" + it.land); D.images[id] = { title: it.title, sub: it.rating ? "★ " + it.rating : "", port: it.port, land: it.land }; if (!all.includes(id)) all.push(id); return id; });
        const [k, extra] = trayKind(tr.name, tr.items); blocks.push(newBlock(k, { title: tr.name.charAt(0).toUpperCase() + tr.name.slice(1), images: ids, count: Math.min(14, Math.max(3, ids.length)), ...extra }));
      }
      if ($("#sheetLib").checked) D.library = [...new Set([...D.library, ...all])];
      if ($("#sheetPage").checked) {
        const hero = trays.flatMap((t) => t.items.slice(0, 1)).filter((it) => it.port && it.land).map((it) => "u" + hashStr(it.port + "|" + it.land)).slice(0, 7);
        const pg = { id: "p" + uid(), kind: "custom", name: uniqueName(fileName && fileName.length < 30 ? fileName : "Trays"), inNav: false, blocks: [newBlock("hero", { images: hero, slides: hero.length >= 7 ? 7 : hero.length >= 5 ? 5 : 3 }), ...blocks] };
        D.pages.push(pg); UI.pageId = pg.id; UI.selected = null;
      }
      syncImages(); commit(); refresh();
      msg(`Imported ${trays.length} tabs and ${trays.reduce((n, t) => n + t.items.length, 0)} titles. Cards whose image link doesn't load show sample artwork.`);
    } catch (e) { msg(e.message, true); }
  }

  // ---- share
  async function shareDialog(cid) {
    let sh = { enabled: false };
    try { sh = (await api("share", { id: cid })).share; } catch (e) { return toast(e.message); }
    const draw = () => {
      const url = sh.enabled && sh.token ? `${location.origin}/studio/v/${sh.token}` : "";
      dialog(`<h2>Share a view-only link</h2><p class="muted">Clients can open the link to browse their app's pages on every device. They can't edit, and it always shows the latest version.</p>
        <div class="fld inline"><span class="fl-l">View-only link</span><label class="sw"><input type="checkbox" id="shareOn" ${sh.enabled ? "checked" : ""}><i></i></label></div>
        ${url ? `<div class="share-url"><input type="text" readonly value="${esc(url)}" id="shareUrl"><button class="btn primary sm" id="shareCopy">Copy</button></div><div class="row"><button class="btn ghost sm" id="shareReset">Make a new link</button><span class="muted small">The old link stops working.</span></div>` : `<p class="muted small">The link is off. Turn it on to get one.</p>`}
        <div class="row"><button class="btn ghost" data-dlg="close">Done</button></div>`);
      $("#shareOn").onchange = async (e) => { try { sh = (await api("share", { method: "POST", id: cid, body: { enabled: e.target.checked } })).share; draw(); } catch (er) { toast(er.message); } };
      if (url) { $("#shareCopy").onclick = async () => { try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { $("#shareUrl").select(); } }; $("#shareReset").onclick = async () => { sh = (await api("share", { method: "POST", id: cid, body: { enabled: true, reset: true } })).share; draw(); toast("New link made"); }; }
    };
    draw();
  }

  // ================================================================== present and view-only
  function showPresent() {
    show("present");
    if (!D.pages.length) { if (!VIEW_ONLY) { toast("Add a page first"); location.hash = `#/c/${D.id}`; } else { $("#pPages").innerHTML = ""; $("#pScreen").removeAttribute("style"); $("#pScreen").innerHTML = `<div class="p-empty"><b>Nothing to show yet</b></div>`; } return; }
    const modes = modesAllowed(); if (!modes.includes(UI.pMode)) UI.pMode = D.brand.defaultMode && modes.includes(D.brand.defaultMode) ? D.brand.defaultMode : modes[0];
    if (!UI.pPage || !D.pages.some((p) => p.id === UI.pPage)) UI.pPage = (D.pages.find((p) => splashOf(p) && splashTarget(p)) || D.pages.find((p) => p.inNav) || D.pages[0]).id; // a connected splash opens the app
    splashOn = null; renderPresent();
  }
  /** The page a tap opens: the connection of that block, or of the whole page when no block is given. */
  function protoTarget(pageId, blockId) {
    const l = (D.links || []).find((x) => x.from === pageId && (x.block || "") === (blockId || ""));
    return l && D.pages.some((p) => p.id === l.to) ? l.to : null;
  }
  // splash screens: stay for their number of seconds, then open the connected page
  const splashOf = (p) => p.blocks.find((b) => b.kind === "splash" && !eff(b, UI.pDevice).hidden);
  const splashTarget = (p) => protoTarget(p.id, splashOf(p).id) || protoTarget(p.id);
  let splashTimer = 0, splashOn = null; // which splash is being timed, so a repaint doesn't start it again
  function runSplash(pg) {
    const b = splashOf(pg), key = b ? [pg.id, UI.pDevice, UI.pMode].join() : null;
    if (key && key === splashOn) return;
    clearTimeout(splashTimer); splashOn = key;
    const to = b && splashTarget(pg); if (!to) return;
    let started = false;
    const start = () => {
      if (started || splashOn !== key) return;
      started = true; clearTimeout(splashTimer);
      splashTimer = setTimeout(() => { if (splashOn !== key || UI.view !== "present" || UI.pPage !== pg.id) return; UI.pPage = to; renderPresent(); }, (Number(eff(b, UI.pDevice).seconds) || 3) * 1000);
    };
    const v = $("#pScreen .b-splash video");
    if (v && v.readyState < 2) { v.addEventListener("loadeddata", start, { once: true }); v.addEventListener("error", start, { once: true }); splashTimer = setTimeout(start, 4000); } // a slow video still gets its full time
    else start();
  }
  /** Taps in Preview: app navigation first, then the tapped block's connection, then the page's. */
  function presentTap(target) {
    if (!target.closest("#pScreen") || target.closest(".h-progress, .h-dots, .h-thumb")) return;
    const go = target.closest("[data-go]"), hist = UI.pHist || (UI.pHist = []);
    let to = null;
    if (go) {
      if (go.classList.contains("tb-back")) { while (hist.length && !to) { const id = hist.pop(); if (D.pages.some((p) => p.id === id)) to = id; } }
      if (to) { UI.pPage = to; renderPresent(); return; } // back along the prototype
      to = go.dataset.go;
    } else { const blk = target.closest(".blk[data-id]"); to = (blk && protoTarget(UI.pPage, blk.dataset.id)) || protoTarget(UI.pPage); }
    if (!to || to === UI.pPage) return;
    if (!splashOf(D.pages.find((p) => p.id === UI.pPage))) hist.push(UI.pPage); // Back never returns to a splash
    UI.pPage = to; renderPresent();
  }
  function renderPresent() {
    if (UI.view !== "present" || !D.pages.length) return;
    const b = D.brand, logo = UI.pMode === "dark" ? b.logoDark || b.logoLight : b.logoLight || b.logoDark;
    $("#pClient").innerHTML = logo ? `<img src="${esc(logo)}" alt="${esc(D.name)}">` : `<img src="/logo.png" alt="" class="p-qp"><b>${esc(D.name)}</b>`;
    $("#pPages").innerHTML = D.pages.map((p) => `<button class="${p.id === UI.pPage ? "on" : ""}" data-ppage="${p.id}">${esc(p.name)}</button>`).join("");
    $("#pDevice").innerHTML = Object.keys(DEV).map((k) => `<button class="${UI.pDevice === k ? "on" : ""}" data-pdev="${k}">${devIcon(k)}<span>${DEV[k].label}</span></button>`).join("");
    const modes = modesAllowed(); $$("#pMode button").forEach((x) => { x.classList.toggle("on", x.dataset.pmode === UI.pMode); x.hidden = modes.length < 2; });
    $("#pExit").hidden = VIEW_ONLY; $("#pFoot").hidden = !VIEW_ONLY;
    const pg = D.pages.find((p) => p.id === UI.pPage);
    const size = paint($("#pScreen"), { pg, device: UI.pDevice, orientation: UI.pDevice === "tablet" ? "landscape" : "portrait", mode: UI.pMode });
    fitTo($("#pStage"), $("#pFrame"), $("#pScreen"), size, "fit", 40);
    // prototype connections drawn in the workspace's Sitemap
    $("#pScreen").classList.toggle("has-link", !!protoTarget(pg.id));
    $$("#pScreen .blk[data-id]").forEach((el) => el.classList.toggle("has-link", !!protoTarget(pg.id, el.dataset.id)));
    const main = $("#pScreen .app-main"); if (main) main.addEventListener("scroll", onAppScroll, { passive: true });
    runSplash(pg);
  }

  // ================================================================== events
  document.addEventListener("click", (e) => { // jump the hero carousel by clicking its progress, dots or thumbnails
    const seg = e.target.closest(".hero-car .h-progress i, .hero-car .h-dots i, .hero-car .h-thumb"); if (!seg) return;
    const car = seg.closest(".hero-car"); setSlide(car, [...seg.parentNode.children].indexOf(seg));
  }, true);
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("button, [data-sel], [data-open], [data-go], .pg, label.sw, [data-img-act], [data-lib-add]") || e.target;
    if (t.dataset.dlg) { const cb = dlgCb; if (t.dataset.dlg !== "create") closeDialog(); if (cb) await cb(t.dataset.dlg); if (t.dataset.dlg === "create") closeDialog(); return; }
    if (t.id === "dlg") return closeDialog();
    if (t.hasAttribute && t.hasAttribute("data-go-clients")) { if (EMBEDDED) parentNav("clients"); else location.hash = "#/"; return; }
    // clients
    if (t.id === "newClientBtn" || t.id === "newClientCard" || e.target.closest("#newClientCard")) return newClientDialog();
    if (t.id === "logoutBtn") { await api("logout", { method: "POST" }).catch(() => {}); ME = null; D = null; return showLogin(); }
    if (t.dataset.cBrand) { UI.step = 0; location.hash = `#/c/${t.dataset.cBrand}/brand`; return; }
    if (t.dataset.cPresent) { location.hash = `#/c/${t.dataset.cPresent}/present`; return; }
    if (t.dataset.cMore) {
      const c = CLIENTS.find((x) => x.id === t.dataset.cMore);
      dialog(`<h2>${esc(c.name)}</h2><div class="menu-list"><button data-dlg="share">Share view-only link</button><button data-dlg="dup">Duplicate client</button><button data-dlg="del" class="danger">Delete client…</button></div><div class="row"><button class="btn ghost" data-dlg="close">Close</button></div>`, async (a) => {
        if (a === "share") shareDialog(c.id);
        if (a === "dup") { try { const r = await api("client", { id: c.id }); newClientDialog(r.doc); } catch (er) { toast(er.message); } }
        if (a === "del") dialog(`<h2>Delete ${esc(c.name)}?</h2><p class="muted">This removes the client's brand, pages and uploaded files for the whole team, and turns off its view-only link. It can't be undone.</p><div class="row"><button class="btn ghost" data-dlg="close">Cancel</button><button class="btn danger" data-dlg="yes">Delete client</button></div>`, async (b2) => { if (b2 === "yes") { try { await api("client", { method: "DELETE", id: c.id }); toast("Client deleted"); showClients(); } catch (er) { toast(er.message); } } });
      });
      return;
    }
    if (t.dataset.open && !e.target.closest("button")) { location.hash = `#/c/${t.dataset.open}`; return; }
    // setup
    if (t.dataset.step != null && UI.view === "setup") { UI.step = Number(t.dataset.step); renderSetup(); return; }
    if (t.id === "setupDone" || t.id === "setupDone2") { location.hash = `#/c/${D.id}`; return; }
    if (t.dataset.spdev) { UI.spDevice = t.dataset.spdev; renderSetupPreview(); return; }
    if (t.dataset.mode) { UI.mode = t.dataset.mode; renderSetupPreview(); return; }
    if (t.dataset.bopt) {
      const k = t.dataset.bopt, prev = D.brand[k];
      if (t.dataset.v === "Custom" && k === "radius" && RADIUS[prev]) D.brand.radii = Object.fromEntries(RADIUS_KEYS.map(([rk], i) => [rk, RADIUS[prev][i]]));
      if (t.dataset.v === "Custom" && k === "buttons" && BTN[prev]) D.brand.btn = { button: BTN[prev][0], chip: BTN[prev][1], height: (D.brand.btn || {}).height || 44 };
      if (t.dataset.v === "custom" && k === "treatment" && prev !== "custom") D.brand.finish = { angle: 135, blur: 16, glass: 50, ...(D.brand.finish || {}), base: prev === "static" || prev === "frost" ? prev : "gradient" };
      D.brand[k] = t.dataset.v; if (t.dataset.bopt === "modes") { UI.mode = modesAllowed()[0]; D.brand.defaultMode = UI.mode; } commit(); renderSetup(); return; }
    if (t.id === "colImport") return colourImportDialog();
    if (t.id === "ciFind") return findColours($("#ciText").value);
    if (t.id === "ciApply") return applyColours();
    if (t.id === "palAdd") { D.brand.palette.push({ name: `Colour ${D.brand.palette.length + 1}`, value: "#888888" }); commit(); renderSetup(); return; }
    if (t.dataset.palDel != null) { D.brand.palette.splice(Number(t.dataset.palDel), 1); commit(); renderSetup(); return; }
    if (t.dataset.finBase) { D.brand.finish = { ...(D.brand.finish || {}), base: t.dataset.finBase }; commit(); renderSetup(); return; }
    if (t.dataset.colClear) { D.brand.colors[t.dataset.colClear] = ""; commit(); renderSetup(); return; }
    if (t.dataset.logoClear) { D.brand[t.dataset.logoClear] = null; commit(); renderSetup(); return; }
    if (t.dataset.fsrc) { const k = t.dataset.fsrc, f = D.brand.fonts[k]; D.brand.fonts[k] = t.dataset.v === "google" ? { source: "google", family: f.source === "google" ? f.family : k === "heading" ? "Manrope" : "Inter" } : { ...f, source: "upload" }; commit(); loadFonts(D.brand); renderSetup(); return; }
    // present
    if (t.dataset.ppage) { UI.pHist = []; UI.pPage = t.dataset.ppage; splashOn = null; renderPresent(); return; }
    if (t.dataset.pdev) { UI.pDevice = t.dataset.pdev; renderPresent(); return; }
    if (t.dataset.pmode) { UI.pMode = t.dataset.pmode; renderPresent(); return; }
    if (t.id === "pExit") { location.hash = `#/c/${D.id}`; return; }
    if (UI.view === "present") { presentTap(e.target); return; }
    if (UI.view !== "build") return;
    // builder
    if (t.dataset.mediaClear) { const b = sel(); if (b) { setVal(b, t.dataset.mediaClear, null); commit(); refresh(); } return; }
    if (t.dataset.device) { UI.device = t.dataset.device; UI.zoom = "fit"; renderCanvas.key = ""; refresh(); return; }
    if (t.id === "oriBtn") { UI.orientation = UI.orientation === "portrait" ? "landscape" : "portrait"; refresh(); return; }
    if (t.closest && t.closest("#appearSeg") && t.dataset.v) { UI.mode = t.dataset.v; refresh(); return; }
    if (t.id === "brandBtn") { UI.step = 0; if (EMBEDDED) parentNav("brand", D.id); else location.hash = `#/c/${D.id}/brand`; return; }
    if (t.id === "presentBtn") { UI.pPage = page() ? page().id : null; UI.pDevice = UI.device; UI.pMode = UI.mode; location.hash = `#/c/${D.id}/present`; return; }
    if (t.id === "shareBtn") return shareDialog(D.id);
    if (t.id === "undoBtn") return undo();
    if (t.id === "redoBtn") return redo();
    if (t.id === "zoomBtn") { UI.zoom = "fit"; zoomAnim(); refit(); return; }
    if (t.id === "zoomIn" || t.id === "zoomOut") { const st = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2], cur = UI.scale || 1; UI.zoom = String(t.id === "zoomIn" ? st.find((x) => x > cur + 0.01) || 2 : [...st].reverse().find((x) => x < cur - 0.01) || 0.25); zoomAnim(); refit(); return; }
    if (t.dataset.ltab) { UI.lopen = UI.ltab === t.dataset.ltab && UI.lopen !== false ? false : true; UI.ltab = t.dataset.ltab; UI.q = ""; $("#lSearch").value = ""; renderLtabs(); applySearch(); return; }
    if (t.id === "newPage") { UI.menuOpen = !UI.menuOpen; renderPages(); return; }
    if (t.dataset.newpage) return addPage(t.dataset.newpage);
    if (UI.menuOpen && !e.target.closest("#newMenu")) { UI.menuOpen = false; renderPages(); }
    if (t.dataset.page) { UI.pageId = t.dataset.page; UI.selected = null; refresh(); return; }
    if (t.dataset.add) return addBlock(t.dataset.add);
    if (t.dataset.sel) { UI.selected = t.dataset.sel; refresh(); const el = $(`#screen .blk[data-id="${UI.selected}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(positionOverlay, 350); return; }
    if (t.dataset.act) return act(t.dataset.act);
    if (t.dataset.style) { const tgt = sel(); if (tgt) { tgt.styles = { ...(tgt.styles || {}), [UI.device]: t.dataset.style }; commit(); refresh(); } return; }
    if (t.dataset.pageChrome) { page().chrome = t.dataset.pageChrome === "auto" ? undefined : t.dataset.pageChrome; commit(); refresh(); return; }
    if (t.id === "pageUp" || t.id === "pageDown") { const i = D.pages.indexOf(page()), j = i + (t.id === "pageUp" ? -1 : 1); if (j >= 0 && j < D.pages.length) { [D.pages[i], D.pages[j]] = [D.pages[j], D.pages[i]]; commit(); refresh(); } return; }
    if (t.id === "dupPage") { const p = page(), c2 = { ...clone(p), id: "p" + uid(), name: uniqueName(p.name + " copy") }; c2.blocks.forEach((b) => (b.id = uid())); D.pages.splice(D.pages.indexOf(p) + 1, 0, c2); UI.pageId = c2.id; commit(); refresh(); return; }
    if (t.id === "clearPage") { page().blocks = []; UI.selected = null; commit(); refresh(); toast("Page cleared · Ctrl+Z to undo"); return; }
    if (t.id === "delPage") { const i = D.pages.indexOf(page()); D.pages.splice(i, 1); UI.pageId = (D.pages[i] || D.pages[i - 1] || {}).id || null; UI.selected = null; commit(); refresh(); toast("Page deleted · Ctrl+Z to undo"); return; }
    if (t.dataset.shuffle) { const b = sel(); if (b) { b.seed = (b.seed + 3 + Math.floor(Math.random() * 7)) % 24; commit(); refresh(); } return; }
    if (t.dataset.imgAct) {
      const b = sel(); if (!b) return; const key = t.dataset.imgKey || "images", ids = [...(getVal(b, key) || [])].filter((id) => R.IMG.byId[id]), i = Number(t.dataset.i), a = t.dataset.imgAct;
      if (a === "title") { const im = D.images[ids[i]]; const v = prompt("Title shown on the card", im.title || ""); if (v == null) return; im.title = v.trim(); syncImages(); commit(); refresh(); return; }
      if (a === "del") ids.splice(i, 1); if (a === "left" && i > 0) [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]]; if (a === "right" && i < ids.length - 1) [ids[i + 1], ids[i]] = [ids[i], ids[i + 1]]; if (a === "clear") ids.length = 0;
      setVal(b, key, ids); commit(); refresh(); return;
    }
    if (t.dataset.rtab) { UI.rtab = t.dataset.rtab; renderProps(); return; }
    if (t.dataset.resetK) { const b = sel(); if (b && b.over && b.over[UI.device]) { delete b.over[UI.device][t.dataset.resetK]; if (!Object.keys(b.over[UI.device]).length) delete b.over[UI.device]; commit(); refresh(); } return; }
    if (t.hasAttribute && t.hasAttribute("data-ovr-apply")) { const b = sel(); if (b && b.over && b.over[UI.device]) { const o = { ...b.over[UI.device] }; delete o.hidden; Object.assign(b, o); for (const d of Object.keys(b.over)) { for (const k of Object.keys(o)) delete b.over[d][k]; if (!Object.keys(b.over[d]).length) delete b.over[d]; } commit(); refresh(); toast(`${DEV[UI.device].label} values now used on every device`); } return; }
    if (t.hasAttribute && t.hasAttribute("data-ovr-clear")) { const b = sel(); if (b && b.over) { delete b.over[UI.device]; commit(); refresh(); toast(`${DEV[UI.device].label} reset to the shared values`); } return; }
    if (t.id === "noteAdd") { const b = sel(), text = $("#noteText").value.trim(); if (!b || !text) return; b.notes = [...(b.notes || []), { id: uid(), text: text.slice(0, 2000), type: $("#noteType").value, device: $("#noteDev").value, by: ME ? ME.name : "", at: new Date().toISOString(), done: false }]; commit(); refresh(); toast("Note added"); return; }
    if (t.dataset.noteDone) { const b = (t.dataset.noteOf && (/^chrome:/.test(t.dataset.noteOf) ? D.chrome[t.dataset.noteOf.slice(7)] : page().blocks.find((x) => x.id === t.dataset.noteOf))) || sel(), n = b && (b.notes || []).find((x) => x.id === t.dataset.noteDone); if (n) { n.done = !n.done; n.doneBy = ME ? ME.name : ""; commit(); refresh(); } return; }
    if (t.dataset.noteDel) { const b = (t.dataset.noteOf && (/^chrome:/.test(t.dataset.noteOf) ? D.chrome[t.dataset.noteOf.slice(7)] : page().blocks.find((x) => x.id === t.dataset.noteOf))) || sel(); if (b) { b.notes = (b.notes || []).filter((x) => x.id !== t.dataset.noteDel); commit(); refresh(); } return; }
    if (t.dataset.navMv) { const ids = navPages().filter((x) => x.inNav).map((x) => x.id), i = ids.indexOf(t.dataset.pid), j = i + Number(t.dataset.navMv); if (j >= 0 && j < ids.length) { [ids[i], ids[j]] = [ids[j], ids[i]]; D.chrome.nav.order = ids; commit(); refresh(); } return; }
    if (t.dataset.navRm) { const pg = D.pages.find((x) => x.id === t.dataset.navRm); if (pg) { pg.inNav = false; commit(); refresh(); toast(`${pg.name} removed from the menu`); } return; }
    if (t.dataset.defaultArt) { D.brand.defaultArt = t.dataset.defaultArt; syncImages(); commit(); refresh(); return; }
    if (t.dataset.libAdd) { const b = sel(); if (!b || !K.COMPONENTS[b.kind].content.some((c) => c.type === "images")) return toast("Select a component with images first."); setVal(b, "images", [...(getVal(b, "images") || []), t.dataset.libAdd]); commit(); refresh(); return; }
    if (t.dataset.libDel) { D.library = D.library.filter((x) => x !== t.dataset.libDel); syncImages(); commit(); refresh(); return; }
    if (t.id === "libClear") { D.library = []; syncImages(); commit(); refresh(); return; }
    if (t.id === "sheetOpen") return sheetDialog();
    if (t.id === "sheetGo") return importSheet($("#sheetUrl").value.trim());
    const chromeEl = e.target.closest("#screen [data-chrome]");
    if (chromeEl) { UI.selected = "chrome:" + chromeEl.dataset.chrome; UI.ltab = UI.ltab === "pages" ? "layers" : UI.ltab; refresh(); return; }
    const blk = e.target.closest("#screen .blk");
    if (blk) { UI.selected = blk.dataset.id; refresh(); return; }
    if (e.target.closest("#stage") && !e.target.closest("#selbox") && UI.selected) { UI.selected = null; refresh(); }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "lSearch") { UI.q = t.value; applySearch(); return; }
    if (t.dataset.dname != null) { D.name = t.value; scheduleSave(); renderSetupPreview(); return; }
    if (t.dataset.numGrp) { const g = t.dataset.numGrp, n = Number(t.value); if (Number.isNaN(n)) return; D.brand[g] = { ...(D.brand[g] || {}), [t.dataset.numK]: n }; scheduleSave(); renderSetupPreview(); return; }
    if (t.dataset.palVal != null) { const i = Number(t.dataset.palVal); D.brand.palette[i].value = t.value; const sm = t.parentNode.querySelector("small"); if (sm) sm.textContent = t.value; scheduleSave(); return; }
    if (t.dataset.palName != null) { D.brand.palette[Number(t.dataset.palName)].name = t.value; scheduleSave(); return; }
    if (t.dataset.col) { const v = t.value.trim(); if (!/^#[0-9a-f]{6}$/i.test(v)) return; D.brand.colors[t.dataset.col] = v; $$(`[data-col="${t.dataset.col}"]`).forEach((x) => { if (x !== t) x.value = v; }); scheduleSave(); renderSetupPreview(); return; }
    if (t.id === "clientSearch") return renderClients();
    const b = sel();
    if (t.dataset.k && b && t.type === "range") { t.nextElementSibling.textContent = t.value + (t.dataset.unit || ""); setVal(b, t.dataset.k, Number(t.value)); renderCanvas(); return; }
    if (t.dataset.k && b && (t.type === "text" || t.tagName === "TEXTAREA")) { setVal(b, t.dataset.k, t.value); renderCanvas(); renderLayers(); return; }
    if (t.dataset.pageK === "name") { page().name = t.value; renderPages(); renderCanvas(); return; }
    if (t.dataset.navName) { const pg = D.pages.find((x) => x.id === t.dataset.navName); if (pg) { pg.name = t.value; scheduleSave(); renderCanvas(); renderPages(); } return; }
  });
  document.addEventListener("change", (e) => {
    const t = e.target, b = sel();
    if (t.dataset.ciRole != null) { ciFound[Number(t.dataset.ciRole)].role = t.value; return; }
    if (t.id === "ciFile" && t.files[0]) { t.files[0].text().then((x) => { $("#ciText").value = x.slice(0, 200000); findColours(x); }); return; }
    if (t.hasAttribute("data-show-dev")) { const b = sel(); if (b) { b.over = b.over || {}; const o = { ...(b.over[UI.device] || {}) }; if (t.checked) delete o.hidden; else o.hidden = true; if (Object.keys(o).length) b.over[UI.device] = o; else delete b.over[UI.device]; commit(); refresh(); } return; } // visibility is always per device
    if (t.hasAttribute("data-scope-sel")) { UI.scope = t.value; renderProps(); return; }
    if (t.hasAttribute("data-page-chrome-sel")) { page().chrome = t.value === "auto" ? undefined : t.value; commit(); refresh(); return; }
    if (t.hasAttribute("data-default-art-sel")) { D.brand.defaultArt = t.value; syncImages(); commit(); refresh(); return; }
    if (t.dataset.navIcon) { const pg = D.pages.find((x) => x.id === t.dataset.navIcon); if (pg) { pg.navIcon = t.value; commit(); refresh(); } return; }
    if (t.dataset.navName) { commit(); refresh(); return; }
    if (t.dataset.navAdd != null && t.value) {
      const [kind, v] = t.value.split(":"); let pg;
      if (kind === "page") pg = D.pages.find((x) => x.id === v);
      else { const tp = v !== "blank" && K.TEMPLATES[v]; pg = tp ? { id: "p" + uid(), kind: v, name: uniqueName(tp.name), chrome: tp.chrome, blocks: tp.blocks.map(({ kind: k2, ...c2 }) => newBlock(k2, c2)) } : { id: "p" + uid(), kind: "custom", name: uniqueName("New page"), blocks: [] }; D.pages.push(pg); }
      pg.inNav = true; D.chrome.nav.order = [...navPages().filter((x) => x.inNav && x.id !== pg.id).map((x) => x.id), pg.id];
      commit(); refresh(); toast(`${pg.name} added to the menu`); return;
    }
    if (t.dataset.styleDev) { const tgt = sel(); if (tgt) { tgt.styles = { ...(tgt.styles || {}), [t.dataset.styleDev]: t.value }; UI.device = t.dataset.styleDev; commit(); refresh(); } return; }
    if (t.dataset.colPal) { if (t.value) { D.brand.colors[t.dataset.colPal] = t.value; commit(); renderSetup(); } return; }
    if (t.dataset.numGrp || t.dataset.palVal != null || t.dataset.palName != null) { commit(); return; }
    if (t.dataset.col || t.dataset.dname != null) { commit(); return; } // no re-render here, so the next click or field keeps focus
    if (t.dataset.logo) return onLogo(t);
    if (t.dataset.ffile) return onFontFile(t);
    if (t.dataset.gfont) { D.brand.fonts[t.dataset.gfont] = { source: "google", family: t.value }; commit(); loadFonts(D.brand); renderSetup(); return; }
    if (t.dataset.k && b && t.type === "checkbox") { setVal(b, t.dataset.k, t.checked); commit(); refresh(); return; }
    if (t.dataset.k && b && t.tagName === "SELECT") { const def = (K.COMPONENTS[b.kind].content || []).find((c) => c.key === t.dataset.k); setVal(b, t.dataset.k, def && def.options && typeof def.options[0] === "number" ? Number(t.value) : t.value); commit(); refresh(); return; }
    if (t.dataset.k && b) { commit(); refresh(); return; }
    if (t.dataset.pageK === "inNav") { page().inNav = t.checked; commit(); refresh(); return; }
    if (t.dataset.pageK === "name") { commit(); refresh(); return; }
    if (t.dataset.media && t.files.length) { uploadMedia(t.files[0], t.dataset.media); t.value = ""; return; }
    if (t.dataset.upload && t.files.length) { uploadImages(t.files, t.dataset.upload === "library" ? "library" : UI.selected, t.dataset.imgKey || "images", !!t.dataset.alpha); t.value = ""; return; }
    if (t.id === "sheetFile" && t.files[0]) { importSheet(t.files[0]); t.value = ""; }
  });
  document.addEventListener("click", (e) => { const s = e.target.closest(".seg button[data-k]"); if (!s || UI.view !== "build") return; const b = sel(); if (!b) return; const def = K.COMPONENTS[b.kind].content.find((c) => c.key === s.dataset.k); const v = def && typeof def.options[0] === "number" ? Number(s.dataset.v) : s.dataset.v; setVal(b, s.dataset.k, v); commit(); refresh(); }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.gtype) { const v = e.target.value.trim(); if (v) { D.brand.fonts[e.target.dataset.gtype] = { source: "google", family: v.replace(/\b\w/g, (c) => c.toUpperCase()) }; commit(); loadFonts(D.brand); renderSetup(); } return; }
    if (e.key === "Escape" && !$("#dlg").hidden) return closeDialog();
    if (UI.view !== "build" && UI.view !== "setup") return;
    const typing = /input|textarea|select/i.test(document.activeElement.tagName), mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (typing || UI.view !== "build" || !UI.selected) return;
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); act("del"); }
    if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); act("dup"); }
    if (e.key === "Escape") { UI.selected = null; refresh(); }
  });
  // drag: library → screen/layers, reorder layers, files → component
  let drag = null, dropAt = null;
  const dropLine = () => { let l = $("#dropLine"); if (!l) { l = document.createElement("div"); l.id = "dropLine"; l.className = "drop-line"; l.hidden = true; $("#stage").appendChild(l); } return l; };
  const clearDrop = () => { $$(".drop-before, .drop-after, .drop-files").forEach((x) => x.classList.remove("drop-before", "drop-after", "drop-files")); const l = $("#dropLine"); if (l) l.hidden = true; dropAt = null; };
  const endDrag = () => { drag = null; clearDrop(); document.body.classList.remove("dragging"); $$(".is-dragging").forEach((x) => x.classList.remove("is-dragging")); };
  document.addEventListener("dragstart", (e) => {
    const lib = e.target.closest("[data-add]"), ly = e.target.closest(".ly");
    drag = lib ? { add: lib.dataset.add } : ly ? { move: Number(ly.dataset.idx) } : null; if (!drag) return;
    e.dataTransfer.setData("text/plain", "x"); e.dataTransfer.effectAllowed = lib ? "copy" : "move";
    const src = lib || ly; src.classList.add("is-dragging");
    // a floating card follows the pointer: the component's sketch, or the layer row
    const g = document.createElement("div"); g.className = "drag-ghost"; g.innerHTML = lib ? `<span class="dg-th">${lib.querySelector(".lib-th .sk")?.outerHTML || ""}</span><b>${lib.querySelector(".lib-n b")?.textContent || ""}</b>` : `<b>${ly.querySelector(".ly-name")?.textContent || "Component"}</b>`;
    document.body.appendChild(g); e.dataTransfer.setDragImage(g, 24, 24); setTimeout(() => g.remove(), 0);
    setTimeout(() => document.body.classList.add("dragging"), 0);
  });
  document.addEventListener("dragover", (e) => {
    const files = [...(e.dataTransfer?.types || [])].includes("Files"), ly = e.target.closest(".ly:not(.app-wide)"), blk = e.target.closest("#screen .blk");
    clearDrop();
    if (files && (blk || e.target.closest("#imgLibSec"))) { e.preventDefault(); (blk || $("#imgLibSec")).classList.add("drop-files"); return; }
    if (!drag || !(ly || blk || e.target.closest("#stage") || e.target.closest("#layers"))) return;
    e.preventDefault(); e.dataTransfer.dropEffect = drag.add ? "copy" : "move";
    const p = page(), el = ly || blk;
    if (!p || !el) { if (p && e.target.closest("#stage")) { dropAt = p.blocks.length; const last = $$("#screen .blk").pop(); if (last) placeLine(last, true); } return; }
    const r = el.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2, i = ly ? Number(ly.dataset.idx) : p.blocks.findIndex((b) => b.id === el.dataset.id);
    dropAt = i + (after ? 1 : 0);
    if (ly) ly.classList.add(after ? "drop-after" : "drop-before"); else placeLine(el, after);
  });
  // the line on the canvas that shows where the component will land
  function placeLine(el, after) {
    const st = $("#stage").getBoundingClientRect(), r = el.getBoundingClientRect(), main = el.closest(".app-main")?.getBoundingClientRect() || r, l = dropLine();
    const y = Math.min(main.bottom - 2, Math.max(main.top, after ? r.bottom : r.top));
    Object.assign(l.style, { left: main.left - st.left + $("#stage").scrollLeft + "px", width: main.width + "px", top: y - st.top + $("#stage").scrollTop + "px" }); l.hidden = false;
  }
  document.addEventListener("drop", (e) => {
    const at0 = dropAt; clearDrop();
    const files = e.dataTransfer?.files, blk = e.target.closest("#screen .blk");
    if (files && files.length && UI.view === "build") {
      e.preventDefault();
      if (e.target.closest("#imgLibSec")) return uploadImages(files, "library");
      if (blk) { const b = page().blocks.find((x) => x.id === blk.dataset.id); if (!K.COMPONENTS[b.kind].content.some((c) => c.type === "images")) return toast("This component has no images."); UI.selected = b.id; return uploadImages(files, b.id); }
      return;
    }
    if (!drag) return; e.preventDefault();
    if (!page()) { if (drag.add) addBlock(drag.add); endDrag(); return; }
    const p = page(); let at = at0 != null ? at0 : p.blocks.length;
    if (drag.add) addBlock(drag.add, at); else if (drag.move != null) { const [m] = p.blocks.splice(drag.move, 1); if (drag.move < at) at -= 1; p.blocks.splice(at, 0, m); UI.selected = m.id; UI.flash = m.id; commit(); refresh(); }
    endDrag();
  });
  document.addEventListener("dragend", endDrag);
  // resizable side panes (widths remembered on this computer)
  (function panes() {
    const work = $("#vBuild .work"), get = (k, d) => { try { return Number(localStorage.getItem("qp-studio-" + k)) || d; } catch { return d; } };
    const apply = () => { work.style.setProperty("--left-w", get("left", 288) + "px"); work.style.setProperty("--right-w", get("right", 340) + "px"); };
    apply();
    let drag = null;
    document.addEventListener("pointerdown", (e) => { const r = e.target.closest(".resizer"); if (!r) return; e.preventDefault(); drag = { side: r.dataset.resize, x: e.clientX, w: get(r.dataset.resize, r.dataset.resize === "left" ? 288 : 340) }; document.body.classList.add("resizing"); });
    document.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, w = Math.round(Math.min(drag.side === "left" ? 460 : 560, Math.max(drag.side === "left" ? 240 : 300, drag.w + (drag.side === "left" ? dx : -dx)))); work.style.setProperty(drag.side === "left" ? "--left-w" : "--right-w", w + "px"); drag.now = w; });
    document.addEventListener("pointerup", () => { if (!drag) return; try { if (drag.now) localStorage.setItem("qp-studio-" + drag.side, drag.now); } catch { /* */ } drag = null; document.body.classList.remove("resizing"); rerenderScreens(); });
    document.addEventListener("dblclick", (e) => { const r = e.target.closest(".resizer"); if (!r) return; try { localStorage.removeItem("qp-studio-" + r.dataset.resize); } catch { /* */ } apply(); rerenderScreens(); });
  })();
  window.addEventListener("resize", () => rerenderScreens());
  $("#stage").addEventListener("scroll", positionOverlay);
  $("#stage").addEventListener("wheel", (e) => { if (!(e.ctrlKey || e.metaKey) || UI.view !== "build") return; e.preventDefault(); const z = Math.min(2, Math.max(0.25, (UI.scale || 1) * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); UI.zoom = String(Math.round(z * 100) / 100); refit(); }, { passive: false });
  // panels folding or being dragged wider change the stage size: keep the screen fitted as it moves
  new ResizeObserver(() => { if (UI.view === "build" && !document.body.classList.contains("resizing")) refit(); }).observe($("#stage"));


  // ---- dropdowns: the browser's own list is replaced by a dark menu that matches the rest of the studio
  (function dropdowns() {
    let menu = null, cur = null, hl = -1, items = [];
    const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    const close = () => { if (menu) menu.remove(); if (cur) cur.removeAttribute("aria-expanded"); menu = cur = null; hl = -1; items = []; };
    const mark = (i, scroll = true) => { items.forEach((x, k) => x.classList.toggle("hl", k === i)); hl = i; if (scroll && items[i]) items[i].scrollIntoView({ block: "nearest" }); };
    const pick = (i) => { const s = cur, o = items[i] && s.options[items[i].dataset.i]; if (!o || o.disabled) return; close(); s.selectedIndex = o.index; s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true })); s.focus(); };
    function open(s) {
      close(); cur = s; s.setAttribute("aria-expanded", "true");
      const m = document.createElement("div"); m.className = "cs-menu"; m.setAttribute("role", "listbox");
      const add = (o) => { const d = document.createElement("div"); d.className = "cs-opt" + (o.selected ? " on" : "") + (o.disabled ? " dis" : ""); d.dataset.i = o.index; d.setAttribute("role", "option"); d.innerHTML = `<span></span>${o.selected ? CHECK : ""}`; d.firstChild.textContent = o.textContent; items.push(d); return d; };
      for (const c of s.children) {
        if (c.tagName === "OPTGROUP") { const g = document.createElement("div"); g.className = "cs-grp"; g.textContent = c.label; m.append(g); for (const o of c.children) m.append(add(o)); }
        else if (c.tagName === "OPTION") m.append(add(c));
      }
      document.body.append(m); menu = m;
      const r = s.getBoundingClientRect();
      m.style.minWidth = Math.max(r.width, 200) + "px"; m.style.maxWidth = Math.min(380, innerWidth - 16) + "px"; m.style.width = "max-content"; m.style.maxHeight = "340px";
      const w = m.offsetWidth, h = Math.min(m.scrollHeight, 340);
      m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px";
      const below = innerHeight - r.bottom - 12, up = r.top - 12, flip = below < h && up > below;
      m.style.top = (flip ? Math.max(8, r.top - 6 - h) : r.bottom + 6) + "px"; m.classList.toggle("up", flip);
      mark(Math.max(0, items.findIndex((x) => x.classList.contains("on"))));
    }
    document.addEventListener("mousedown", (e) => {
      const s = e.target.closest && e.target.closest("select");
      if (s && !s.multiple && !s.disabled) { e.preventDefault(); s.focus(); cur === s ? close() : open(s); return; }
      if (menu && !e.target.closest(".cs-menu")) close();
    }, true);
    document.addEventListener("click", (e) => { const o = e.target.closest && e.target.closest(".cs-opt"); if (o && menu) pick(items.indexOf(o)); });
    document.addEventListener("mouseover", (e) => { const o = e.target.closest && e.target.closest(".cs-opt"); if (o && menu) mark(items.indexOf(o), false); });
    document.addEventListener("keydown", (e) => {
      if (menu) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); mark(Math.min(items.length - 1, Math.max(0, hl + (e.key === "ArrowDown" ? 1 : -1)))); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); pick(hl); }
        else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); const s = cur; close(); s.focus(); }
        else if (e.key === "Tab") close();
        return;
      }
      const s = e.target;
      if (s && s.tagName === "SELECT" && !s.multiple && !s.disabled && [" ", "Enter", "ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); open(s); }
    }, true);
    window.addEventListener("resize", close);
    document.addEventListener("scroll", (e) => { if (menu && !(e.target.nodeType === 1 && e.target.closest(".cs-menu"))) close(); }, true);
  })();

  // ================================================================== boot
  (async function boot() {
    const v = /^\/studio\/v\/([\w-]+)/.exec(location.pathname);
    const viewToken = (v && v[1]) || new URLSearchParams(location.search).get("viewToken");
    if (viewToken && /^[\w-]+$/.test(viewToken)) {
      VIEW_ONLY = true; await loadDemo();
      try { const r = await api("view", { query: { t: viewToken } }); D = r.doc; normalise(); syncImages(); loadFonts(D.brand); document.title = `${D.name} · App preview`; UI.pMode = D.brand.defaultMode || "dark"; UI.pDevice = innerWidth < 700 ? "mobile" : "mobile"; showPresent(); }
      catch (e) { document.body.innerHTML = `<div class="dead-link"><img src="/logo.png" alt=""><h1>This link isn't active</h1><p>Ask your Quickplay contact for a new one.</p></div>`; }
      return;
    }
    await loadDemo();
    try { $("#loginName").value = localStorage.getItem("qp-studio-name") || ""; } catch { /* */ }
    try {
      const r = await api("me"); ME = r.me;
      if (!r.setup.database || !r.setup.password) { show("login"); $("#loginErr").textContent = !r.setup.database ? "The Studio's database isn't connected yet." : "The team password isn't set up yet."; return; }
    } catch { ME = null; }
    route();
  })();
})();
