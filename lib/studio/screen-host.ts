/**
 * Screen host for the React Studio workspace.
 *
 * The React app (app/studio/(app)/c/[id]) shows each app screen inside a same-origin iframe that
 * loads /studio/screen.html. That page brings the plain-JavaScript renderer (render.js, catalog.js)
 * and its CSS, so the editor UI and the client's app never share styles. This file is compiled by
 * `npm run sync:public` to /studio/screen-host.js and exposes window.QPScreen for the parent page.
 *
 * Theme and screen painting are ported from site/studio/studio.js (themeVars, paint, renderBlock)
 * so a page looks the same here as in the classic editor.
 */
(() => {
  "use strict";
  const R = window.QPRender as any;
  const K = window.QPCatalog as any;
  const { icon, esc } = R;

  type Device = "mobile" | "tablet" | "web" | "tv";
  type Orientation = "portrait" | "landscape";
  type Size = [number, number];

  const DEV: Record<Device, { label: string; mode: string; size: Partial<Record<Orientation, Size>> }> = {
    mobile: { label: "Mobile", mode: "mobile", size: { portrait: [412, 917], landscape: [917, 412] } },
    tablet: { label: "Tablet", mode: "tablet", size: { portrait: [834, 1194], landscape: [1194, 834] } },
    web: { label: "Web", mode: "web-1440", size: { landscape: [1440, 900] } },
    tv: { label: "TV", mode: "tv", size: { landscape: [1920, 1080] } },
  };

  // ------------------------------------------------------------------ colour helpers
  const hexRgb = (h?: string): number[] | null => {
    const m = /^#?([0-9a-f]{6})$/i.exec(h || "");
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = (r: number, g: number, b: number) =>
    "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
  const mix = (h: string, t: string, a: number) => {
    const A = hexRgb(h) || [0, 0, 0], B = hexRgb(t) || [0, 0, 0];
    return toHex(A[0] + (B[0] - A[0]) * a, A[1] + (B[1] - A[1]) * a, A[2] + (B[2] - A[2]) * a);
  };
  const rgba = (h: string, a: number) => {
    const c = hexRgb(h) || [0, 0, 0];
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  };
  const lum = (h: string) => {
    const c = (hexRgb(h) || [0, 0, 0]).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const onColour = (c: string) => (lum(c) > 0.45 ? "#0a0a0a" : "#ffffff");
  const RADIUS: Record<string, number[]> = { Sharp: [2, 4, 2, 4, 3], Soft: [8, 12, 6, 8, 4], Rounded: [14, 20, 10, 12, 6], Round: [20, 28, 14, 16, 10] };
  const BTN: Record<string, number[]> = { Square: [4, 4], Rounded: [10, 8], Pill: [999, 999] };
  const famVar = (f: any, fallback: string) =>
    !f ? null : f.source === "upload" && f.asset ? `"QPC-${f.asset}", ${fallback}` : f.family ? `"${f.family}", ${fallback}` : null;
  const statusVars = (v: Record<string, string>, name: string, c: string, dark: boolean) => {
    if (!hexRgb(c)) return;
    v[`--qp-color-status-${name}-default`] = c;
    v[`--qp-color-status-${name}-text`] = dark ? mix(c, "#ffffff", 0.3) : mix(c, "#000000", 0.2);
    v[`--qp-color-status-${name}-subtle`] = rgba(c, 0.16);
  };

  // ------------------------------------------------------------------ the client's brand as design-token overrides
  function themeVars(brand: any, mode: string) {
    const v: Record<string, string> = {}, c = brand.colors || {}, dark = mode === "dark";
    const fin = brand.treatment === "custom" ? { angle: 135, blur: 16, glass: 50, ...(brand.finish || {}) } : null;
    const glass = fin ? fin.glass / 100 : 0.5;
    const gS = hexRgb(c.gradientStart) ? c.gradientStart : null, gE = hexRgb(c.gradientEnd) ? c.gradientEnd : null;
    if (hexRgb(c.primary)) {
      const p = c.primary, on = onColour(p);
      Object.assign(v, {
        "--qp-color-brand-primary-default": p, "--qp-color-brand-primary-hover": mix(p, dark ? "#ffffff" : "#000000", 0.12),
        "--qp-color-brand-primary-pressed": mix(p, "#000000", 0.18), "--qp-color-brand-primary-subtle": rgba(p, 0.18),
        "--qp-color-text-brand": dark ? mix(p, "#ffffff", 0.35) : mix(p, "#000000", 0.3), "--qp-color-icon-brand": dark ? mix(p, "#ffffff", 0.35) : mix(p, "#000000", 0.3),
        "--qp-color-text-link": dark ? mix(p, "#ffffff", 0.45) : mix(p, "#000000", 0.25),
        "--qp-color-border-brand": dark ? p : mix(p, "#000000", 0.35), "--qp-color-text-on-brand": on, "--qp-color-icon-on-brand": on,
        "--qp-color-focus-ring": p, "--qp-color-ott-progress-fill": p,
        "--qp-paint-action-primary-solid": p, "--qp-paint-action-primary-on-solid": on,
        "--qp-paint-action-primary-gradient-start": gS || mix(p, "#ffffff", 0.12),
        "--qp-paint-action-primary-gradient-end": gE || (hexRgb(c.secondary) ? c.secondary : mix(p, "#000000", 0.25)),
        "--qp-paint-action-primary-on-gradient": onColour(gS || p),
        "--qp-paint-action-primary-frost-start": rgba(p, glass), "--qp-paint-action-primary-frost-end": rgba(p, glass * 0.56),
        "--qp-paint-action-primary-on-frost": "#ffffff", "--qp-paint-action-primary-frost-stroke-start": rgba(p, Math.min(1, glass + 0.2)),
        "--qp-color-gradient-brand-start": gS || p, "--qp-color-gradient-brand-mid": mix(gS || p, gE || c.secondary || p, 0.5),
        "--qp-color-gradient-brand-end": gE || (hexRgb(c.secondary) ? c.secondary : mix(p, "#ffffff", 0.3)),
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
    statusVars(v, "error", c.error, dark);
    statusVars(v, "success", c.success, dark);
    statusVars(v, "warning", c.warning, dark);
    const hf = famVar(brand.fonts && brand.fonts.heading, "Manrope, Inter, sans-serif"), bf = famVar(brand.fonts && brand.fonts.body, "Inter, sans-serif");
    for (const sz of ["lg", "md", "sm"]) {
      if (hf) for (const r of ["display", "headline", "title"]) v[`--qp-type-${r}-${sz}-family`] = hf;
      if (bf) for (const r of ["body", "label", "caption"]) v[`--qp-type-${r}-${sz}-family`] = bf;
    }
    const R0 = RADIUS[brand.radius] || RADIUS.Soft;
    const base = { card: R0[0], hero: R0[1], thumb: R0[2], input: R0[3], badge: R0[4] };
    const cr = brand.radius === "Custom" ? { ...base, ...(brand.radii || {}) } : base;
    const B0 = BTN[brand.buttons] || BTN.Rounded;
    const cb = brand.buttons === "Custom" ? { button: B0[0], chip: B0[1], height: 0, ...(brand.btn || {}) } : { button: B0[0], chip: B0[1], height: 0 };
    Object.assign(v, {
      "--qp-shape-radius-card": cr.card + "px", "--qp-shape-radius-card-hero": cr.hero + "px", "--qp-shape-radius-thumbnail": cr.thumb + "px",
      "--qp-shape-radius-input": cr.input + "px", "--qp-shape-radius-badge": cr.badge + "px", "--qp-shape-radius-button": cb.button + "px", "--qp-shape-radius-chip": cb.chip + "px",
    });
    if (cb.height) Object.assign(v, { "--qp-size-control-md": cb.height + "px", "--qp-size-control-lg": cb.height + 8 + "px", "--qp-size-control-sm": Math.max(28, cb.height - 8) + "px" });
    if (fin) Object.assign(v, { "--qs-angle": fin.angle + "deg", "--qs-blur": fin.blur + "px" });
    return Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
  }
  const finishBase = (b: any) => (b.treatment === "custom" ? (b.finish && b.finish.base) || "gradient" : b.treatment || "static");

  // ------------------------------------------------------------------ fonts
  const loadedGoogle = new Set<string>();
  const fontStyle = document.createElement("style");
  document.head.appendChild(fontStyle);
  function loadFonts(brand: any) {
    const f = brand.fonts || {}, css: string[] = [];
    for (const k of ["heading", "body"]) {
      const x = f[k];
      if (!x) continue;
      if (x.source === "upload" && x.asset) css.push(`@font-face{font-family:"QPC-${x.asset}";src:url("/api/studio?op=asset&id=${x.asset}");font-display:swap;font-weight:100 900}`);
      if (x.source === "google" && x.family && !loadedGoogle.has(x.family)) {
        loadedGoogle.add(x.family);
        const l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(x.family).replace(/%20/g, "+")}:wght@400;500;600;700;800&display=swap`;
        l.onload = () => setTimeout(repaint, 50);
        document.head.appendChild(l);
      }
    }
    fontStyle.textContent = css.join("\n");
  }

  // ------------------------------------------------------------------ demo catalogue and the client's images
  const DEMO: Record<string, any> = {};
  const demoReady = (async () => {
    try {
      const c = await (await fetch("/studio/defaults/catalog.json")).json();
      for (const t of c.titles) DEMO["demo:" + t.id] = { url: t.port, port: t.port, land: t.land, title: t.title, sub: [t.genres && t.genres[0], t.rating].filter(Boolean).join(" · "), description: t.description, genres: t.genres, rating: t.rating, w: 2, h: 3 };
      R.IMG.defaults = Object.keys(DEMO);
      R.IMG.genres = {};
      for (const g of c.genres || []) for (const n of [g.name, ...(g.aliases || [])]) R.IMG.genres[String(n).toLowerCase()] ??= g.img;
    } catch {
      R.IMG.defaults = [];
    }
  })();
  const probed = new Set<string>();
  let badT = 0;
  function probe(u?: string) {
    if (!u || probed.has(u)) return;
    probed.add(u);
    const im = new Image();
    im.referrerPolicy = "no-referrer";
    im.onerror = () => { R.IMG.bad.add(u); clearTimeout(badT); badT = window.setTimeout(repaint, 400); };
    im.src = u;
  }
  function syncImages(D: any) {
    R.IMG.byId = { ...DEMO };
    R.IMG.useDefaults = D.brand.defaultArt !== "sample";
    for (const [k, im] of Object.entries<any>(D.images || {})) {
      R.IMG.byId[k] = { ...im, url: im.url || im.port || im.land };
      if (!im.url) { probe(im.port); probe(im.land); }
    }
    R.IMG.library = D.library || [];
  }

  // ------------------------------------------------------------------ one screen
  const clone = (o: any) => JSON.parse(JSON.stringify(o));
  function withChrome(D: any) {
    const chrome = D.chrome || {};
    return {
      topbar: { ...clone(K.COMPONENTS.topbar.defaults), styles: {}, ...(chrome.topbar || {}), kind: "topbar", id: "chrome:topbar" },
      nav: { ...clone(K.COMPONENTS.nav.defaults), styles: (D.nav && D.nav.styles) || {}, ...(chrome.nav || {}), kind: "nav", id: "chrome:nav" },
    };
  }
  function styleFor(kind: string, styles: any, device: Device) {
    const list = (K.STYLES[kind] || {})[device] || [{ id: "s1", name: "Style 1", preset: {} }];
    const id = (styles || {})[device] || list[0].id;
    return list.find((s: any) => s.id === id) || list[0];
  }
  const eff = (b: any, dev: Device) => ({ ...((K.COMPONENTS[b.kind] || {}).defaults || {}), ...b, ...((b.over && b.over[dev]) || {}) });
  function renderBlock(b: any, ctx: any) {
    const def = K.COMPONENTS[b.kind];
    if (!def) return "";
    const m = { ...eff(b, ctx.device), ...styleFor(b.kind, b.styles, ctx.device).preset, ...(def.fixed || {}) };
    if (def.base === "rail") { m.tags = !!m.tagText && m.tagText !== "None"; m.tagText = m.tagText === "None" ? "New Release" : m.tagText; }
    return R.RENDER[def.base](m, ctx);
  }
  function navPages(D: any) {
    const o = (D.chrome && D.chrome.nav && D.chrome.nav.order) || [];
    const at = (p: any) => { const i = o.indexOf(p.id); return i < 0 ? 1000 + D.pages.indexOf(p) : i; };
    return [...D.pages].sort((a, b) => at(a) - at(b));
  }
  const orientationOf = (dev: Device, o: Orientation): Orientation =>
    dev === "tablet" || dev === "mobile" ? o : DEV[dev].size.portrait ? "portrait" : "landscape";
  const sizeOf = (dev: Device, o: Orientation): Size => {
    const ori = orientationOf(dev, o);
    return (DEV[dev].size[ori] || DEV[dev].size.portrait || DEV[dev].size.landscape) as Size;
  };

  type PaintOptions = {
    doc: any;
    pageId?: string;
    page?: any; // a page object that isn't saved yet (style previews)
    device: Device;
    orientation?: Orientation;
    mode?: "dark" | "light";
    selected?: string | null;
    selectable?: boolean;
    showNotes?: boolean;
    scrollTo?: string | null; // block id to bring into view (previews)
  };
  type HostEvent =
    | { type: "select"; id: string | null }
    | { type: "add"; kind: string }
    | { type: "go"; pageId: string }
    | { type: "scroll" }
    | { type: "painted"; size: Size };

  const screen = document.getElementById("screen") as HTMLElement;
  let last: PaintOptions | null = null;
  let listener: ((e: HostEvent) => void) | null = null;
  const emit = (e: HostEvent) => { try { listener && listener(e); } catch { /* the parent went away */ } };

  function paint(opts: PaintOptions) {
    last = opts;
    const D = { ...opts.doc, pages: opts.doc.pages || [] };
    D.brand = D.brand || { colors: {} };
    D.chrome = withChrome(D);
    const device = opts.device, mode = opts.mode || "dark", selectable = !!opts.selectable;
    const ori = orientationOf(device, opts.orientation || "portrait");
    const [W, H] = sizeOf(device, ori);
    const pg = opts.page || D.pages.find((p: any) => p.id === opts.pageId) || D.pages[0];
    loadFonts(D.brand);
    syncImages(D);
    const tb = D.chrome.topbar, nv = D.chrome.nav;
    const brand = { name: D.name, logo: mode === "dark" ? D.brand.logoDark || D.brand.logoLight : D.brand.logoLight || D.brand.logoDark, mark: "letter" };
    screen.setAttribute("data-qp-theme", "quickplay-base-" + mode);
    screen.setAttribute("data-qp-device", DEV[device].mode);
    for (const a of ["actions", "surfaces", "badges"]) screen.setAttribute("data-qp-" + a, finishBase(D.brand));
    screen.setAttribute("style", `width:${W}px;height:${H}px;--qs-logo-scale:${(Number(eff(tb, device).logoScale) || 100) / 100};${themeVars(D.brand, mode)}`);
    screen.className = `screen dev-${device} ori-${ori}`;
    document.body.classList.toggle("v-build", selectable);
    document.body.classList.toggle("notes-on", !!opts.showNotes);
    if (!pg) {
      screen.innerHTML = `<div class="app is-bare"><main class="app-main"></main></div>`;
      emit({ type: "painted", size: [W, H] });
      return [W, H];
    }
    const prev = screen.querySelector(".app-main") as HTMLElement | null;
    const keepScroll = prev && screen.dataset.key === pg.id + device + ori ? prev.scrollTop : 0;
    const ctx = {
      device, orientation: ori, brand, page: pg,
      top: { ...eff(tb, device), style: styleFor("topbar", tb.styles, device).preset.top },
      nav: { ...eff(nv, device), style: styleFor("nav", nv.styles, device).preset.nav },
    };
    const offDev = (b: any) => K.COMPONENTS[b.kind]?.mobileOnly && device !== "mobile";
    const firstRail = pg.blocks.findIndex((x: any) => K.COMPONENTS[x.kind]?.base === "rail");
    const blocks = pg.blocks.map((b: any, i: number) => {
      const def = K.COMPONENTS[b.kind];
      if (!def) return "";
      const open = (b.notes || []).filter((n: any) => !n.done).length;
      if (eff(b, device).hidden || offDev(b)) {
        return selectable
          ? `<div class="blk is-hidden" data-id="${b.id}"><div class="hid-ph">${icon(def.icon)}<span>${esc(def.label)} ${offDev(b) ? "is for phones only" : "is hidden on " + DEV[device].label}</span></div></div>`
          : "";
      }
      const notes = selectable && opts.showNotes && open ? ` has-notes" data-notes="${open}` : "";
      return `<div class="blk${notes}" data-id="${b.id}">${renderBlock(b, { ...ctx, firstRail: def.base === "rail" && firstRail === i })}</div>`;
    }).join("");
    const empty = selectable
      ? `<div class="empty-page"><b>Start building ${esc(pg.name)}</b><span>Add your first component, or pick one from Components.</span><div class="ep-add">${["hero", "cw", "portrait", "heading", "form", "list", "buttons", "onboarding"].filter((k) => K.COMPONENTS[k]).map((k) => `<button data-add="${k}">${icon(K.COMPONENTS[k].icon)}${esc(K.COMPONENTS[k].label)}</button>`).join("")}</div></div>`
      : "";
    const nav = navPages(D);
    const pages = D.pages.includes(pg) ? nav : [pg, ...nav].filter((x, i, a) => a.indexOf(x) === i);
    screen.innerHTML = R.chrome(ctx, pages, pg.id, blocks || empty);
    screen.dataset.key = pg.id + device + ori;
    const main = screen.querySelector(".app-main") as HTMLElement | null;
    if (main) {
      main.addEventListener("scroll", onScroll, { passive: true });
      if (opts.scrollTo) {
        const el = screen.querySelector(`.blk[data-id="${CSS.escape(opts.scrollTo)}"]`) as HTMLElement | null;
        if (el) main.scrollTop = Math.max(0, offsetIn(el, main) - 72);
      } else main.scrollTop = keepScroll;
      main.parentElement?.classList.toggle("is-scrolled", main.scrollTop > 40);
    }
    restoreSlides();
    if (!selectable) screen.querySelectorAll("video").forEach((v) => { v.autoplay = false; v.pause(); }); // previews stay still
    emit({ type: "painted", size: [W, H] });
    return [W, H];
  }
  const offsetIn = (el: HTMLElement, root: HTMLElement) => {
    let y = 0;
    let n: HTMLElement | null = el;
    while (n && n !== root) { y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
    return y;
  };
  function repaint() { if (last) paint(last); }
  function onScroll(this: HTMLElement) {
    this.parentElement?.classList.toggle("is-scrolled", this.scrollTop > 40);
    emit({ type: "scroll" });
  }

  /** Where a block (or the top bar / navigation) sits, in screen pixels. */
  function rectOf(id: string) {
    const el = (id.startsWith("chrome:")
      ? screen.querySelector(`[data-chrome="${CSS.escape(id.slice(7))}"]`)
      : screen.querySelector(`.blk[data-id="${CSS.escape(id)}"]`)) as HTMLElement | null;
    if (!el) return null;
    const r = el.getBoundingClientRect(), s = screen.getBoundingClientRect();
    const main = screen.querySelector(".app-main") as HTMLElement | null;
    const m = main ? main.getBoundingClientRect() : s;
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, clipTop: m.top - s.top, clipBottom: m.bottom - s.top };
  }
  function scrollToBlock(id: string, smooth = true) {
    const main = screen.querySelector(".app-main") as HTMLElement | null;
    const el = screen.querySelector(`.blk[data-id="${CSS.escape(id)}"]`) as HTMLElement | null;
    if (!main || !el) return;
    const top = offsetIn(el, main), bottom = top + el.offsetHeight;
    if (top < main.scrollTop + 60 || bottom > main.scrollTop + main.clientHeight - 60) {
      main.scrollTo({ top: Math.max(0, top - 72), behavior: smooth ? "smooth" : "auto" });
    }
  }

  // ------------------------------------------------------------------ hero carousels keep playing
  const slideAt: Record<string, number> = {};
  function setSlide(car: HTMLElement, i: number) {
    car.dataset.i = String(i);
    [...car.children].forEach((s, k) => s.classList.toggle("on", k === i));
    slideAt[car.dataset.bid || ""] = i;
  }
  function restoreSlides() {
    screen.querySelectorAll<HTMLElement>(".hero-car").forEach((c) => { const i = slideAt[c.dataset.bid || ""]; if (i) setSlide(c, i % Number(c.dataset.n)); });
  }
  window.setInterval(() => {
    if (document.hidden || !last || !last.selectable) return; // previews stay still
    screen.querySelectorAll<HTMLElement>(".hero-car").forEach((c) => { if (!c.matches(":hover")) setSlide(c, (Number(c.dataset.i || 0) + 1) % Number(c.dataset.n)); });
  }, 5000);

  // ------------------------------------------------------------------ clicks on the screen go to the parent
  document.addEventListener("click", (e) => {
    if (!last || !last.selectable) return;
    const t = e.target as HTMLElement;
    const add = t.closest("[data-add]") as HTMLElement | null;
    e.preventDefault();
    if (add) return emit({ type: "add", kind: add.dataset.add || "" });
    const ch = t.closest("[data-chrome]") as HTMLElement | null;
    if (ch) return emit({ type: "select", id: "chrome:" + ch.dataset.chrome });
    const blk = t.closest(".blk[data-id]") as HTMLElement | null;
    emit({ type: "select", id: blk ? blk.dataset.id || null : null });
  }, true);

  const api = {
    ready: demoReady,
    R,
    K,
    DEV,
    sizeOf,
    paint,
    repaint,
    rectOf,
    scrollToBlock,
    listen(fn: ((e: HostEvent) => void) | null) { listener = fn; },
  };
  (window as any).QPScreen = api;
})();
