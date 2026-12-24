/* QP OTT App Builder — live renderers. Every component is plain HTML styled with the
   QP design-system tokens (css/qp-tokens.css), so device, theme and treatment modes apply. */
(() => {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ------------------------------------------------------------------ icons (24px, 1.75 stroke)
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pause: '<path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor" stroke="none"/>',
    rew: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 3.5v4h4"/>',
    fwd: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 3.5v4h-4"/>',
    next: '<path d="M6 5l9 7-9 7z" fill="currentColor" stroke="none"/><path d="M18 5v14"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    volume: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    pip: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="11" width="7" height="6" rx="1" fill="currentColor"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M19 11a7 7 0 0 1-14 0M12 18v3"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/>',
    cast: '<path d="M3 17a4 4 0 0 1 4 4M3 13a8 8 0 0 1 8 8M3 9V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
    live: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="m8 3 4 4 4-4"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
    kids: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    list: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    crown: '<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="currentColor"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    chevronDown: '<path d="m5 9 7 7 7-7"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l4 6M21 9l-4 6"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/>',
    thumb: '<path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.6M8.2 13.2l7.6 4.6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1.5 1 2 2 2 3 1-2 1-5 1-7z" fill="currentColor"/>',
    shorts: '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z" fill="currentColor"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    sub: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 13h4M13 13h4M7 16h10"/>',
    hd: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M7 12h3M10 9v6M14 9v6h1.5a3 3 0 0 0 0-6z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    child: '<circle cx="12" cy="6" r="3"/><path d="M8 21v-6l-2-4 6 1 6-1-2 4v6"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.8 3 2.6 3.5 5.2"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 13.5-1.5 7.5 5-3 5 3-1.5-7.5"/>',
    dots: '<circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>',
  };
  const icon = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;

  // ------------------------------------------------------------------ original sample catalogue
  const TITLES = [
    ["Monsoon Kings", "Drama · 2026"], ["The Last Signal", "Thriller · S2"], ["Neon Bazaar", "Crime · 2025"], ["Paper Tigers", "Comedy · S1"],
    ["Salt & Saffron", "Food · S3"], ["Orbit Nine", "Sci-fi · 2026"], ["The Glass House", "Mystery · S1"], ["Kaali Raat", "Horror · 2025"],
    ["Coastline", "Romance · 2026"], ["Wildcard", "Sports · Docu"], ["Echoes of Delhi", "History · S2"], ["Second Innings", "Cricket · 2026"],
    ["Little Comets", "Kids · S4"], ["Fast Lane", "Action · 2025"], ["Hidden Valley", "Adventure · S1"], ["Moonlit Mumbai", "Romance · S2"],
    ["Code Red", "Thriller · 2026"], ["Golden Hour", "Drama · S1"], ["Street Legends", "Music · Docu"], ["The Heist Club", "Crime · S3"],
    ["Brave Hearts", "War · 2024"], ["Mango Summer", "Family · 2026"], ["Night Shift", "Medical · S2"], ["Final Over", "Sports · Live"],
  ];
  const PAL = [
    ["#ff5e3a", "#7a1fa2", "#ffd166"], ["#00b4d8", "#1a237e", "#90e0ef"], ["#f72585", "#3a0ca3", "#4cc9f0"], ["#2ec4b6", "#0b3954", "#ff9f1c"],
    ["#ffb703", "#9d0208", "#ffd60a"], ["#8338ec", "#0b0f2e", "#3a86ff"], ["#06d6a0", "#073b4c", "#ffd166"], ["#ef476f", "#14051f", "#ff7b00"],
    ["#f8961e", "#577590", "#f9c74f"], ["#43aa8b", "#1d3557", "#a8dadc"], ["#e63946", "#1d1e2c", "#f1faee"], ["#4361ee", "#7209b7", "#4cc9f0"],
  ];
  const artCache = {};
  function artSvg(i, ratio) {
    const key = i + ratio; if (artCache[key]) return artCache[key];
    const [a, b, c] = PAL[i % PAL.length];
    const [w, h] = ratio === "16:9" ? [320, 180] : ratio === "1:1" ? [240, 240] : ratio === "9:16" ? [180, 320] : ratio === "3:4" ? [240, 320] : [200, 300];
    const v = i % 5, m = Math.min(w, h);
    let shapes = "";
    if (v === 0) shapes = `<circle cx="${w * .68}" cy="${h * .36}" r="${m * .3}" fill="${c}" opacity=".95"/><path d="M0 ${h * .7} Q${w * .3} ${h * .55} ${w * .55} ${h * .68} T${w} ${h * .62} V${h} H0z" fill="${b}" opacity=".9"/>`;
    else if (v === 1) shapes = `<g opacity=".55">${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${-w + k * w * .32}" y="0" width="${w * .12}" height="${h * 2}" fill="${c}" transform="rotate(28 ${w / 2} ${h / 2})"/>`).join("")}</g><circle cx="${w * .3}" cy="${h * .4}" r="${m * .22}" fill="${b}"/>`;
    else if (v === 2) shapes = [0, 1, 2, 3].map((k) => `<circle cx="${w * .5}" cy="${h * .42}" r="${m * (.12 + k * .11)}" fill="none" stroke="${c}" stroke-width="${m * .025}" opacity="${.9 - k * .18}"/>`).join("") + `<circle cx="${w * .5}" cy="${h * .42}" r="${m * .09}" fill="${c}"/>`;
    else if (v === 3) shapes = `<path d="M${w * .1} ${h} L${w * .45} ${h * .3} L${w * .8} ${h} Z" fill="${b}" opacity=".85"/><path d="M${w * .4} ${h} L${w * .72} ${h * .42} L${w * 1.05} ${h} Z" fill="${c}" opacity=".8"/><circle cx="${w * .78}" cy="${h * .2}" r="${m * .07}" fill="#fff" opacity=".9"/>`;
    else shapes = `<ellipse cx="${w * .3}" cy="${h * .35}" rx="${m * .45}" ry="${m * .32}" fill="${c}" opacity=".7"/><ellipse cx="${w * .75}" cy="${h * .65}" rx="${m * .4}" ry="${m * .3}" fill="${b}" opacity=".8"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><filter id="n"><feTurbulence baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .06 0"/></filter></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${shapes}<rect width="${w}" height="${h}" filter="url(#n)"/></svg>`;
    return (artCache[key] = `url('data:image/svg+xml,${encodeURIComponent(svg)}')`);
  }
  // ---- uploaded images: a component's own images first (image n -> card n), then the shared library
  const IMG = { byId: {}, library: [], bad: new Set(), defaults: [], useDefaults: true, genres: {} };
  let CUR = null; // block being rendered
  const orient = (im) => (im.port && im.land ? "both" : im.w > im.h * 1.1 ? "land" : im.h > im.w * 1.1 ? "port" : "square");
  const isLand = (ratio) => ratio === "16:9" || ratio === "21:9" || ratio === "4:3";
  const urlFor = (im, ratio) => (isLand(ratio) ? im.land || im.url : ratio && ratio !== "1:1" ? im.port || im.url : im.port || im.url);
  function pickImg(b, off, ratio) {
    if (!b) return null;
    const own = (b.images || []).filter((id) => IMG.byId[id]);
    if (own.length) return IMG.byId[own[((off % own.length) + own.length) % own.length]];
    if (b.useLibrary === false) return null;
    let lib = IMG.library.filter((id) => IMG.byId[id]);
    if (!lib.length && IMG.useDefaults !== false) lib = (IMG.defaults || []).filter((id) => IMG.byId[id]); // Quickplay demo catalogue
    if (!lib.length) return null;
    const want = !ratio ? null : ratio === "16:9" || ratio === "21:9" || ratio === "4:3" ? "land" : ratio === "1:1" ? null : "port";
    let sub = want ? lib.filter((id) => { const o = orient(IMG.byId[id]); return o === want || o === "both"; }) : lib;
    if (!sub.length) sub = lib;
    return IMG.byId[sub[(((b.seed || 0) * 5 + off) % sub.length + sub.length) % sub.length]];
  }
  const art = (i, ratio, cls = "", inner = "") => {
    const im = CUR && pickImg(CUR, i - (CUR.seed || 0), ratio);
    const u = im && [urlFor(im, ratio), im.port, im.land, im.url].find((x) => x && !IMG.bad.has(x));
    if (u) return `<div class="art is-photo ${cls}" style="background-image:url('${u.replace(/'/g, "%27")}')">${inner}</div>`;
    return `<div class="art ${cls}" style="background-image:${artSvg(i, ratio)}">${inner}</div>`;
  };
  const titleOf = (i, ratio) => {
    const im = CUR && pickImg(CUR, i - (CUR.seed || 0), ratio);
    const base = TITLES[((i % TITLES.length) + TITLES.length) % TITLES.length];
    return im && im.title ? [im.title, im.sub || base[1]] : base;
  };
  const palOf = (i) => PAL[i % PAL.length];

  // ------------------------------------------------------------------ small parts
  const TAG_TONES = { "New Release": "new", "New Season": "season", "New Episodes": "episodes", "Coming Soon": "soon", "Live": "live", "Recently Added": "season", "Leaving Soon": "soon" };
  const tag = (text, pos) => `<span class="c-tag t-${TAG_TONES[text] || "season"} pos-${pos}">${text === "Live" ? '<i class="dot"></i>' : ""}${esc(text)}</span>`;
  const ent = (kind) => kind === "Premium" ? `<span class="c-ent ent-premium">${icon("crown")}</span>` : kind === "Free" ? `<span class="c-ent ent-free">FREE</span>` : kind === "Rent" ? `<span class="c-ent ent-rent">RENT</span>` : "";
  const btn = (label, kind = "primary", ic = "play", size = "md") => `<span class="q-btn b-${kind} s-${size}">${ic ? icon(ic) : ""}${label ? `<span>${esc(label)}</span>` : ""}</span>`;
  const iconBtn = (ic, kind = "glass", size = "md") => `<span class="q-ibtn b-${kind} s-${size}">${icon(ic)}</span>`;

  // ------------------------------------------------------------------ cards
  const RATIO = { Portrait: "2:3", "Big Portrait": "2:3", Landscape: "16:9", "Continue Watching": "16:9", "Top 10": "2:3", Square: "1:1", Circle: "1:1", Live: "16:9", Shorts: "9:16", Feature: "16:9", Branded: "16:9", Matches: "16:9" };
  function cardSize(type, size) {
    const s = size.toLowerCase();
    const r = RATIO[type];
    if (r === "2:3") return `width:var(--qp-size-card-2x3-${s}-width);height:var(--qp-size-card-2x3-${s}-height)`;
    if (r === "1:1") return `width:var(--qp-size-card-1x1-${s});height:var(--qp-size-card-1x1-${s})`;
    if (r === "9:16") return `width:var(--qp-size-card-2x3-${s}-width);height:calc(var(--qp-size-card-2x3-${s}-width) * 16 / 9)`;
    return `width:var(--qp-size-card-16x9-${s}-width);height:var(--qp-size-card-16x9-${s}-height)`;
  }
  // genres: names come from the block; artwork is the block's own uploads, then the genre image library, then demo art
  const GENRES = "Action, Comedy, Drama, Thriller & Suspense, Romance, Sci-Fi & Fantasy, Horror, Animation, Documentary, Music";
  const GENRE_HUES = ["#e13300", "#1e3264", "#8d67ab", "#e8115b", "#148a08", "#509bf5", "#ba5d07", "#27856a", "#d84000", "#477d95"];
  const genreList = (b) => String(b.genres || GENRES).split(",").map((x) => x.trim()).filter(Boolean);
  function genreArt(name, k, ratio, cls = "") {
    const own = CUR && (CUR.images || []).some((id) => IMG.byId[id]);
    const key = String(name).toLowerCase().trim(), u = !own && (IMG.genres[key] || IMG.genres[key.replace(/\s+and\s+/g, " & ")] || IMG.genres[key.replace(/[^a-z0-9]/g, "")]);
    return u ? `<div class="art is-photo ${cls}" style="background-image:url('${u.replace(/'/g, "%27")}')"></div>` : art(k, ratio, cls);
  }
  function genreCard(b, i) {
    const names = genreList(b), name = names[i % names.length], k = b.seed + i, dims = cardSize("Square", b.size);
    if (b.genreStyle === "Colour tile") return `<div class="c-item"><div class="c-card g-tile" style="${dims};--g:${GENRE_HUES[i % GENRE_HUES.length]}"><b class="g-name">${esc(name)}</b><div class="g-cut">${genreArt(name, k, "1:1")}</div></div></div>`;
    if (b.genreStyle === "On image") return `<div class="c-item"><div class="c-card r-1x1 g-on" style="${dims}">${genreArt(name, k, "1:1")}<b class="g-name">${esc(name)}</b></div></div>`;
    return `<div class="c-item"><div class="c-card r-1x1" style="${dims}">${genreArt(name, k, "1:1")}</div><div class="c-below g-below"><b>${esc(name)}</b></div></div>`;
  }
  // continue watching: the classic card lives in card(); these are the other styles
  function cwCard(b, i) {
    const k = b.seed + i, [t] = titleOf(k, "16:9"), pct = [72, 35, 55, 18, 88, 40][i % 6], ep = `S1 E${(i % 8) + 1}`, left = `${[12, 24, 40, 8][i % 4]}m left`;
    const bar = (cls = "") => `<span class="cw-bar ${cls}"><i style="width:${pct}%"></i></span>`;
    const cs = b.cwStyle;
    if (cs === "Bar below") return `<div class="c-item cw-s2"><div class="c-card r-16x9" style="${cardSize("Landscape", b.size)}">${art(k, "16:9")}</div>${bar()}<div class="cw-row"><div class="c-below"><b>${esc(t)}</b><span>${ep} · ${left}</span></div>${icon("dots")}</div></div>`;
    if (cs === "Poster") return `<div class="c-item cw-s3"><div class="c-card r-2x3" style="${cardSize("Portrait", b.size === "R" ? "S" : b.size)}">${art(k, "2:3", "", `<span class="art-title">${esc(t)}</span>`)}<span class="cw-ep">${ep}</span><span class="c-progress"><i style="width:${pct}%"></i></span></div><div class="cw-acts">${icon("info")}${icon("dots")}</div></div>`;
    if (cs === "On artwork") return `<div class="c-item cw-s4"><div class="c-card r-16x9" style="${cardSize("Landscape", b.size === "R" ? "L" : b.size)}">${art(k, "16:9")}<div class="cw-on"><div><b>${esc(t)}</b><span>${ep} · ${left}</span></div><span class="cw-play">${icon("play")}</span></div><span class="c-progress"><i style="width:${pct}%"></i></span></div></div>`;
    if (cs === "Tile") return `<div class="c-item cw-s5"><div class="cw-tile"><div class="c-card r-16x9 cw-th">${art(k, "16:9")}<span class="c-play">${icon("play")}</span></div><div class="cw-txt"><b>${esc(t)}</b><span>${ep}</span>${bar("sm")}<small>${left}</small></div></div></div>`;
    return "";
  }
  // editorial, live and shorts styles beyond the basic card
  const descOf = (k) => { const im = CUR && pickImg(CUR, k - (CUR.seed || 0), "16:9"); return (im && im.description) || "A gripping new story, handpicked by our editors for this week."; };
  const CHANNELS = [["Quickplay News", "#d7263d"], ["Sports 1", "#1b998b"], ["Movies HD", "#5b5bed"], ["Kids Zone", "#f4a259"], ["Music Live", "#c03fd8"], ["Docu Plus", "#2e86de"]];
  function extraCard(b, i, ctx) {
    const k = b.seed + i, [t, sub] = titleOf(k, "16:9"), big = ctx.device === "web" || ctx.device === "tv";
    const fs = b.featStyle, ls = b.liveStyle, ss = b.shortsStyle;
    if (fs === "Split") return `<div class="c-item ft-split"><div class="c-card ft-card"><div class="ft-art">${art(k, "16:9")}</div><div class="ft-panel"><span class="ft-eye">Editor's pick</span><b>${esc(t)}</b><span class="ft-meta">${esc(sub)}</span><p>${esc(descOf(k))}</p><div class="ft-acts">${btn("Watch now", "primary", "play", big ? "md" : "sm")}${iconBtn("plus", "glass", big ? "md" : "sm")}</div></div></div></div>`;
    if (fs === "Posters") return `<div class="c-item"><div class="c-card r-2x3" style="${cardSize("Portrait", b.size === "S" ? "L" : b.size)}">${art(k, "2:3")}${i % 2 === 0 ? tag("New Season", "top-left") : ""}<div class="c-on"><b>${esc(t)}</b><span>${esc(sub)}</span></div></div></div>`;
    if (fs === "Preview") return `<div class="c-item ft-prev"><div class="c-card r-16x9" style="${cardSize("Landscape", b.size === "S" ? "L" : b.size)}">${art(k, "16:9")}<span class="ft-trailer">${icon("play")}Trailer</span><span class="ft-mute">${icon("mute")}</span><span class="c-progress"><i style="width:${[30, 55, 20, 70][i % 4]}%"></i></span></div><div class="ft-below"><div class="c-below"><b>${esc(t)}</b><span>${esc(sub)}</span></div><div class="ft-acts">${iconBtn("play", "secondary", "sm")}${iconBtn("plus", "glass", "sm")}</div></div></div>`;
    if (fs === "Square") return `<div class="c-item"><div class="c-card r-1x1" style="${cardSize("Square", b.size === "S" ? "L" : b.size)}">${art(k, "1:1")}<div class="c-on"><b>${esc(t)}</b><span>${esc(sub)}</span></div></div></div>`;
    if (ls === "Channels") { const [ch, c] = CHANNELS[i % CHANNELS.length]; return `<div class="c-item lv-ch"><div class="c-card r-16x9" style="${cardSize("Landscape", b.size)}"><div class="lv-logo" style="--c:${c}"><b>${esc(ch)}</b></div><span class="mc-live lv-tag"><i></i>LIVE</span></div><div class="c-below"><b>Now: ${esc(t)}</b><span>${["7:00", "7:30", "8:00", "6:45"][i % 4]} – ${["8:30", "9:00", "9:30", "8:15"][i % 4]} PM</span></div><span class="cw-bar sm"><i style="width:${[40, 65, 20, 80][i % 4]}%"></i></span></div>`; }
    if (ls === "Now and next") { const [, nx] = titleOf(k + 7, "16:9"); const [t2] = titleOf(k + 7, "16:9"); return `<div class="c-item lv-nn"><div class="c-card r-16x9" style="${cardSize("Landscape", b.size)}">${art(k, "16:9")}${tag("Live", "top-left")}<span class="c-livetime">${["Ends in 42m", "Ends in 1h 10m", "Ends in 18m", "Ends in 55m"][i % 4]}</span></div><span class="cw-bar sm"><i style="width:${[40, 65, 20, 80][i % 4]}%"></i></span><div class="c-below"><b>${esc(t)}</b><span>Next: ${esc(t2)}</span></div></div>`; }
    if (ss === "Creator") return `<div class="c-item sh-cr"><div class="c-card r-9x16" style="${cardSize("Shorts", b.size)}">${art(k, "9:16")}<span class="c-shorts">${icon("shorts")}</span><div class="sh-info"><span class="sh-views">${icon("eye")}${["1.2M", "856K", "2.4M", "320K", "4.1M"][i % 5]}</span><span class="sh-by"><i style="--c:${CHANNELS[i % CHANNELS.length][1]}"></i>${esc(["@quickplay", "@sportsdaily", "@cinemaclips", "@funnybone", "@musicbox"][i % 5])}</span></div></div></div>`;
    return "";
  }
  function card(b, i, ctx) {
    if (b.featStyle || b.liveStyle || b.shortsStyle) { const x = extraCard(b, i, ctx); if (x) return x; }
    if (b.type === "Continue Watching" && b.cwStyle && b.cwStyle !== "Classic") return cwCard(b, i);
    if (b.type === "Circle" && b.genreStyle && b.genreStyle !== "Circle") return genreCard(b, i);
    if (b.type === "Top 10" && b.top10Style === "Wide") { // 16:9 card with the rank set into the artwork
      const k = b.seed + i, [t, sub] = titleOf(k, "16:9"), sz = b.size === "S" ? "R" : b.size;
      const tg = b.tags && (b.tagEvery === "All" || i % 2 === 0) ? tag(b.tagText, b.tagPos) : "";
      return `<div class="c-item t10-wide"><div class="c-card r-16x9" style="${cardSize("Landscape", sz)}">${art(k, "16:9")}<span class="t10w-n">${i + 1}</span>${tg}</div><div class="c-below"><b>${esc(t)}</b><span>${esc(sub)}</span></div></div>`;
    }
    const type = b.type, k = b.seed + i, [t, sub] = titleOf(k, RATIO[type]);
    const size = type === "Feature" ? (b.size === "S" ? "L" : "XL") : type === "Big Portrait" ? (b.size === "S" ? "L" : "XL") : b.size;
    const dims = cardSize(type, size);
    const ratio = RATIO[type];
    const focus = ctx.device === "tv" && ctx.firstRail && i === 0 ? " is-focus" : "";
    let over = "";
    if (b.tags && type !== "Circle" && (b.tagEvery === "All" || i % 2 === 0)) over += tag(type === "Live" || type === "Matches" ? "Live" : b.tagText, b.tagPos);
    if (b.entitlement !== "None" && type !== "Circle" && (b.entitlement !== "Premium" || i % 3 !== 1)) over += ent(b.entitlement);
    if (type === "Live" || type === "Matches") over += `<span class="c-livetime">${["2nd ODI · 34.2 ov", "Q3 · 08:12", "LIVE · 2h left", "Half time"][i % 4]}</span>`;
    if (b.play || type === "Continue Watching") over += `<span class="c-play">${icon("play")}</span>`;
    if (b.progress || type === "Continue Watching") over += `<span class="c-progress"><i style="width:${[72, 35, 55, 18, 88, 40][i % 6]}%"></i></span>`;
    if (type === "Shorts") over += `<span class="c-shorts">${icon("shorts")}</span>`;
    if (type === "Branded") over += `<span class="c-brand">${esc(["Originals", "Studio 9", "Kids+", "Sports HQ", "Docu Club"][i % 5])}</span>`;
    const onTitle = (b.titlePos === "On card" || type === "Feature") && type !== "Circle" ? `<div class="c-on"><b>${esc(t)}</b>${type === "Feature" ? `<span>${esc(sub)} · New episodes every Friday</span>` : `<span>${esc(sub)}</span>`}</div>` : "";
    const artTitle = b.titlePos !== "On card" && type !== "Circle" && type !== "Feature" && type !== "Branded" && ratio !== "16:9" ? `<span class="art-title">${esc(t)}</span>` : "";
    const below = b.titlePos === "Below" ? `<div class="c-below"><b>${esc(t)}</b>${type === "Continue Watching" ? `<span>S1 E${(i % 8) + 1} · ${[12, 24, 40, 8][i % 4]}m left</span>` : `<span>${esc(sub)}</span>`}</div>` : type === "Circle" ? `<div class="c-below center"><b>${esc(genreList(b)[i % genreList(b).length])}</b></div>` : "";
    let rank = "";
    if (type === "Top 10") rank = `<span class="rank r-${b.top10Style.toLowerCase()}">${i + 1}</span>`;
    const shape = type === "Circle" ? " is-circle" : "";
    const cardHtml = `<div class="c-card${shape}${focus} r-${ratio.replace(":", "x")}" style="${dims}">${type === "Circle" ? genreArt(genreList(b)[i % genreList(b).length], k, ratio) : art(k, ratio, "", artTitle)}${type === "Top 10" && b.top10Style === "Corner" ? `<span class="c-corner">TOP<br>10</span>` : ""}${over}${onTitle}${type === "Top 10" && (b.top10Style === "Label") ? rank : ""}</div>`;
    if (type === "Top 10" && b.top10Style !== "Corner" && b.top10Style !== "Label") return `<div class="c-item top10 t10-${b.top10Style.toLowerCase()}" style="--ch:var(--qp-size-card-2x3-${size.toLowerCase()}-height)">${rank}<div>${cardHtml}${below}</div></div>`;
    return `<div class="c-item">${cardHtml}${below}</div>`;
  }

  // ------------------------------------------------------------------ blocks
  function railHeader(b) {
    const see = b.seeAll ? `<span class="rh-see">See all${icon("chevron")}</span>` : "";
    if (b.header === "Eyebrow") return `<div class="rh"><div><span class="rh-eyebrow">${esc(b.eyebrow || "Because you watched Monsoon Kings")}</span><h3>${esc(b.title)}</h3></div>${see}</div>`;
    if (b.header === "Subtitle") return `<div class="rh"><div><h3>${esc(b.title)}</h3><span class="rh-sub">${esc(b.subtitle || "Fresh picks updated every day")}</span></div>${see}</div>`;
    if (b.header === "Sponsored") return `<div class="rh"><div><h3>${esc(b.title)}</h3><span class="rh-sub">Presented by <b>Brandname</b></span></div>${see}</div>`;
    if (b.header === "Hidden") return "";
    if (b.subtitle && (!b.header || b.header === "Default")) return `<div class="rh"><div><h3>${esc(b.title)}</h3><span class="rh-sub">${esc(b.subtitle)}</span></div>${see}</div>`;
    return `<div class="rh"><h3>${esc(b.title)}</h3>${see}</div>`;
  }
  function rail(b, ctx) {
    if (b.type === "Top 10" && b.top10Style === "List") { // ranked list: columns of three rows, swipe for more
      const rows = Array.from({ length: b.count }, (_, i) => { const k = b.seed + i, [t, sub] = titleOf(k, "16:9"); return `<div class="t10-row"><span class="t10-n">${i + 1}</span><div class="c-card r-16x9 t10-th">${art(k, "16:9")}</div><div class="t10-txt"><b>${esc(t)}</b><span>${esc(sub)}</span></div></div>`; });
      const cols = []; for (let i = 0; i < rows.length; i += 3) cols.push(`<div class="t10-col">${rows.slice(i, i + 3).join("")}</div>`);
      return `<section class="b-rail">${railHeader(b)}<div class="rail-track is-t10list">${cols.join("")}</div></section>`;
    }
    const items = Array.from({ length: b.count }, (_, i) => card(b, i, ctx)).join("");
    const arrows = ctx.device === "web" ? `<span class="rail-arrow left">${icon("chevronLeft")}</span><span class="rail-arrow right">${icon("chevron")}</span>` : "";
    return `<section class="b-rail">${railHeader(b)}<div class="rail-track ${b.type === "Top 10" ? "is-top10" : ""}">${items}${arrows}</div></section>`;
  }

  function heroInfo(b, align, ctx, compact, k = 0) {
    const i = b.seed + k, [t] = titleOf(i, ctx.device === "mobile" || (ctx.device === "tablet" && ctx.orientation === "portrait") ? "2:3" : "16:9");
    const im = CUR && pickImg(CUR, i - (CUR.seed || 0), ctx.device === "mobile" || (ctx.device === "tablet" && ctx.orientation === "portrait") ? "2:3" : "16:9");
    const imMeta = im && (im.genres || im.rating) ? [im.rating, (im.genres || []).slice(0, 3).join(", ")].filter(Boolean).join(" · ") : "";
    const eyebrow = { Default: tag("New Season", "inline"), Upcoming: b.hx === "glass" ? `<span class="h-pair">${tag("Coming Soon", "inline")}<span class="h-date">16 May</span></span>` : tag("Coming Soon", "inline"), Live: `<span class="h-live"><i class="dot"></i>LIVE</span><span class="h-eyebrow-t">India vs Australia · 2nd ODI</span>`, Premium: `<span class="c-ent ent-premium inline">${icon("crown")}<b>PREMIUM</b></span>`, Ad: `<span class="h-ad">Sponsored</span>` }[b.content];
    const meta = { Default: imMeta || "2026 · U/A 13+ · Drama, Family · 5 languages", Upcoming: "Premieres 24 Dec · 8 PM · Thriller", Live: "Cricket · English, Hindi, Tamil", Premium: "2026 · U/A 16+ · Political drama · 4 seasons", Ad: "Offer ends Sunday · T&C apply" }[b.content];
    const cta = { Default: btn(b.cta || "Watch now", "primary", "play"), Upcoming: btn("Remind me", "secondary", "bell"), Live: btn(b.cta || "Watch live", "primary", "play"), Premium: btn("Subscribe to watch", "premium", "crown"), Ad: btn("Learn more", "secondary", null) }[b.content];
    const on = (k2, d) => (b[k2] === undefined ? d : !!b[k2]);
    const sec = (on("showTrailer", b.content === "Upcoming") && b.content !== "Ad" ? btn("Trailer", "glass", "play") : "") + (on("showWatch", b.content !== "Upcoming") && b.content !== "Ad" ? iconBtn("plus", "glass") : "");
    const size = ctx.device === "tv" || ctx.device === "web" ? "lg" : "md";
    const title = b.content === "Ad" ? "Brandname Max" : ((k === 0 && b.title) || t);
    const artIds = on("titleArtOn", b.titleMode === "Title art") ? (b.titleArt || []).filter((id) => IMG.byId[id]) : [];
    const titleHtml = !on("showTitle", b.titleMode !== "None") ? "" : artIds.length ? `<div class="h-title h-title-art"><img src="${esc(IMG.byId[artIds[k % artIds.length]].url)}" alt="${esc(title)}"></div>` : `<div class="h-title">${esc(title)}</div>`;
    return `<div class="h-info a-${align}${compact ? " compact" : ""}">${on("showTag", true) ? `<div class="h-eyebrow">${eyebrow}</div>` : ""}${titleHtml}${on("showMeta", true) ? `<div class="h-meta">${esc(meta)}</div>` : ""}${on("showDesc", !!b.description) ? `<p class="h-desc">${esc((im && im.description) || "When a small-town star is pulled into the city's biggest contest, every choice costs a friendship — and every win makes the next one harder.")}</p>` : ""}${on("showCta", true) || sec ? `<div class="h-actions s-${size}">${on("showCta", true) ? cta.replace("s-md", "s-" + size) : ""}${sec.replace(/s-md/g, "s-" + size)}</div>` : ""}</div>`;
  }
  const progress = (n, cls = "", at = 0) => `<div class="h-progress ${cls}">${Array.from({ length: n }, (_, k) => `<i class="${k === at ? "on" : k < at ? "done" : ""}">${k === at ? "<b></b>" : ""}</i>`).join("")}</div>`;
  const dots = (n, at = 0) => `<div class="h-dots">${Array.from({ length: n }, (_, k) => `<i class="${k === at ? "on" : ""}"></i>`).join("")}</div>`;
  function glow(b) { if (!b.glow) return ""; const [a, c2] = palOf(b.seed); return `<div class="h-glow"><i style="background:${a}"></i><i style="background:${c2}"></i></div>`; }

  // sports fixtures for the Match hero (demo data, not real results)
  const FIXTURES = [
    { comp: "Champions Trophy · Final", short: "ICC", desc: "Two old rivals meet in the final, with a semi-final hundred still fresh in the memory.", sport: "cricket", a: ["IND", "India", "#1f6fd1"], b: ["AUS", "Australia", "#f2b705"], sa: "245/6", xa: "42.3 ov", sb: "287/8", xb: "50 ov", live: "India need 43 runs in 45 balls", up: "Today · 2:30 PM", done: "Australia won by 42 runs" },
    { comp: "Premier League · Matchweek 18", short: "EPL", desc: "Top two meet with the title race tightening at the halfway mark.", sport: "football", a: ["MCI", "Manchester City", "#6cabdd"], b: ["ARS", "Arsenal", "#ef0107"], sa: "2", xa: "", sb: "1", xb: "", live: "67'  ·  Second half", up: "Sat · 11:00 PM", done: "Full time" },
    { comp: "Pro Kabaddi · Qualifier 1", short: "PKL", desc: "The two best raiding sides of the season fight for a direct place in the final.", sport: "kabaddi", a: ["PAT", "Patna Pirates", "#2bb24c"], b: ["BEN", "Bengaluru Bulls", "#e3262f"], sa: "31", xa: "", sb: "28", xb: "", live: "2nd half · 6 min left", up: "Tomorrow · 8:00 PM", done: "Patna won by 3 points" },
    { comp: "Indian Super League", short: "ISL", desc: "A southern derby under the lights with both sides chasing a top-two finish.", sport: "football", a: ["KER", "Kerala Blasters", "#f9c80e"], b: ["BFC", "Bengaluru FC", "#0d4c92"], sa: "1", xa: "", sb: "1", xb: "", live: "38'  ·  First half", up: "Sun · 7:30 PM", done: "Full time · Draw" },
    { comp: "Hockey Pro League", short: "FIH", desc: "The Olympic medallists face the world champions in a rematch of last year.", sport: "hockey", a: ["IND", "India", "#1f6fd1"], b: ["NED", "Netherlands", "#f36c21"], sa: "3", xa: "", sb: "2", xb: "", live: "Q3 · 08:12", up: "Fri · 9:30 PM", done: "India won 3–2" },
    { comp: "T20 League · Match 34", short: "T20", desc: "A last-over finish looks likely as the defending champions chase down 177.", sport: "cricket", a: ["MUM", "Mumbai", "#004ba0"], b: ["CHE", "Chennai", "#f9cd05"], sa: "178/4", xa: "18.2 ov", sb: "176/7", xb: "20 ov", live: "Mumbai need 0 runs · 10 balls left", up: "Today · 7:30 PM", done: "Mumbai won by 6 wickets" },
    { comp: "Basketball · Regular season", short: "NBA", desc: "Two of the best records in the league go head to head in a coast-to-coast classic.", sport: "basketball", a: ["LAL", "Los Angeles", "#552583"], b: ["BOS", "Boston", "#007a33"], sa: "98", xa: "", sb: "102", xb: "", live: "Q4 · 03:41", up: "Wed · 6:00 AM", done: "Boston won 112–104" },
  ];
  // match card (phones): full artwork card, league badge, LIVE, team rows with scores, status, short line and a glass button
  function matchCard(b, ctx, k) {
    const f = FIXTURES[(((b.seed || 0) + k) % FIXTURES.length + FIXTURES.length) % FIXTURES.length], n = b.slides, car = b.carousel;
    const on = (k2, d) => (b[k2] === undefined ? d : !!b[k2]);
    const st = b.content === "Upcoming" ? "up" : b.content === "Live" || b.content === "Default" ? "live" : "done";
    const own = (b.images || []).filter((id) => IMG.byId[id]).length; // the client's own match artwork, if uploaded
    const bg = own ? art(b.seed + k, "4:5", "h-art") : `<div class="mc-art"><i></i></div>`;
    const badge = st === "live" ? `<span class="mc-live"><i></i>LIVE</span>` : st === "up" ? tag("Coming Soon", "inline") : b.content === "Premium" ? `<span class="c-ent ent-premium inline">${icon("crown")}<b>PREMIUM</b></span>` : b.content === "Ad" ? `<span class="h-ad">Sponsored</span>` : `<span class="mc-ft">FULL TIME</span>`;
    const row = (t, sc) => `<div class="mc-team"><span class="mc-crest" style="--c:${t[2]}">${esc(t[0])}</span><b>${esc(t[1])}</b>${st === "up" ? "" : `<span class="mc-sc">${esc(sc)}</span>`}</div>`;
    const cta = st === "up" ? ["Remind me", "bell"] : b.content === "Premium" ? ["Subscribe to watch", "crown"] : st === "live" ? [b.cta || "Watch live", "play"] : ["Watch highlights", "play"];
    return `<section class="b-hero hero-mcard" style="--ta:${f.a[2]};--tb:${f.b[2]}"><div class="mc-card">${bg}<div class="mc-top"></div><div class="mc-scrim"></div>`
      + (on("showTitle", true) ? `<span class="mc-league">${esc(f.short || f.comp.split(" · ")[0])}</span>` : "")
      + `<div class="mc-body">${on("showTag", true) ? `<div>${badge}</div>` : ""}${row(f.a, f.sa)}${row(f.b, f.sb)}`
      + (on("showMeta", true) ? `<div class="mc-status">${esc(st === "live" ? f.live : st === "up" ? f.up : f.done)}</div>` : "")
      + (on("showDesc", true) ? `<p class="mc-desc">${esc(f.desc || f.comp)}</p>` : "")
      + (on("showCta", true) ? `<span class="mc-btn">${icon(cta[1])}<span>${esc(cta[0])}</span></span>` : "")
      + `</div></div>${car && b.ind ? `<div class="mc-dots">${Array.from({ length: n }, (_, j) => `<i class="${j === k ? "on" : ""}"></i>`).join("")}</div>` : ""}</section>`;
  }
  function matchHero(b, ctx, k, portrait) {
    const f = FIXTURES[(((b.seed || 0) + k) % FIXTURES.length + FIXTURES.length) % FIXTURES.length], n = b.slides, car = b.carousel;
    const on = (k2, d) => (b[k2] === undefined ? d : !!b[k2]);
    const st = b.content === "Upcoming" ? "up" : b.content === "Live" || b.content === "Default" ? "live" : "done";
    const size = ctx.device === "tv" || ctx.device === "web" ? "lg" : "md";
    const badge = st === "live" ? `<span class="h-live"><i class="dot"></i>LIVE</span>` : st === "up" ? tag("Coming Soon", "inline") : b.content === "Premium" ? `<span class="c-ent ent-premium inline">${icon("crown")}<b>PREMIUM</b></span>` : b.content === "Ad" ? `<span class="h-ad">Sponsored</span>` : `<span class="m-hl">HIGHLIGHTS</span>`;
    const team = (t, sc, x, win) => `<div class="m-team"><span class="m-crest" style="--c:${t[2]}">${esc(t[0])}</span><b class="m-name">${esc(t[1])}</b>${st === "up" ? "" : `<span class="m-sc${win ? " win" : ""}">${esc(sc)}${x ? `<small>${esc(x)}</small>` : ""}</span>`}</div>`;
    const aWin = parseFloat(f.sa) >= parseFloat(f.sb);
    const mid = st === "up" ? `<span class="m-vs is-time">${esc(f.up.split(" · ")[0])}<b>${esc(f.up.split(" · ")[1] || "")}</b></span>` : `<span class="m-vs">vs</span>`;
    const cta = st === "up" ? btn("Remind me", "secondary", "bell", size) : b.content === "Premium" ? btn("Subscribe to watch", "premium", "crown", size) : btn(st === "live" ? b.cta || "Watch live" : "Watch highlights", "primary", "play", size);
    const acts = (on("showCta", true) ? cta : "") + (on("showWatch", true) && st !== "done" ? iconBtn(st === "up" ? "plus" : "share", "glass", size) : "");
    return `<section class="b-hero hero-match ${portrait ? "is-portrait" : "is-landscape"} m-${f.sport}" style="--ta:${f.a[2]};--tb:${f.b[2]}"><div class="m-card"><div class="m-bg"></div><div class="m-body">`
      + (on("showTag", true) || on("showTitle", true) ? `<div class="m-top">${on("showTag", true) ? badge : ""}${on("showTitle", true) ? `<span class="m-comp">${esc(f.comp)}</span>` : ""}</div>` : "")
      + `<div class="m-teams">${team(f.a, f.sa, f.xa, aWin)}${mid}${team(f.b, f.sb, f.xb, !aWin)}</div>`
      + (on("showMeta", true) ? `<div class="m-status">${esc(st === "live" ? f.live : st === "up" ? f.up : f.done)}</div>` : "")
      + (acts ? `<div class="h-actions s-${size}">${acts}</div>` : "")
      + `</div></div>${car && b.ind ? dots(n, k) : ""}</section>`;
  }

  // every hero layout works on every device; each device's styles pick the ones that suit it
  const ALL_HERO = ["Full Bleed", "Card Stack", "Poster", "Card Carousel", "Billboard", "Spotlight", "Split", "Thumb Strip", "Match", "Cinematic", "Glass Stack", "Match Card"];
  const HERO_LAYOUTS = { mobile: ALL_HERO, tablet: ALL_HERO, web: ALL_HERO, tv: ALL_HERO };
  // blend: the slide's own artwork, blurred, glows behind the hero and down into the page so the hero melts into the background
  function heroSlide(b, ctx, k) {
    if (b.blend === false) return heroSlideInner(b, ctx, k);
    if (b.layout === "Match" || b.layout === "Match Card") return heroSlideInner({ ...b, glow: false }, ctx, k).replace('class="b-hero ', 'class="b-hero is-blend ');
    const html = heroSlideInner({ ...b, glow: false }, ctx, k); // the artwork's own glow replaces the generic colour glow
    return `<div class="h-amb" aria-hidden="true">${art(b.seed + k, "16:9")}</div>` + html.replace('class="b-hero ', 'class="b-hero is-blend ');
  }
  function heroSlideInner(b, ctx, k) {
    b = { ...b, mute: b.showMute === undefined ? b.mute : b.showMute, carousel: b.carousel, ind: b.showProgress !== false, rate: b.showRating !== false };
    const d = ctx.device, layouts = HERO_LAYOUTS[d];
    const layout = layouts.includes(b.layout) ? b.layout : (b.layoutByDevice && b.layoutByDevice[d]) || layouts[0];
    const n = b.slides, car = b.carousel, s = b.seed + k, s0 = b.seed, portrait = (d === "mobile" || d === "tablet") && ctx.orientation !== "landscape";
    const mute = b.mute ? `<span class="h-mute">${iconBtn("mute", "glass", d === "tv" ? "lg" : "md")}</span>` : "";
    if (layout === "Full Bleed") {
      const align = portrait ? "center" : "left";
      return `<section class="b-hero hero-full ${portrait ? "is-portrait" : "is-landscape"}">${art(s, portrait ? (d === "mobile" ? "2:3" : "3:4") : "16:9", "h-art")}<div class="h-scrim-b"></div>${portrait ? "" : '<div class="h-scrim-l"></div>'}${glow(b)}${heroInfo(b, align, ctx, false, k)}${car && b.ind ? progress(n, align === "center" ? "center" : "left", k) : ""}${mute}</section>`;
    }
    if (layout === "Card Stack") {
      const peeks = car ? `<div class="h-peek p2">${art(s0 + (k + 2) % n, "2:3")}</div><div class="h-peek p1">${art(s0 + (k + 1) % n, "2:3")}</div>` : "";
      return `<section class="b-hero hero-stack">${glow(b)}${peeks}<div class="h-card">${art(s, "2:3", "h-art")}<div class="h-scrim-b"></div>${heroInfo(b, "center", ctx, true, k)}</div>${car && b.ind ? progress(n, "center", k) : ""}</section>`;
    }
    if (layout === "Poster") {
      const [a] = palOf(s);
      return `<section class="b-hero hero-poster">${b.glow ? `<div class="h-wash" style="background:linear-gradient(${a}, transparent 75%)"></div>` : ""}<div class="h-card">${art(s, "2:3", "h-art")}<div class="h-scrim-b"></div>${heroInfo(b, "center", ctx, true, k)}</div>${car && b.ind ? dots(n, k) : ""}</section>`;
    }
    if (layout === "Card Carousel") {
      const ratio = portrait ? "3:4" : "16:9";
      const peeks = car ? `<div class="h-side prev">${art(s0 + (k + n - 1) % n, ratio)}</div><div class="h-side next">${art(s0 + (k + 1) % n, ratio)}</div>` : "";
      const arrows = car && d === "web" ? `<span class="h-arrow left">${icon("chevronLeft")}</span><span class="h-arrow right">${icon("chevron")}</span>` : "";
      return `<section class="b-hero hero-carousel ${portrait ? "is-portrait" : "is-landscape"}">${glow(b)}${peeks}<div class="h-card">${art(s, ratio, "h-art")}<div class="h-scrim-b"></div>${portrait ? "" : '<div class="h-scrim-l"></div>'}${heroInfo(b, portrait ? "center" : "left", ctx, true, k)}</div>${arrows}${car && b.ind ? progress(n, "center", k) : ""}</section>`;
    }
    if (layout === "Split") { // text panel beside the artwork (stacked on phones and portrait tablets)
      return `<section class="b-hero hero-split ${portrait ? "is-portrait" : "is-landscape"}">${glow(b)}<div class="hs-art">${art(s, portrait ? "4:3" : "16:9", "h-art")}<div class="hs-fade"></div></div><div class="hs-panel">${heroInfo(b, portrait ? "center" : "left", ctx, false, k)}${car && b.ind ? progress(n, portrait ? "center" : "left", k) : ""}</div>${mute}</section>`;
    }
    if (layout === "Thumb Strip") { // big artwork, info centred on phones, a strip of small thumbnails to jump between titles
      const strip = car && b.ind ? `<div class="h-thumbs is-strip">${Array.from({ length: n }, (_, j) => `<div class="h-thumb${j === k ? " on" : ""}">${art(s0 + j, "16:9")}</div>`).join("")}</div>` : "";
      return `<section class="b-hero hero-strip ${portrait ? "is-portrait" : "is-landscape"}">${art(s, portrait ? "2:3" : "16:9", "h-art")}<div class="h-scrim-b"></div>${portrait ? "" : '<div class="h-scrim-l"></div>'}${glow(b)}<div class="hst-body">${heroInfo(b, portrait ? "center" : "left", ctx, false, k)}${strip}</div>${mute}</section>`;
    }
    if (layout === "Match") return matchHero(b, ctx, k, portrait);
    if (layout === "Match Card") return matchCard(b, ctx, k);
    if (layout === "Glass Stack") { // stacked cards fanned to the right, info inside the front card, frosted-glass buttons
      const back = [2, 1].map((j) => `<div class="gs-card gs-back b${j}">${art(s + j, "4:5", "h-art")}</div>`).join("");
      return `<section class="b-hero hero-glass"><div class="gs-glow">${art(s, "1:1")}</div><div class="gs-stage">${back}<div class="gs-card gs-front">${art(s, "4:5", "h-art")}<div class="gs-scrim"></div>${heroInfo({ ...b, hx: "glass" }, "left", ctx, false, k)}</div></div>${car && b.ind ? progress(n, "center", k) : ""}${mute}</section>`;
    }
    if (layout === "Cinematic") { // edge-to-edge artwork, quiet left-aligned text, white pill button, dots in the middle
      return `<section class="b-hero hero-cine ${portrait ? "is-portrait" : "is-landscape"}">${art(s, portrait ? "2:3" : "16:9", "h-art")}<div class="h-scrim-b"></div>${heroInfo(b, "left", ctx, false, k)}${car && b.ind ? dots(n, k) : ""}${mute}</section>`;
    }
    if (layout === "Billboard") {
      const rating = b.rate ? `<span class="h-rating">U/A 13+</span>` : "", centre = b.align === "center";
      return `<section class="b-hero hero-billboard${centre ? " is-centre" : ""}">${art(s, "16:9", "h-art")}${centre ? "" : '<div class="h-scrim-l"></div>'}<div class="h-scrim-b"></div>${glow(b)}${heroInfo(b, centre ? "center" : "left", ctx, false, k)}${car && b.ind ? progress(n, centre ? "center" : "left", k) : ""}<div class="h-side-ctrl">${b.mute ? iconBtn("mute", "glass", d === "tv" ? "lg" : "md") : ""}${rating}</div></section>`;
    }
    // Spotlight
    const thumbs = car && b.ind ? `<div class="h-thumbs">${Array.from({ length: Math.min(n, 5) }, (_, j) => `<div class="h-thumb${j === k ? " on" : ""}">${art(s0 + j, "16:9")}</div>`).join("")}</div>` : "";
    return `<section class="b-hero hero-spotlight">${art(s, "16:9", "h-art")}<div class="h-scrim-l"></div><div class="h-scrim-b"></div>${heroInfo(b, "left", ctx, false, k)}${thumbs}${mute}</section>`;
  }

  function hero(b, ctx) {
    const n = Number(b.slides) || 1;
    if (!b.carousel || n < 2 || b.autoplay === false) return heroSlide(b, ctx, 0);
    return `<div class="hero-car" data-n="${n}" data-bid="${esc(b.id || "")}">${Array.from({ length: n }, (_, k) => `<div class="hero-slide${k === 0 ? " on" : ""}">${heroSlide(b, ctx, k)}</div>`).join("")}</div>`;
  }

  function chips(b) {
    const items = String(b.items || "").split(",").map((x) => x.trim()).filter(Boolean);
    return `<section class="b-chips st-${(b.style || "Outline").toLowerCase()}">${items.map((x, i) => `<span class="q-chip${i === (b.selected || 0) ? " on" : ""}">${esc(x)}</span>`).join("")}</section>`;
  }
  function banner(b, ctx) {
    const k = b.variant || "Subscribe", bs = b.bannerStyle || "Strip";
    if (bs !== "Strip") {
      const kl = k.toLowerCase(), cta0 = b.cta || (k === "Subscribe" ? "See plans" : k === "Ad" ? "Learn more" : "Remind me");
      const kind = k === "Subscribe" ? "premium" : k === "Ad" ? "secondary" : "glass";
      const btnHtml = b.button === false ? "" : btn(cta0, kind, k === "Reminder" ? "bell" : k === "Subscribe" ? "crown" : null);
      const eyebrow = k === "Subscribe" ? `<span class="c-ent ent-premium inline">${icon("crown")}<b>PREMIUM</b></span>` : k === "Ad" ? '<span class="h-ad">Sponsored</span>' : tag("Coming Soon", "inline");
      const text = `<b class="bs-h">${esc(b.headline)}</b><span class="bs-p">${esc(b.body)}</span>`;
      if (bs === "Artwork") return `<section class="b-banner bs-art k-${kl}">${art(b.seed + 5, "16:9", "bn-art")}<div class="bs-body">${eyebrow}${text}${btnHtml}</div></section>`;
      if (bs === "Gradient") return `<section class="b-banner bs-grad k-${kl}"><span class="bs-orb a"></span><span class="bs-orb b"></span><span class="bs-big">${icon(k === "Ad" ? "star" : k === "Reminder" ? "bell" : "crown")}</span><div class="bs-body">${text}${btnHtml}</div></section>`;
      if (bs === "Split") return `<section class="b-banner bs-split k-${kl}"><div class="bs-body">${eyebrow}${text}${btnHtml}</div><div class="bs-pic">${art(b.seed + 5, "16:9", "bn-art")}</div></section>`;
      if (bs === "Slim") return `<section class="b-banner bs-slim k-${kl}"><span class="bs-ic">${icon(k === "Ad" ? "star" : k === "Reminder" ? "bell" : "crown")}</span><div class="bs-txt">${text}</div>${b.button === false ? "" : `<span class="bs-link">${esc(cta0)}${icon("chevron")}</span>`}</section>`;
    }
    const ic = k === "Subscribe" ? icon("crown") : k === "Ad" ? "" : icon("bell");
    const cta = k === "Subscribe" ? btn(b.cta || "See plans", "premium", null) : k === "Ad" ? btn(b.cta || "Learn more", "secondary", null) : btn(b.cta || "Remind me", "glass", "bell");
    return `<section class="b-banner k-${k.toLowerCase()}">${k === "Ad" ? art(b.seed + 5, "16:9", "bn-art") : ""}<div class="bn-body">${k === "Ad" ? '<span class="h-ad">Sponsored</span>' : `<span class="bn-ic">${ic}</span>`}<div><b>${esc(b.headline)}</b><span>${esc(b.body)}</span></div></div>${b.button === false ? "" : cta}</section>`;
  }
  function grid(b, ctx) {
    if (b.gridStyle === "Collection") {
      const OFF = [["Included", "inc"], ["Rent ₹79", "rent"], ["Free with ads", "free"], ["Premium", "prem"]];
      return `<section class="b-grid">${b.heading ? `<div class="rh"><h3>${esc(b.heading)}</h3></div>` : ""}<div class="grid-wrap gw-col">${Array.from({ length: b.count }, (_, i) => { const s = b.seed + i, [t, sub] = titleOf(s, "2:3"), o = OFF[s % 4]; return `<div class="gc"><div class="gc-po">${art(s, "2:3")}<span class="gc-off o-${o[1]}">${o[0]}</span></div><b>${esc(t)}</b><span>${icon("star")} ${(7 + (s * 7) % 25 / 10).toFixed(1)} · ${esc(String(sub).split(" · ")[0])}</span></div>`; }).join("")}</div></section>`;
    }
    const rb = { ...b, type: b.ratio === "16:9" ? "Landscape" : "Portrait", size: b.size || "S", tags: b.tags, tagText: "New Release", tagPos: "top-left", tagEvery: "Some", entitlement: b.entitlement || "None", top10Style: "Outline", play: false, progress: false };
    return `<section class="b-grid">${b.heading ? `<div class="rh"><h3>${esc(b.heading)}</h3></div>` : ""}<div class="grid-wrap">${Array.from({ length: b.count }, (_, i) => card(rb, i, ctx)).join("")}</div></section>`;
  }
  function search(b) {
    if (b.searchStyle === "Voice") return `<section class="b-search ss-voice"><div class="q-search">${icon("search")}<span${b.query ? "" : ' class="ph"'}>${esc(b.query || "Movies, shows, sports, people")}</span>${icon("mic")}</div><span class="ss-filter">${icon("sliders")}</span></section>`;
    return `<section class="b-search ss-${(b.searchStyle || "Rounded").toLowerCase()}"><div class="q-search">${icon("search")}<span>${esc(b.query || "")}</span>${b.query ? '<i class="x">×</i>' : ""}</div></section>`;
  }
  function detail(b, ctx) {
    if (DX[b.detailStyle]) return DX[b.detailStyle](b, ctx, tinfo(b));
    const s = b.seed, [t, sub] = titleOf(s, "16:9"), portrait = (ctx.device === "mobile" || ctx.device === "tablet") && ctx.orientation !== "landscape";
    const cta = { Movie: btn("Watch now", "primary", "play", "lg"), Series: btn("Resume S1 E3", "primary", "play", "lg"), Upcoming: btn("Remind me", "secondary", "bell", "lg"), Premium: btn("Subscribe to watch", "premium", "crown", "lg"), Live: btn("Watch live", "primary", "live", "lg") }[b.type] || btn("Watch now", "primary", "play", "lg");
    const acts = [["plus", "My List"], ["thumb", "Like"], ["download", "Download"], ["share", "Share"]].map(([ic, l]) => `<span class="d-act">${icon(ic)}<small>${l}</small></span>`).join("");
    const ratings = `<div class="d-ratings"><span>${icon("star")} IMDb 8.4</span><span>${icon("thumb")} 92%</span><span class="pill">U/A 13+</span><span class="pill">4K</span><span class="pill">Dolby Atmos</span></div>`;
    const meta = `<div class="h-meta">${esc(sub)} · English, Hindi · ${b.type === "Series" ? "2 Seasons" : "2h 14m"}</div>`;
    const desc = `<p class="h-desc">A gripping story of ambition and loyalty across three generations of a family that runs the city's oldest cinema.</p>`;
    if (b.detailStyle === "Poster") return `<section class="b-detail ds-poster ${portrait ? "is-portrait" : "is-landscape"}"><div class="dp-bg">${art(s, "16:9")}</div><div class="dp-row"><div class="dp-po">${art(s, "2:3")}</div><div class="d-body"><div class="h-title">${esc(t)}</div>${meta}${ratings}${portrait ? "" : `<div class="d-cta">${cta}</div>${desc}<div class="d-acts">${acts}</div>`}</div></div>${portrait ? `<div class="d-body dp-more"><div class="d-cta">${cta}</div>${desc}<div class="d-acts">${acts}</div></div>` : ""}</section>`;
    if (b.detailStyle === "Centred") return `<section class="b-detail ds-centre ${portrait ? "is-portrait" : "is-landscape"}">${art(s, portrait ? "2:3" : "16:9", "d-art")}<div class="h-scrim-b"></div><div class="d-body"><span class="dc-eye">${b.type === "Series" ? "New episodes every Friday" : b.type === "Upcoming" ? "Coming 16 May" : "Now streaming"}</span><div class="h-title">${esc(t)}</div>${meta}<div class="d-cta">${cta}${iconBtn("plus", "glass", "lg")}</div>${desc}</div></section>`;
    return `<section class="b-detail ${portrait ? "is-portrait" : "is-landscape"}">${art(s, "16:9", "d-art")}<div class="h-scrim-b"></div>${portrait ? "" : '<div class="h-scrim-l"></div>'}<div class="d-body"><div class="h-title">${esc(t)}</div><div class="d-ratings"><span>${icon("star")} IMDb 8.4</span><span>${icon("thumb")} 92%</span><span class="pill">U/A 13+</span><span class="pill">4K</span><span class="pill">Dolby Atmos</span></div><div class="h-meta">${esc(sub)} · English, Hindi · ${b.type === "Series" ? "2 Seasons" : "2h 14m"}</div><div class="d-cta">${cta}</div><p class="h-desc">A gripping story of ambition and loyalty across three generations of a family that runs the city's oldest cinema.</p><div class="d-acts">${acts}</div></div></section>`;
  }
  function episodes(b) {
    const tabs = b.seasonTabs ? `<div class="ep-tabs"><span class="on">Season 1</span><span>Season 2</span><span>Extras</span></div>` : "";
    const EPN = ["The Arrival", "Old Debts", "Crossroads", "Night Market", "The Offer", "Homecoming"], mins = [42, 38, 45, 40, 44, 51];
    const chips = b.seasonTabs ? `<div class="ep-chips"><span class="on">Season 1</span><span>Season 2</span><span>Season 3</span></div>` : "", prog = (i) => (i === 0 ? '<span class="c-progress"><i style="width:60%"></i></span>' : "");
    if (b.epStyle === "Rows") return `<section class="b-episodes es-rows"><div class="rh"><h3>Episodes</h3><span class="rh-see">${b.count} episodes</span></div>${chips}${Array.from({ length: b.count }, (_, i) => `<div class="er"><div class="ep-art">${art(b.seed + i, "16:9")}<span class="c-play">${icon("play")}</span>${prog(i)}</div><div class="er-txt"><b>S1 E${i + 1} · ${esc(EPN[i % 6])}</b><span>${12 + i} Dec · ${mins[i % 6]}m</span></div><span class="er-dl">${icon("download")}</span></div>`).join("")}</section>`;
    if (b.epStyle === "Wide") return `<section class="b-episodes es-wide"><div class="rh"><h3>Episodes</h3></div>${chips}<div class="es-track">${Array.from({ length: b.count }, (_, i) => `<div class="ew"><div class="ep-art">${art(b.seed + i, "16:9")}<span class="ew-dur">${mins[i % 6]} min</span>${prog(i)}</div><b>${i + 1}. ${esc(EPN[i % 6])}</b><p>Things change fast when an old friend returns with a proposal nobody can refuse.</p></div>`).join("")}</div></section>`;
    if (b.epStyle === "Cards") return `<section class="b-episodes es-cards"><div class="rh"><h3>Episodes</h3></div>${tabs}<div class="es-track">${Array.from({ length: b.count }, (_, i) => `<div class="es-card"><div class="ep-art">${art(b.seed + i, "16:9")}<span class="es-n">E${i + 1}</span>${i === 0 ? '<span class="c-progress"><i style="width:60%"></i></span>' : ""}</div><b>${esc(EPN[i % 6])}</b><span>${mins[i % 6]}m · ${i === 0 ? "Continue watching" : "Drama"}</span></div>`).join("")}</div></section>`;
    if (b.epStyle === "Compact") return `<section class="b-episodes es-compact"><div class="rh"><h3>Episodes</h3></div>${tabs}${Array.from({ length: b.count }, (_, i) => `<div class="es-row${i === 0 ? " on" : ""}"><span class="es-num">${i + 1}</span><div class="es-txt"><b>${esc(EPN[i % 6])}</b><span>${mins[i % 6]}m${i === 0 ? " · 18m left" : ""}</span>${i === 0 ? '<span class="cw-bar sm"><i style="width:60%"></i></span>' : ""}</div>${icon(i === 0 ? "play" : "download")}</div>`).join("")}</section>`;
    return `<section class="b-episodes"><div class="rh"><h3>Episodes</h3></div>${tabs}${Array.from({ length: b.count }, (_, i) => `<div class="ep"><div class="ep-art">${art(b.seed + i, "16:9")}<span class="c-play">${icon("play")}</span>${i === 0 ? '<span class="c-progress"><i style="width:60%"></i></span>' : ""}</div><div class="ep-txt"><b>${i + 1}. ${esc(["The Arrival", "Old Debts", "Crossroads", "Night Market", "The Offer", "Homecoming"][i % 6])}</b><span>${[42, 38, 45, 40, 44, 51][i % 6]}m · ${i === 0 ? "Continue watching" : "Drama"}</span><p>Things change fast when an old friend returns with a proposal nobody can refuse.</p></div>${icon("download")}</div>`).join("")}</section>`;
  }
  // ------------------------------------------------------------------ video player
  // phones and tablets: inline (portrait) or full screen (landscape); web and TV: full screen
  function player(b, ctx) {
    const d = ctx.device, small = d === "mobile" || d === "tablet", portrait = small && ctx.orientation !== "landscape", tv = d === "tv";
    const ps = b.playerStyle || "Classic", live = ps === "Live", vertical = ps === "Vertical" && portrait, panel = ps === "Episodes";
    const [t, sub] = titleOf(b.seed, "16:9"), title = b.title || t, epLine = b.episode || (live ? "India vs Australia · 2nd ODI" : "S1 E3 · Crossroads");
    const pos = Math.max(0, Math.min(100, Number(b.progress) || 0)), playing = b.state !== "Paused", ctrls = b.controls !== false;
    const tm = (p) => { const tot = 2530, x = Math.round(tot * p / 100); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`; };
    const marks = live ? [18, 41, 63, 77].map((m) => `<i class="pk" style="left:${m}%"></i>`).join("") : "";
    const seek = `<div class="pl-seek">${live ? "" : `<span class="pl-t">${tm(pos)}</span>`}<div class="pl-bar"><i class="pl-buf" style="width:${Math.min(100, pos + 18)}%"></i><i class="pl-pos" style="width:${live ? 96 : pos}%"></i><b class="pl-knob" style="left:${live ? 96 : pos}%"></b>${marks}</div>${live ? `<span class="pl-golive"><i></i>LIVE</span>` : `<span class="pl-t">${tm(100)}</span>`}</div>`;
    const transport = `<div class="pl-mid">${live ? "" : `<span class="pl-skip">${icon("rew")}<small>10</small></span>`}<span class="pl-pp">${icon(playing ? "pause" : "play")}</span>${live ? "" : `<span class="pl-skip">${icon("fwd")}<small>10</small></span>`}</div>`;
    const top = `<div class="pl-top">${icon("chevronLeft", "pl-back")}<div class="pl-ttl"><b>${esc(title)}</b><span>${esc(epLine)}</span></div><div class="pl-ic">${tv ? "" : icon("cast")}${small ? "" : icon("pip")}${icon("settings")}</div></div>`;
    const row = `<div class="plr-row">${small ? `<span>${icon("hd")}Speed (1x)</span><span>${icon("lock")}Lock</span>` : `<span class="pl-pp-s">${icon(playing ? "pause" : "play")}</span>${live ? "" : `${icon("rew")}${icon("fwd")}`}${tv ? "" : icon("volume")}<span class="pl-time">${live ? "" : `${tm(pos)} / ${tm(100)}`}</span><span class="pl-sp"></span>`}${live ? "" : `<span>${icon("list")}Episodes</span>`}<span>${icon("sub")}Audio &amp; subtitles</span>${live ? "" : `<span>${icon("next")}Next episode</span>`}${small ? "" : icon("full")}</div>`;
    const subs = b.subtitles ? `<div class="pl-subs"><span>${live ? "And that's a magnificent shot over long-on!" : "I never said it would be easy. I said it would be worth it."}</span></div>` : "";
    const skip = b.skipIntro && !live ? `<span class="pl-skipintro">Skip intro</span>` : "";
    const [nt] = titleOf(b.seed + 1, "16:9");
    const upnext = b.upNext && !live ? `<div class="pl-next"><div class="pl-next-art">${art(b.seed + 1, "16:9")}<span class="c-progress"><i style="width:35%"></i></span></div><div><small>Next episode in 8s</small><b>S1 E4 · ${esc(nt)}</b></div></div>` : "";
    const bug = live ? `<div class="pl-bug"><span class="mc-live"><i></i>LIVE</span><b>IND 245/6</b><small>42.3 ov</small><span class="pl-bug-v">AUS 287/8</span></div>` : "";
    const art0 = art(b.seed, vertical ? "9:16" : "16:9", "pl-art");
    if (vertical) // portrait full-height video with actions down the side, like a shorts player
      return `<section class="b-player pp-vertical">${art0}<div class="pl-shade"></div>${ctrls ? `<div class="pl-top">${icon("chevronLeft", "pl-back")}<span class="pl-sp"></span>${icon("cast")}${icon("dots")}</div><div class="pl-side">${[["thumb", "12K"], ["plus", "My List"], ["share", "Share"], ["sub", "CC"]].map(([ic, l]) => `<span>${icon(ic)}<small>${l}</small></span>`).join("")}</div><div class="pl-vinfo"><b>${esc(title)}</b><span>${esc(epLine)}</span>${seek}</div>${playing ? "" : `<div class="pl-mid">${`<span class="pl-pp">${icon("play")}</span>`}</div>`}` : ""}${subs}</section>`;
    if (portrait) { // inline player at the top, details and up-next below
      const list = panel ? `<div class="pl-list"><div class="rh"><h3>Up next</h3></div>${[1, 2, 3].map((j) => { const [tt] = titleOf(b.seed + j, "16:9"); return `<div class="ep"><div class="ep-art">${art(b.seed + j, "16:9")}</div><div class="ep-txt"><b>${j + 3}. ${esc(tt)}</b><span>${[42, 38, 45][j - 1]}m</span></div>${icon("download")}</div>`; }).join("")}</div>` : "";
      const minimal = ps === "Minimal";
      return `<section class="b-player pp-inline ps-${ps.toLowerCase()}"><div class="pl-video">${art0}${ctrls ? `<div class="pl-shade"></div>${minimal ? "" : `<div class="pl-top">${icon("chevronDown", "pl-back")}<span class="pl-sp"></span>${icon("cast")}${icon("settings")}</div>`}${bug}${transport}<div class="pl-bot">${seek}${minimal ? "" : `<span class="pl-fs">${icon("full")}</span>`}</div>` : ""}${subs}${skip}</div><div class="pl-info"><b>${esc(title)}</b><span>${esc(epLine)}${live ? "" : " · 42m"}</span><div class="pl-acts">${[["download", "Download"], ["plus", "My List"], ["share", "Share"], [live ? "trophy" : "list", live ? "Scorecard" : "Episodes"]].map(([ic, l]) => `<span>${icon(ic)}<small>${l}</small></span>`).join("")}</div></div>${list}${upnext ? `<div class="pl-info">${upnext}</div>` : ""}</section>`;
    }
    // full screen: landscape phones and tablets, web and TV
    const side = panel ? `<aside class="pl-panel"><b>Episodes</b><div class="ep-tabs"><span class="on">Season 1</span><span>Season 2</span></div>${[0, 1, 2, 3, 4].map((j) => { const [tt] = titleOf(b.seed + j, "16:9"); return `<div class="pl-pe${j === 2 ? " on" : ""}"><div class="pl-pe-art">${art(b.seed + j, "16:9")}${j === 2 ? '<span class="c-progress"><i style="width:30%"></i></span>' : ""}</div><div><b>${j + 1}. ${esc(tt)}</b><span>${[42, 38, 45, 40, 44][j]}m</span></div></div>`; }).join("")}</aside>` : "";
    const minimal = ps === "Minimal";
    return `<section class="b-player pp-full ps-${ps.toLowerCase()}${tv ? " is-tv" : ""}">${art0}${ctrls ? `<div class="pl-shade"></div>${top}${bug}${small || minimal ? transport : ""}<div class="pl-bot">${seek}${minimal ? "" : row}</div>${side}` : ""}${subs}${skip}${upnext}${tv && ctrls ? `<span class="pl-hint">${icon("chevronDown")}More episodes</span>` : ""}</section>`;
  }

  function plans(b, ctx) {
    const P2 = [["Mobile", "₹149", "/3 months", ["1 mobile screen", "HD (720p)", "With ads"]], ["Premium", "₹399", "/month", ["4 screens · TV & web", "4K + Dolby Atmos", "Ad-free", "Downloads"]], ["Super", "₹899", "/year", ["2 screens", "Full HD", "With ads", "Live sports"]]];
    const list = P2.slice(0, b.count);
    if (b.style === "Table") { // comparison table: plans as columns, features as rows
      const feats = [["Price", (x) => `<b>${x[1]}</b><small>${x[2]}</small>`], ["Screens", (x, i) => ["1", "4", "2"][i]], ["Video quality", (x, i) => ["720p", "4K", "1080p"][i]], ["Ads", (x, i) => (i === 1 ? icon("check") : "With ads")], ["Downloads", (x, i) => (i === 0 ? "—" : icon("check"))], ["Live sports", (x, i) => (i === 2 || i === 1 ? icon("check") : "—")]];
      return `<section class="b-plans st-table" style="--n:${list.length}"><div class="pt-grid"><span></span>${list.map((x, i) => `<b class="pt-h${i === b.highlight ? " on" : ""}">${x[0]}</b>`).join("")}${feats.map(([f, fn]) => `<span class="pt-f">${f}</span>${list.map((x, i) => `<span class="pt-c${i === b.highlight ? " on" : ""}">${fn(x, i)}</span>`).join("")}`).join("")}</div><div class="pl-pay">${btn("Continue with " + (list[b.highlight] || list[0])[0], "primary", null, "lg")}</div></section>`;
    }
    if (b.style === "List") return `<section class="b-plans st-list">${list.map(([n, p, per, f], i) => `<div class="pl-row${i === b.highlight ? " on" : ""}"><span class="pl-radio"></span><div><b>${n}</b><span>${f.slice(0, 2).join(" · ")}</span></div><div class="pl-price"><b>${p}</b><span>${per}</span></div></div>`).join("")}<div class="pl-pay">${btn("Continue", "primary", null, "lg")}</div></section>`;
    return `<section class="b-plans st-tier">${list.map(([n, p, per, f], i) => `<div class="pl-tier${i === b.highlight ? " on" : ""}">${i === b.highlight ? '<span class="pl-ribbon">MOST POPULAR</span>' : ""}<b class="pl-name">${n}</b><div class="pl-price"><b>${p}</b><span>${per}</span></div><ul>${f.map((x) => `<li>${icon("check")}${esc(x)}</li>`).join("")}</ul>${btn(i === b.highlight ? "Subscribe" : "Choose", i === b.highlight ? "primary" : "secondary", null)}</div>`).join("")}</section>`;
  }


  // ------------------------------------------------------------------ text, forms, lists, account and onboarding
  const lines = (txt) => String(txt || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("|").map((x) => x.trim()));
  const ICON_GUESS = [[/account|profile|name|user/, "user"], [/subscri|plan|premium|billing/, "crown"], [/payment|card|purchase|transaction/, "card"], [/notif|alert|remind/, "bell"], [/download/, "download"], [/language|region|country/, "globe"], [/subtitle|caption|audio/, "sub"], [/quality|stream|hd|resolution/, "hd"], [/password|pin|lock|parental|security/, "lock"], [/kid|child|parent/, "child"], [/privacy|terms|legal|policy/, "shield"], [/help|support|faq|contact/, "help"], [/theme|dark|appearance|display/, "moon"], [/device|tv|cast|screen/, "tv"], [/wi-?fi|data|network|cellular/, "wifi"], [/sign out|log ?out/, "logout"], [/about|version|info/, "info"], [/mail|email/, "mail"], [/phone|mobile/, "phone"], [/watch|history|continue/, "play"], [/list|watchlist|saved/, "list"], [/delete|remove|clear/, "trash"]];
  const guessIcon = (t) => (ICON_GUESS.find(([re]) => re.test(t.toLowerCase())) || [0, "settings"])[1];

  function heading(b) {
    return `<section class="b-heading a-${(b.align || "Left").toLowerCase()} sz-${(b.size || "Large").toLowerCase()}">${b.eyebrow ? `<span class="hd-eyebrow">${esc(b.eyebrow)}</span>` : ""}<h1>${esc(b.title)}</h1>${b.subtitle ? `<p>${esc(b.subtitle)}</p>` : ""}</section>`;
  }

  function fieldKind(label) {
    const l = label.toLowerCase();
    if (/otp|code|verification/.test(l)) return "otp";
    if (/password|pin/.test(l)) return "password";
    if (/phone|mobile/.test(l)) return "phone";
    if (/e-?mail/.test(l)) return "email";
    if (/date|birth|dob/.test(l)) return "date";
    if (/country|language|gender|state|select|choose/.test(l)) return "select";
    if (/search/.test(l)) return "search";
    if (/message|comment|feedback|about|bio/.test(l)) return "area";
    return "text";
  }
  function textField(label, ph, i, b) {
    const kind = fieldKind(label), st = i === 0 ? b.state : "Default", filled = b.values === "Filled" || st === "Filled" || st === "Error";
    const val = filled ? (ph || label) : "";
    const lab = b.labels === "Hidden" ? "" : b.labels === "Inside" ? "" : `<label class="tf-label">${esc(label)}</label>`;
    if (kind === "otp") return `<div class="tf tf-otp st-${st.toLowerCase()}">${lab}<div class="otp">${[...Array(6)].map((_, k) => `<span class="${filled && k < 4 ? "f" : ""}${st === "Focused" && k === (filled ? 4 : 0) ? " cur" : ""}">${filled && k < 4 ? "•" : ""}</span>`).join("")}</div>${b.helper && i === 0 ? `<small class="tf-help">Didn't get it? <b>Resend in 0:28</b></small>` : ""}</div>`;
    const lead = kind === "search" ? icon("search") : kind === "phone" ? `<span class="tf-prefix">+91 ▾</span>` : kind === "email" && b.icons ? icon("mail") : kind === "password" && b.icons ? icon("lock") : "";
    const trail = kind === "password" ? icon("eye") : kind === "select" ? icon("chevronDown") : kind === "date" ? icon("calendar") : st === "Error" ? `<span class="tf-err-ic">!</span>` : "";
    const shown = kind === "password" && val ? "••••••••••" : val;
    const inside = b.labels === "Inside" ? `<span class="tf-float${shown ? " up" : ""}">${esc(label)}</span>` : "";
    const msg = st === "Error" ? `<small class="tf-help err">${esc(kind === "email" ? "Enter a valid email address" : kind === "password" ? "Password must have at least 8 characters" : kind === "phone" ? "Enter a 10-digit mobile number" : "This field is required")}</small>` : b.helper && i === 0 ? `<small class="tf-help">${esc(kind === "password" ? "At least 8 characters, with a number" : kind === "phone" ? "We'll send you a one-time code" : "We'll never share it")}</small>` : "";
    return `<div class="tf st-${st.toLowerCase()} k-${kind}">${lab}<div class="tf-box${kind === "area" ? " area" : ""}">${lead}<span class="tf-in">${inside}${shown ? `<span class="tf-val">${esc(shown)}</span>` : b.labels === "Inside" ? "" : `<span class="tf-ph">${esc(ph || label)}</span>`}${st === "Focused" ? '<i class="caret"></i>' : ""}</span>${trail}</div>${msg}</div>`;
  }
  // ready-made field types: mobile number only, OTP verification, parental PIN
  const FORM_DEFAULTS = { button: "Sign in", link: "Forgot password?", secondary: "New here? Create an account" };
  const KIND_DEFAULTS = { "Mobile number": { button: "Get OTP", link: "", secondary: "Use email instead" }, "OTP verification": { button: "Verify", link: "", secondary: "Change number" }, "Parental PIN": { button: "", link: "Forgot PIN?", secondary: "" } };
  function keypad() { return `<div class="kp">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((d) => `<span class="${d ? "" : "kp-x"}">${d === "⌫" ? icon("chevronLeft") : d}</span>`).join("")}</div>`; }
  function specialForm(b, ctx) {
    const kind = b.fieldType, kd = KIND_DEFAULTS[kind] || {};
    const pick = (k) => (b[k] === undefined || b[k] === FORM_DEFAULTS[k] ? kd[k] : b[k]); // the generic sign-in defaults give way to this type's own
    const st = b.state || "Default", filled = b.values === "Filled" || st === "Filled" || st === "Error", err = st === "Error";
    const button = pick("button"), link = pick("link"), secondary = pick("secondary");
    let field = "";
    if (kind === "Mobile number") {
      const help = err ? `<small class="tf-help err">Enter a 10-digit mobile number</small>` : b.helper ? `<small class="tf-help">We'll send a 6-digit code by SMS.</small>` : "";
      field = `<div class="tf st-${st.toLowerCase()} k-phone">${b.labels === "Hidden" ? "" : `<label class="tf-label">Mobile number</label>`}<div class="tf-box mob"><span class="mob-cc"><b>IN</b>+91${icon("chevronDown")}</span><span class="mob-sep"></span><span class="tf-in">${filled ? `<span class="tf-val">98765 43210</span>` : `<span class="tf-ph">Enter mobile number</span>`}${st === "Focused" ? '<i class="tf-cur"></i>' : ""}</span>${err ? `<span class="tf-err-ic">!</span>` : ""}</div>${help}</div>`;
    } else {
      const pin = kind === "Parental PIN", n = pin ? 4 : Number(b.digits) || 6, typed = filled ? (pin ? 4 : Math.min(4, n)) : 0, code = "4829";
      const boxes = Array.from({ length: n }, (_, k) => `<span class="${k < typed ? "f" : ""}${st === "Focused" && k === Math.min(typed, n - 1) ? " cur" : ""}">${k < typed ? (pin ? "•" : code[k]) : ""}</span>`).join("");
      const msg = err ? `<small class="tf-help err">${pin ? "Wrong PIN. 2 tries left." : "That code isn't right. Check it and try again."}</small>` : !pin && b.resend !== false ? `<small class="tf-help otp-resend">Didn't get it? <b>Resend in 00:24</b></small>` : b.helper && pin ? `<small class="tf-help">Ask the account owner for the PIN.</small>` : "";
      field = `${pin ? `<div class="pin-ic">${icon("lock")}</div>` : ""}<div class="tf tf-otp st-${st.toLowerCase()} ${pin ? "is-pin" : ""}">${b.labels === "Hidden" || pin ? "" : `<label class="tf-label">Verification code</label>`}<div class="otp" style="--n:${n}">${boxes}</div>${msg}</div>${b.keypad ? keypad() : ""}`;
    }
    const social = kind === "Mobile number" && b.social ? `<div class="f-or"><span>or</span></div><div class="f-social">${btn("Continue with Google", "secondary", null, "lg")}${btn("Continue with Apple", "secondary", null, "lg")}</div>` : "";
    return `<section class="b-form fs-${(b.style || "Outlined").toLowerCase()} fk-${kind.toLowerCase().replace(/ /g, "-")}">${field}${link ? `<div class="f-link"><span>${esc(link)}</span></div>` : ""}${b.check && kind === "Mobile number" ? `<label class="f-check"><span class="cb on">${icon("check")}</span>${esc(b.check)}</label>` : ""}${button ? `<div class="f-cta">${btn(button, "primary", null, "lg")}</div>` : ""}${secondary ? `<div class="f-alt">${esc(secondary)}</div>` : ""}${social}${b.terms && kind === "Mobile number" ? `<p class="f-terms">By continuing, you agree to our <b>Terms of Use</b> and <b>Privacy Policy</b>.</p>` : ""}</section>`;
  }
  function form(b, ctx) {
    if (b.fieldType && b.fieldType !== "Custom") return specialForm(b, ctx);
    const fs = lines(b.fields);
    const social = b.social ? `<div class="f-or"><span>or</span></div><div class="f-social">${btn("Continue with Google", "secondary", null, "lg")}${btn("Continue with Apple", "secondary", null, "lg")}</div>` : "";
    return `<section class="b-form fs-${(b.style || "Outlined").toLowerCase()}">${fs.map(([l, ph], i) => textField(l, ph, i, b)).join("")}${b.link ? `<div class="f-link"><span>${esc(b.link)}</span></div>` : ""}${b.check ? `<label class="f-check"><span class="cb on">${icon("check")}</span>${esc(b.check)}</label>` : ""}${b.button ? `<div class="f-cta">${btn(b.button, "primary", null, "lg")}</div>` : ""}${b.secondary ? `<div class="f-alt">${esc(b.secondary)}</div>` : ""}${social}${b.terms ? `<p class="f-terms">By continuing, you agree to our <b>Terms of Use</b> and <b>Privacy Policy</b>.</p>` : ""}</section>`;
  }

  function list(b, ctx) {
    const it = lines(b.items), lead = b.leading || "Icon", trail = b.trailing || "Chevron";
    const rows = it.map(([t, sub, val], i) => {
      let L = "";
      if (lead === "Icon") L = `<span class="li-ic">${icon(guessIcon(t))}</span>`;
      else if (lead === "Avatar") L = `<span class="li-av" style="background:linear-gradient(135deg,${PAL[(b.seed + i) % PAL.length][0]},${PAL[(b.seed + i) % PAL.length][1]})">${esc(t.charAt(0))}</span>`;
      else if (lead === "Thumbnail") L = `<span class="li-th">${art(b.seed + i, "16:9")}</span>`;
      else if (lead === "Poster") L = `<span class="li-po">${art(b.seed + i, "2:3")}</span>`;
      let T = "";
      const on = val ? /^(on|yes|true|1)$/i.test(val) : i % 3 !== 2;
      if (trail === "Chevron") T = `${val ? `<span class="li-val">${esc(val)}</span>` : ""}${icon("chevron", "li-chev")}`;
      else if (trail === "Toggle") T = `<span class="q-sw${on ? " on" : ""}"><i></i></span>`;
      else if (trail === "Value") T = `<span class="li-val">${esc(val || "")}</span>`;
      else if (trail === "Checkbox") T = `<span class="cb${on ? " on" : ""}">${on ? icon("check") : ""}</span>`;
      else if (trail === "Radio") T = `<span class="rb${i === 0 ? " on" : ""}"></span>`;
      else if (trail === "Download") T = `<span class="li-dl">${i === 1 ? `<i style="--p:${62}%"></i>` : icon(i === 0 ? "check" : "download")}</span>`;
      else if (trail === "More") T = icon("dots", "li-chev");
      const danger = /sign out|log ?out|delete/i.test(t) ? " danger" : "";
      return `<div class="li${danger}">${L}<div class="li-txt"><b>${esc(t)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</div>${T}</div>`;
    }).join("");
    return `<section class="b-list ls-${(b.style || "Grouped").toLowerCase()}">${b.header ? `<div class="ls-h">${esc(b.header)}</div>` : ""}<div class="ls-body">${rows}</div>${b.footer ? `<div class="ls-f">${esc(b.footer)}</div>` : ""}</section>`;
  }

  function profile(b) {
    const im = CUR && pickImg(CUR, 0, "1:1");
    const av = im ? `<span class="pf-av" style="background-image:url('${im.url}')"></span>` : `<span class="pf-av">${esc((b.name || "A").trim().charAt(0))}</span>`;
    const plan = b.plan ? `<span class="pf-plan">${icon("crown")}${esc(b.plan)}</span>` : "";
    return `<section class="b-profile pl-${(b.layout || "Row").toLowerCase()}">${av}<div class="pf-txt"><b>${esc(b.name)}</b><span>${esc(b.detail)}</span>${plan}</div>${b.edit ? (b.layout === "Centred" ? btn("Edit profile", "secondary", "edit", "sm") : iconBtn("edit", "glass")) : ""}</section>`;
  }

  function onboarding(b, ctx) {
    const dots = b.dots > 1 ? `<div class="ob-dots">${Array.from({ length: b.dots }, (_, k) => `<i class="${k === (b.active || 0) ? "on" : ""}"></i>`).join("")}</div>` : "";
    const acts = `<div class="ob-acts">${b.primary ? btn(b.primary, "primary", null, "lg") : ""}${b.secondary ? btn(b.secondary, b.layout === "Full bleed" || b.layout === "Poster wall" ? "glass" : "secondary", null, "lg") : ""}</div>`;
    const top = `<div class="ob-top">${logo(ctx.brand)}${b.skip ? `<span class="ob-skip">Skip</span>` : ""}</div>`;
    const text = `<div class="ob-text"><h1>${esc(b.title)}</h1>${b.body ? `<p>${esc(b.body)}</p>` : ""}</div>`;
    let visual = "";
    if (b.layout === "Poster wall") visual = `<div class="ob-wall">${Array.from({ length: ctx.device === "mobile" ? 20 : 36 }, (_, k) => `<div class="ob-wp">${art(b.seed + k, "2:3")}</div>`).join("")}</div><div class="ob-scrim"></div>`;
    else if (b.layout === "Full bleed") visual = `${art(b.seed, ctx.device === "mobile" || ctx.orientation === "portrait" ? "2:3" : "16:9", "ob-full")}<div class="ob-scrim"></div>`;
    else if (b.layout === "Benefits") { // value list: what you get, with icons
      const bens = [["download", "Download and watch offline"], ["tv", "Watch on TV, web and mobile"], ["live", "Live sports and news"], ["kids", "Safe profiles for kids"]];
      return `<section class="b-onboard ob-benefits">${top}<div class="ob-body"><div class="ob-badge">${icon("flame")}</div>${text}<ul class="ob-list">${bens.map(([ic, t]) => `<li><span>${icon(ic)}</span>${esc(t)}</li>`).join("")}</ul>${acts}</div></section>`;
    }
    else if (b.layout === "Split") { // artwork on one side, text on the other (stacked on phones)
      return `<section class="b-onboard ob-split"><div class="obs-art">${art(b.seed, "16:9")}<div class="obs-fade"></div></div>${top}<div class="ob-body">${text}${dots}${acts}</div></section>`;
    }
    else if (b.layout === "Illustration") visual = `<div class="ob-ill"><div class="ob-orb" style="--a:${palOf(b.seed)[0]};--b:${palOf(b.seed)[1]}"></div>${icon(["play", "download", "tv", "crown", "kids"][b.seed % 5], "ob-ic")}</div>`;
    else visual = `<div class="ob-img">${art(b.seed, "3:4")}<div class="ob-fade"></div></div>`;
    return `<section class="b-onboard ob-${b.layout.toLowerCase().replace(/ /g, "-")}">${visual}${top}<div class="ob-body">${text}${dots}${acts}</div></section>`;
  }

  function choices(b, ctx) {
    const it = lines(b.items).map((x) => x[0]), n = Number(b.selected) || 0, st = b.style || "Chips", cs = b.choiceStyle || "Standard";
    const ck = `<span class="ch-ck">${icon("check")}</span>`;
    if (cs === "Checklist") { // one option per row with a check circle; profiles become a list with a chevron
      if (st === "Avatars") return `<section class="b-choices cs-rows">${it.map((t, i) => `<div class="ch-row"><span class="ch-mini" style="background:linear-gradient(135deg,${palOf(b.seed + i)[0]},${palOf(b.seed + i)[1]})">${/kid/i.test(t) ? icon("kids") : esc(t.charAt(0))}</span><b>${esc(t)}</b>${icon("chevron")}</div>`).join("")}${b.add ? `<div class="ch-row add"><span class="ch-mini">${icon("plus")}</span><b>Add profile</b></div>` : ""}</section>`;
      return `<section class="b-choices cs-rows">${it.map((t, i) => `<div class="ch-row${i < n ? " on" : ""}"><b>${esc(t)}</b><span class="ch-radio">${i < n ? icon("check") : ""}</span></div>`).join("")}</section>`;
    }
    if (cs === "Image tiles") { // square image tiles (genre images where the names match); profiles become rounded squares
      if (st === "Avatars") return `<section class="b-choices cs-avatars cs-sq">${it.map((t, i) => `<div class="ch-av${i === 0 && n ? " on" : ""}"><span style="background:linear-gradient(135deg,${palOf(b.seed + i)[0]},${palOf(b.seed + i)[1]})">${/kid/i.test(t) ? icon("kids") : esc(t.charAt(0))}</span><b>${esc(t)}</b></div>`).join("")}${b.add ? `<div class="ch-av add"><span>${icon("plus")}</span><b>Add profile</b></div>` : ""}</section>`;
      return `<section class="b-choices cs-imgtiles" style="--cols:${ctx.device === "mobile" ? 3 : ctx.device === "tablet" ? 4 : 6}">${it.map((t, i) => `<div class="ch-img${i < n ? " on" : ""}">${genreArt(t, b.seed + i, "1:1")}<b>${esc(t)}</b>${i < n ? ck : ""}</div>`).join("")}</section>`;
    }
    if (cs === "Outlined") { // quiet outlines; the selected options fill with the brand colour
      if (st === "Avatars") return `<section class="b-choices cs-avatars cs-ring">${it.map((t, i) => `<div class="ch-av${i === 0 ? " on" : ""}"><span style="background:linear-gradient(135deg,${palOf(b.seed + i)[0]},${palOf(b.seed + i)[1]})">${/kid/i.test(t) ? icon("kids") : esc(t.charAt(0))}</span><b>${esc(t)}</b></div>`).join("")}${b.add ? `<div class="ch-av add"><span>${icon("plus")}</span><b>Add profile</b></div>` : ""}</section>`;
      return `<section class="b-choices cs-outline" style="--cols:${st === "Chips" ? "auto" : b.columns || 2}">${it.map((t, i) => `<span class="ch-ol${i < n ? " on" : ""}">${i < n ? icon("check") : icon("plus")}${esc(t)}</span>`).join("")}</section>`;
    }
    if (st === "Avatars") return `<section class="b-choices cs-avatars">${it.map((t, i) => `<div class="ch-av${i === 0 && n ? " on" : ""}"><span style="background:linear-gradient(135deg,${palOf(b.seed + i)[0]},${palOf(b.seed + i)[1]})">${/kid/i.test(t) ? icon("kids") : esc(t.charAt(0))}</span><b>${esc(t)}</b>${/kid/i.test(t) ? "" : ""}</div>`).join("")}${b.add ? `<div class="ch-av add"><span>${icon("plus")}</span><b>Add profile</b></div>` : ""}</section>`;
    if (st === "Posters") return `<section class="b-choices cs-posters" style="--cols:${b.columns || 3}">${it.map((t, i) => `<div class="ch-po${i < n ? " on" : ""}">${art(b.seed + i, "2:3")}${i < n ? `<span class="ch-ck">${icon("check")}</span>` : ""}<b>${esc(t)}</b></div>`).join("")}</section>`;
    if (st === "Tiles") return `<section class="b-choices cs-tiles" style="--cols:${b.columns || 2}">${it.map((t, i) => `<div class="ch-tile${i < n ? " on" : ""}" style="--a:${palOf(b.seed + i)[0]};--b:${palOf(b.seed + i)[1]}"><b>${esc(t)}</b>${i < n ? `<span class="ch-ck">${icon("check")}</span>` : ""}</div>`).join("")}</section>`;
    return `<section class="b-choices cs-chips">${it.map((t, i) => `<span class="q-chip${i < n ? " on" : ""}">${i < n ? icon("check") : ""}${esc(t)}</span>`).join("")}</section>`;
  }

  function buttons(b) {
    const items = [b.primary && btn(b.primary, b.danger ? "danger" : "primary", null, "lg"), b.secondary && btn(b.secondary, "secondary", null, "lg"), b.link && `<span class="bt-link">${esc(b.link)}</span>`].filter(Boolean).join("");
    return `<section class="b-buttons bl-${(b.layout || "Stacked").toLowerCase().replace(/ /g, "-")} ba-${(b.align || "Centre").toLowerCase()}">${items}</section>`;
  }
  // ------------------------------------------------------------------ title details (Figma: Details Screen V1–V5, Sports, Reality)
  // Pre-Playback Banner presets (OTT-Pre-Playback-Banners): id, group, tone, message, action, action label
  const BANNERS = [["B000", "Offer", "Gradient", "Subscribe now and get 50% off Premium", "Link", "Subscribe"], ["B101", "Sponsorship", "Gradient", "Presented by ABC Partner", "Logo", ""], ["B102", "Sponsorship", "Gradient", "This movie is powered by Samsung", "Logo", ""], ["B103", "Sponsorship", "Gradient", "Streaming Partner - Airtel", "Link", "Learn More"], ["B104", "Sponsorship", "Gradient", "Official Entertainment Partner - CRED", "Link", "Explore"], ["B105", "Sponsorship", "Gradient", "Enjoy this movie with Coca-Cola", "Logo", ""], ["B106", "Sponsorship", "Gradient", "Exclusive rewards from Swiggy", "Link", "Claim Now"], ["B107", "Sponsorship", "Gradient", "Order snacks for your movie night", "Link", "Order Now"], ["B108", "Sponsorship", "Gradient", "Watch & win exciting rewards", "Link", "Participate"], ["B201", "Premium", "Subtle", "Enjoy uninterrupted, ad-free streaming", "Check", ""], ["B202", "Premium", "Subtle", "Included with your Premium membership", "Check", ""], ["B203", "Premium", "Subtle", "Experience cinema in 4K Ultra HD", "Badge", "4K"], ["B204", "Premium", "Subtle", "Experience immersive Dolby Atmos sound", "Logo", "DOLBY"], ["B205", "Premium", "Subtle", "Early access exclusively for Premium members", "Icon", "crown"], ["B206", "Premium", "Subtle", "Your Premium benefits are active", "Link", "View Benefits"], ["B207", "Premium", "Subtle", "Enjoy the extended director's cut", "Link", "Explore"], ["B208", "Premium", "Subtle", "Available to watch offline", "Link", "Download"], ["B301", "For you", "Subtle", "98% match based on your interests", "Link", "Why This?"], ["B302", "For you", "Subtle", "Because you watched {p}", "Link", "View More"], ["B303", "For you", "Subtle", "From one of your favourite actors", "Link", "Explore"], ["B304", "For you", "Subtle", "A top pick for you this weekend", "Link", "View Picks"], ["B305", "For you", "Subtle", "You added this to your watchlist", "Link", "View List"], ["B306", "For you", "Subtle", "Recommended based on your viewing history", "Link", "View Details"], ["B307", "For you", "Subtle", "Your next favourite action thriller", "Link", "Explore"], ["B308", "For you", "Subtle", "Pick up where you left off on TV", "Link", "Resume"], ["B401", "Social proof", "Subtle", "🔥 #1 Movie in India Today", "Link", "View Top 10"], ["B402", "Social proof", "Subtle", "Trending in Hyderabad", "Link", "Explore"], ["B403", "Social proof", "Subtle", "2.4M people watched this week", "Icon", "trend"], ["B404", "Social proof", "Subtle", "94% of viewers liked this movie", "Link", "View Ratings"], ["B405", "Social proof", "Subtle", "Most watched movie this weekend", "Link", "Explore"], ["B406", "Social proof", "Subtle", "Trending across 18 countries", "Link", "View Trends"], ["B407", "Social proof", "Subtle", "Winner of 5 prestigious awards", "Link", "View Awards"], ["B408", "Social proof", "Subtle", "One of the most rewatched movies", "Link", "Explore"], ["B501", "Viewing", "Neutral", "Watch in your preferred language", "Link", "Telugu"], ["B502", "Viewing", "Neutral", "Available in 5 audio languages", "Link", "Change"], ["B503", "Viewing", "Neutral", "English subtitles are enabled", "Link", "Manage"], ["B504", "Viewing", "Neutral", "Watch now and finish by 10:45 PM", "Icon", "clock"], ["B505", "Viewing", "Neutral", "Your TV is nearby", "Link", "Connect"], ["B506", "Viewing", "Neutral", "Continue watching on a bigger screen", "Link", "Cast"], ["B507", "Viewing", "Neutral", "Currently streaming on mobile data", "Link", "Manage"], ["B508", "Viewing", "Neutral", "Enjoy this movie in the highest quality", "Link", "Settings"], ["B509", "Viewing", "Neutral", "Headphones recommended for best experience", "Icon", "headphones"], ["B510", "Viewing", "Neutral", "Downloaded and ready to watch offline", "Check", ""], ["B601", "Discovery", "Neutral", "Previously on {t}", "Link", "Watch Recap"], ["B602", "Discovery", "Neutral", "Missed the first part?", "Link", "Watch Part 1"], ["B603", "Discovery", "Neutral", "Part 2 of the {t} Collection", "Link", "View Collection"], ["B604", "Discovery", "Neutral", "Includes a post-credit scene", "Icon", "info"], ["B605", "Discovery", "Neutral", "Extended version with 20 extra minutes", "Link", "View Details"], ["B606", "Discovery", "Neutral", "Based on a true story", "Link", "Learn More"], ["B607", "Discovery", "Neutral", "New episodes every Friday", "Link", "Set Reminder"], ["B608", "Discovery", "Neutral", "This movie contains intense violence", "Link", "View Advisory"], ["B701", "Urgency", "Warning", "Leaving the platform in 3 days", "Link", "Set Reminder"], ["B702", "Urgency", "Warning", "Last chance to watch this weekend", "Icon", "clock"], ["B703", "Urgency", "Warning", "Available until 31 December", "Link", "View Details"], ["B704", "Urgency", "Warning", "Your rental expires in 12 hours", "Link", "View Details"], ["B705", "Urgency", "Warning", "Watch before your download expires", "Link", "Renew"], ["B706", "Urgency", "Warning", "Exclusive premiere available now", "Badge", "PREMIERE"], ["B707", "Urgency", "Warning", "Newly added to your subscription", "Badge", "NEW"], ["B708", "Urgency", "Warning", "Next episode releases tomorrow", "Link", "Remind Me"], ["B801", "Rewards", "Gradient", "Watch this movie and earn 100 points", "Link", "View Rewards"], ["B802", "Rewards", "Gradient", "Complete your weekend watch challenge", "Link", "View Progress"], ["B803", "Rewards", "Gradient", "Just one movie away from your next badge", "Link", "View Badge"], ["B804", "Rewards", "Gradient", "Watch together with friends", "Link", "Start Party"], ["B805", "Rewards", "Gradient", "Unlock exclusive wallpapers after watching", "Link", "Preview"], ["B806", "Rewards", "Gradient", "Complete this series to earn rewards", "Link", "View Details"], ["B807", "Rewards", "Gradient", "Join the live audience conversation", "Link", "Join Chat"], ["B808", "Rewards", "Gradient", "Vote for your favourite character", "Link", "Vote Now"], ["B901", "AI", "Subtle", "Refresh your memory before watching", "Link", "AI Recap"], ["B902", "AI", "Subtle", "Looking for a particular scene?", "Link", "Find Scene"], ["B903", "AI", "Subtle", "Get a spoiler-free summary", "Link", "Ask AI"], ["B904", "AI", "Subtle", "Forgot where you left off?", "Link", "Smart Recap"], ["B905", "AI", "Subtle", "Discover the characters before watching", "Link", "Meet Them"], ["B906", "AI", "Subtle", "Understand the story so far", "Link", "View Timeline"], ["B907", "AI", "Subtle", "Short on time? Watch key moments", "Link", "Highlights"], ["B908", "AI", "Subtle", "Find out if this movie suits your mood", "Link", "Check Now"]].map(([id, group, tone, msg, act, label]) => ({ id, group, tone, msg, act, label }));
  // Detail Card Row presets (OTT-Movie-Detail-Cards): id, category, title, action
  const DCARDS = [["O01", "Offer", "Get 50% off Premium", "Subscribe"], ["O02", "Offer", "Rent in HD for 48 hours", "Rent"], ["O03", "Offer", "Free for 7 days with a Premium trial", "Start trial"], ["O04", "Offer", "Save 30% with the annual plan", "View plans"], ["D01", "Discovery", "Explore the {t} Universe", "View Collection"], ["D02", "Discovery", "More From This Director", "Explore"], ["D03", "Discovery", "If You Like This Movie", "View Similar"], ["D04", "Discovery", "Complete the Franchise", "2 Movies"], ["D05", "Discovery", "From the Same Creators", "Explore"], ["D06", "Discovery", "Popular Scenes from This Movie", "Watch"], ["D07", "Discovery", "Explore Related Content", "View All"], ["D08", "Discovery", "The Making of {t}", "Watch Now"], ["E01", "Engagement", "How Well Do You Know {t}?", "Take Quiz"], ["E02", "Engagement", "Who's Your Favourite Character?", "Vote Now"], ["E03", "Engagement", "Join the Fan Community", "Explore"], ["E04", "Engagement", "What Are People Saying?", "Read Reviews"], ["E05", "Engagement", "Share Your Favourite Scene", "Create Clip"], ["E06", "Engagement", "Predict What Happens Next", "Participate"], ["E07", "Engagement", "Test Your Movie Knowledge", "Play Now"], ["E08", "Engagement", "Discover Fan Theories", "Explore"], ["A01", "AI", "Ask Anything About This Movie", "Ask AI"], ["A02", "AI", "Find a Scene You Remember", "Search Moments"], ["A03", "AI", "Get a Spoiler-Free Summary", "Summarise"], ["A04", "AI", "Is This Movie for You?", "Find Out"], ["A05", "AI", "Meet the Characters", "Explore"], ["A06", "AI", "Understand the Storyline", "View Timeline"], ["A07", "AI", "Explore the Movie in 60 Seconds", "Quick Recap"], ["A08", "AI", "Why We Recommend This", "View Insights"], ["U01", "Utility", "Available in Your Language", "Change Audio"], ["U02", "Utility", "Watch Offline, Anytime", "Download"], ["U03", "Utility", "Watch Together", "Start Party"], ["U04", "Utility", "Continue on Your TV", "Connect TV"], ["U05", "Utility", "Plan Your Movie Night", "Set Reminder"], ["U06", "Utility", "Check Content Warnings", "View Details"], ["U07", "Utility", "Explore Accessibility Options", "View Options"], ["U08", "Utility", "Watch in Your Preferred Quality", "View Formats"], ["B01", "Bonus", "Beyond the Movie", "Explore Extras"], ["B02", "Bonus", "Inside {t}", "Watch Exclusive"], ["B03", "Bonus", "Deleted & Unseen Scenes", "Watch Now"], ["B04", "Bonus", "Exclusive Cast Interviews", "Explore"], ["B05", "Bonus", "Discover Filming Locations", "View Locations"], ["B06", "Bonus", "Iconic Dialogues", "Listen Now"], ["B07", "Bonus", "Movie Trivia & Easter Eggs", "Discover"], ["B08", "Bonus", "From Script to Screen", "Explore"], ["B09", "Bonus", "Discover Character Backstories", "View Stories"], ["B10", "Bonus", "Awards & Recognition", "View All"]].map(([id, cat, title, cta]) => ({ id, cat, title, cta }));
  const PROOF = {
    Rating: ["star", "4.8 from 12.4k viewers", "Rate it"], Trending: ["flame", "#2 in India today", "Top 10"], Trailer: ["play", "Trailer · 2.1M views", "Watch"],
    Liked: ["thumb", "94% of viewers liked this", "Reviews"], "Watch party": ["users", "3 friends are watching now", "Join"], Match: ["sparkle", "98% match for you", "Why?"],
    Reviews: ["edit", "1.2k reviews · 4.6 average", "Read"], Moments: ["shorts", "12 key moments to catch up on", "Watch"],
  };
  const CAT = { Offer: ["crown", "Offer"], Discovery: ["compass", "Discover"], Engagement: ["trophy", "Fan zone"], AI: ["sparkle", "Ask AI"], Utility: ["settings", "Viewing"], Bonus: ["gift", "Extras"] };
  const EMOJI = { Drama: "🎭", Thriller: "🔪", Crime: "🕵️", Comedy: "😂", Food: "🍲", "Sci-fi": "🚀", Mystery: "🔍", Horror: "👻", Romance: "❤️", Sports: "🏆", History: "📜", Cricket: "🏏", Football: "⚽", Kids: "🧸", Action: "💥", Adventure: "🧭", Music: "🎵", War: "🎖️", Family: "🏡", Medical: "🩺", Reality: "📺", Live: "🔴" };
  const LIVE = [["India vs Australia", "Cricket · 3rd T20", "IND 186/4", "18.2 overs", "AUS 182/7"], ["Mumbai vs Chennai", "Cricket · T20 League", "MUM 154/3", "16.1 overs", "CHE 171/6"], ["Kerala vs Goa", "Football · Super League", "KER 2", "71 min", "GOA 1"]];
  const CREW = ["Arjun Mehta", "Kavya Rao", "Dev Malhotra", "Nisha Kapoor", "Rohan Iyer", "Tara Sen"];
  const fillT = (s, t) => String(s).replace(/\{t\}/g, t).replace(/\{p\}/g, TITLES[3][0]);
  const rowsOf = (txt) => String(txt || "").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((r) => r[0]);
  const initials = (n) => String(n).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const upright = (ctx) => (ctx.device === "mobile" || ctx.device === "tablet") && ctx.orientation !== "landscape";
  const hashOf = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const avatar = (name, cls = "") => { const [a, b] = PAL[hashOf(name) % PAL.length]; return `<span class="cs-av ${cls}" style="--a:${a};--b:${b}">${esc(initials(name))}</span>`; };
  function tinfo(b) {
    const s = b.seed || 0, type = b.type || "Movie";
    if (type === "Live") { const L = LIVE[s % LIVE.length]; return { s, type, live: true, t: L[0], genres: [L[1].split(" · ")[0], "Live"], meta: [L[1], "Match 12 of 74", "Hindi, English"], score: L.slice(2), desc: "Live from the stadium, with ball-by-ball commentary in 6 languages, key moments and multi-cam views." }; }
    const [t, sub] = titleOf(s, "16:9"), im = CUR && pickImg(CUR, 0, "16:9");
    const g = (im && im.genres && im.genres[0]) || String(sub).split(" · ")[0] || "Drama", g2 = (im && im.genres && im.genres[1]) || (g === "Thriller" ? "Drama" : "Thriller");
    const series = type === "Series", dur = series ? "2 Seasons" : "2h 14m", age = (im && im.rating) || "U/A 13+";
    return { s, type, series, t, genres: [g, g2], age, dur, meta: ["2026", g, dur, age], desc: (im && im.description) || "A gripping story of ambition and loyalty across three generations of a family that runs the city's oldest cinema." };
  }
  const CTA = { Movie: ["Watch now", "primary", "play"], Series: ["Resume S1 E3", "primary", "play"], Live: ["Watch live", "primary", "live"], Upcoming: ["Remind me", "secondary", "bell"], Premium: ["Subscribe to watch", "premium", "crown"] };
  const ctaBtn = (T, size = "lg", label) => { const c = CTA[T.type] || CTA.Movie; return btn(label || c[0], c[1], c[2], size); };
  const dxTag = (T) => T.live ? `<span class="dx-tag t-live"><i class="dot"></i>LIVE</span>` : `<span class="dx-tag">${T.type === "Premium" ? icon("crown") : ""}${esc({ Series: "New episodes every Friday", Upcoming: "Coming 16 May", Premium: "Premium", Movie: "New release" }[T.type] || "New release")}</span>`;
  const dxMeta = (T, sep = " · ") => `<div class="dx-meta">${T.meta.map(esc).join(sep)}</div>`;
  const dxDesc = (T, more) => `<p class="dx-desc">${esc(T.desc)}${more ? ' <b class="dx-more">More</b>' : ""}</p>`;
  const dxStats = (T) => `<div class="dx-stats">${(T.live ? [[T.score[0], T.score[1]], [T.score[2], "Chasing"], ["12.4M", "Watching"]] : [[icon("star") + " 4.8", "12.4k ratings"], [esc(T.age), "Age rating"], [esc(T.dur), T.series ? "Series" : "Runtime"]]).map(([v, l], i) => `<div><b>${T.live ? esc(v) : v}</b><small>${esc(l)}</small></div>`).join("")}</div>`;
  const dxIcons = (T) => (T.live ? [] : ["plus", "download"]).concat(["share"]).map((ic) => iconBtn(ic, "secondary", "lg")).join("");
  const dxChips = (T) => `<div class="dx-chips">${T.genres.map((g) => `<span>${EMOJI[g] || "🎬"} ${esc(g)}</span>`).join("")}${T.live ? "<span>📡 Multi-cam</span>" : "<span>✨ 4K</span><span>🔊 Dolby Atmos</span>"}</div>`;
  const proofEl = (type, st = "Pill") => { const p = PROOF[type] || PROOF.Trending; return `<div class="sp sp-${st.toLowerCase()}"><span class="sp-ic">${icon(p[0])}</span><span class="sp-t">${esc(p[1])}</span><span class="sp-cta">${esc(p[2])}${st === "Pill" ? "" : icon("chevron")}</span></div>`; };
  const landDx = (cls, T, body) => `<section class="b-detail dx ${cls} is-landscape">${art(T.s, "16:9", "d-art")}<div class="h-scrim-b"></div><div class="h-scrim-l"></div><div class="d-body dx-body">${body}</div></section>`;
  const DX = {
    // V1: tall artwork with a glass information sheet over it
    Sheet(b, ctx, T) {
      const card = `<div class="dx-card">${dxTag(T)}<div class="dx-title">${esc(T.t)}</div>${dxMeta(T)}${dxStats(T)}${b.showCta !== false ? `<div class="dx-cta">${ctaBtn(T)}${dxIcons(T)}</div>` : ""}${dxDesc(T)}</div>`;
      return upright(ctx) ? `<section class="b-detail dx dx-sheet is-portrait"><div class="dx-hero r-34">${art(T.s, "3:4", "d-art")}<div class="dx-fade"></div></div>${card}</section>` : landDx("dx-sheet", T, card);
    },
    // V2: social proof, emoji genre tags; Watch now usually sits in the Action footer
    Social(b, ctx, T) {
      const body = `<div class="dx-title">${esc(T.t)}</div>${dxMeta(T)}${dxChips(T)}${b.proof && b.proof !== "None" ? proofEl(b.proof) : ""}${dxDesc(T, true)}${b.showCta !== false ? `<div class="dx-cta">${ctaBtn(T)}${dxIcons(T)}</div>` : ""}`;
      return upright(ctx) ? `<section class="b-detail dx dx-social is-portrait"><div class="dx-hero r-1610">${art(T.s, "16:9", "d-art")}<div class="dx-fade"></div>${T.live ? '<span class="dx-tag t-live on-art"><i class="dot"></i>LIVE</span>' : ""}</div><div class="d-body dx-body">${body}</div></section>` : landDx("dx-social", T, body);
    },
    // V3: Netflix-style stack — Play and Download, credits, action icons
    Stacked(b, ctx, T) {
      const kind = T.live ? "LIVE" : T.series ? "SERIES" : "FILM";
      const btns = b.showCta === false ? "" : `<div class="dx-btns">${ctaBtn(T, "lg", T.type === "Movie" || T.type === "Series" ? "Play" : undefined)}${T.live || T.type === "Upcoming" ? "" : btn(T.series ? "Download S1 E1" : "Download", "secondary", "download", "lg")}</div>`;
      const metaRow = `<div class="dx-metarow">${T.live ? `<span class="dx-livepill"><i class="dot"></i>LIVE</span><span>${esc(T.meta[0])}</span>` : `<span class="dx-match">98% match</span><span>2026</span><span class="dx-box">${esc(T.age)}</span><span>${esc(T.dur)}</span><span class="dx-box">HD</span>`}</div>`;
      const credits = T.live ? `<div class="dx-credits"><span><b>Commentary:</b> ${CREW[0]}, ${CREW[3]}</span><span><b>Venue:</b> National Stadium</span></div>` : `<div class="dx-credits"><span><b>Starring:</b> ${CREW.slice(0, 3).join(", ")} <i>more</i></span><span><b>${T.series ? "Creator" : "Director"}:</b> ${CREW[3]}</span></div>`;
      const acts = `<div class="dx-acts">${(T.live ? [["bell", "Alerts"], ["share", "Share"]] : [["plus", "My List"], ["thumb", "Rate"], ["share", "Share"]]).map(([ic, l]) => `<span>${icon(ic)}<small>${l}</small></span>`).join("")}</div>`;
      const body = `<span class="dx-kind"><b>Q</b>${kind}</span><div class="dx-title">${esc(T.t)}</div>${metaRow}${btns}${dxDesc(T)}${credits}${acts}`;
      return upright(ctx) ? `<section class="b-detail dx dx-stack is-portrait"><div class="dx-hero r-169">${art(T.s, "16:9", "d-art")}<span class="dx-mute">${icon("mute")}</span></div><div class="d-body dx-body">${body}</div></section>` : landDx("dx-stack", T, body);
    },
    // V4: JioHotstar-style — centred title, Watch now, genre line
    Hotstar(b, ctx, T) {
      const body = `<div class="dx-title">${esc(T.t)}</div>${dxMeta(T, " • ")}${b.showCta !== false ? `<div class="dx-btns">${ctaBtn(T)}${T.live ? iconBtn("share", "secondary", "lg") : iconBtn("plus", "secondary", "lg")}</div>` : ""}<div class="dx-genres">${T.genres.concat(T.live ? ["Multi-cam"] : ["Family"]).map(esc).join('<i></i>')}</div>${dxDesc(T)}`;
      return upright(ctx) ? `<section class="b-detail dx dx-hot is-portrait"><div class="dx-hero r-45">${art(T.s, "3:4", "d-art")}<div class="dx-fade"></div>${T.live ? '<span class="dx-tag t-live on-art"><i class="dot"></i>LIVE</span>' : ""}</div><div class="d-body dx-body dx-c">${body}</div></section>` : landDx("dx-hot", T, body);
    },
    // V5: Kinopoisk-style — tall poster with a score, round buttons
    PosterHero(b, ctx, T) {
      const sc = (7 + (T.s * 7) % 25 / 10).toFixed(1);
      const rb = (T.live ? [["live", "Watch live", 1], ["bell", "Alerts"], ["share", "Share"]] : [["play", T.type === "Upcoming" ? "Trailer" : "Watch", 1], ["shorts", "Trailer"], ["plus", "Watchlist"], ["star", "Rate"], ["share", "Share"]]).filter((x) => b.showCta !== false || !x[2] || T.type === "Upcoming");
      const body = `<div class="dx-title">${esc(T.t)}</div><div class="dx-orig">${esc(T.live ? T.meta[0] : `${T.t} (2026) · ${T.dur}`)}</div><div class="dx-meta">${esc(T.live ? T.meta.slice(1).join(" · ") : `${T.genres.join(", ")} · India · ${T.age}`)}</div><div class="dx-round">${rb.map(([ic, l, on]) => `<span class="dx-rb${on ? " on" : ""}"><i>${icon(ic)}</i><small>${l}</small></span>`).join("")}</div>${dxDesc(T)}`;
      const score = T.live ? '<span class="dx-score live"><i class="dot"></i>LIVE</span>' : `<span class="dx-score${sc >= 7 ? " good" : ""}">${sc}</span>`;
      if (!upright(ctx)) return `<section class="b-detail ds-poster dx dx-po is-landscape"><div class="dp-bg">${art(T.s, "16:9")}</div><div class="dp-row"><div class="dp-po">${art(T.s, "2:3")}${score}</div><div class="d-body dx-body">${body}</div></div></section>`;
      return `<section class="b-detail dx dx-po is-portrait"><div class="dx-blur">${art(T.s, "2:3")}</div><div class="dx-poster">${art(T.s, "2:3")}${score}</div><div class="d-body dx-body dx-c">${body}</div></section>`;
    },
    // V2 Peek: preview card shown as a sheet over the page
    Peek(b, ctx, T) {
      return `<section class="b-detail dx dx-peek ${upright(ctx) ? "pk-up" : "pk-wide"}"><div class="pk-card"><div class="pk-art">${art(T.s, "16:9")}<span class="dx-mute">${icon("mute")}</span></div><div class="pk-body"><div class="pk-head"><div><div class="dx-title">${esc(T.t)}</div>${dxMeta(T)}</div>${iconBtn("close", "secondary")}</div>${b.showCta !== false ? `<div class="dx-btns">${ctaBtn(T)}${dxIcons(T)}</div>` : ""}${dxDesc(T)}<div class="pk-foot"><span>${icon("info")}${T.series ? "Episodes and info" : "Details and more"}</span>${icon("chevron")}</div></div></div></section>`;
    },
  };
  // a Pre-Playback Banner: tone and trailing action from the preset
  const preBanner = (bn, t) => {
    const tail = bn.act === "Link" ? `<span class="pb-link">${esc(bn.label)}${icon("chevron")}</span>` : bn.act === "Logo" ? `<span class="pb-logo">${esc(bn.label || "LOGO")}</span>` : bn.act === "Check" ? `<span class="pb-check">${icon("check")}</span>` : bn.act === "Badge" ? `<span class="pb-badge">${esc(bn.label)}</span>` : `<span class="pb-icon">${icon(bn.label)}</span>`;
    return `<div class="pb pb-${bn.tone.toLowerCase()}"><span class="pb-msg">${esc(fillT(bn.msg, t))}</span>${tail}</div>`;
  };
  const headOf = (h) => (h ? `<div class="rh"><h3>${esc(h)}</h3></div>` : "");
  function socialproof(b) { return `<section class="b-proof">${proofEl(b.proofType, b.spStyle)}</section>`; }
  function detailcards(b) {
    const [t] = titleOf(b.seed, "16:9"), st = b.dcStyle || "Single";
    const set = b.cardSet || "Custom", pre = set === "One of each" ? Object.keys(CAT).map((c) => DCARDS.find((d) => d.cat === c)) : CAT[set] ? DCARDS.filter((d) => d.cat === set) : null;
    const list = (pre ? pre.map((d) => [d.cat, d.title, d.cta]) : rowsOf(b.cards)).map(([cat, title, cta]) => ({ cat: CAT[cat] ? cat : "Discovery", title: fillT(title || "", t), cta: cta || "Explore" }));
    const one = (c) => `<div class="dcard dc-${c.cat.toLowerCase()}"><span class="dc-ic">${icon(CAT[c.cat][0])}</span><span class="dc-txt"><small>${CAT[c.cat][1]}</small><b>${esc(c.title)}</b></span><span class="dc-cta">${esc(c.cta)}${icon("chevron")}</span></div>`;
    return `<section class="b-dcards dcs-${st.toLowerCase()}">${st === "Single" ? "" : headOf(b.heading)}<div class="dc-wrap">${(st === "Single" ? list.slice(0, 1) : list).map(one).join("")}</div></section>`;
  }
  function infotable(b) {
    const st = b.itStyle || "Table", r = rowsOf(b.rows);
    const inner = st === "Credits" ? r.map(([l, v]) => `<p class="it-line"><span>${esc(l)}:</span> ${esc(v || "")}</p>`).join("")
      : st === "Grid" ? `<div class="it-grid">${r.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v || "")}</b></div>`).join("")}</div>`
      : r.map(([l, v], i) => `<div class="it-row${i === r.length - 1 ? " last" : ""}"><span>${esc(l)}</span><b>${esc(v || "")}</b></div>`).join("");
    return `<section class="b-info its-${st.toLowerCase()}">${headOf(b.heading)}${inner}</section>`;
  }
  function ratings(b) {
    const st = b.rtStyle || "Platform", src = rowsOf(b.sources), good = parseFloat(b.score) >= 7 ? " good" : "";
    if (st === "Compact") return `<section class="b-ratings rts-compact"><div class="rt-line">${icon("star")}<b class="${good}">${esc(b.score)}</b><span>${esc(b.count)}</span>${src.map(([n, v]) => `<span>${esc(n)} <b>${esc(v || "")}</b></span>`).join("")}${b.rate !== false ? '<span class="rt-link">Rate</span>' : ""}</div></section>`;
    if (st === "Sources") return `<section class="b-ratings rts-sources">${headOf(b.heading)}<div class="rt-tiles"><div class="rt-src main"><b class="${good}">${esc(b.score)}</b><span>${esc(b.count)}</span></div>${src.map(([n, v]) => `<div class="rt-src"><b>${esc(v || "")}</b><span>${esc(n)}</span></div>`).join("")}</div>${b.rate !== false ? `<div class="rt-rate">${btn("Rate this title", "secondary", "star", "md")}</div>` : ""}</section>`;
    const bars = [62, 21, 9, 5, 3].map((w, i) => `<div class="rt-bar"><small>${5 - i}</small><span><i style="width:${w}%"></i></span></div>`).join("");
    return `<section class="b-ratings rts-platform">${headOf(b.heading)}<div class="rt-plat"><div class="rt-big"><b class="${good}">${esc(b.score)}</b><span>${esc(b.count)}</span></div><div class="rt-bars">${bars}</div></div>${src.length ? `<div class="rt-srcline">${src.map(([n, v]) => `<span>${esc(n)} <b>${esc(v || "")}</b></span>`).join("")}</div>` : ""}${b.rate !== false ? `<div class="rt-rate">${btn("Rate", "secondary", "star", "md")}<small>Your rating helps others decide</small></div>` : ""}</section>`;
  }
  function cast(b) {
    const st = b.csStyle || "Circles", p = rowsOf(b.people);
    if (st === "List") return `<section class="b-cast css-list">${headOf(b.heading)}${p.map(([n, r]) => `<div class="cs-row">${avatar(n)}<span><b>${esc(n)}</b><small>${esc(r || "")}</small></span>${icon("chevron")}</div>`).join("")}</section>`;
    if (st === "Inline") return `<section class="b-cast css-inline">${headOf(b.heading)}<div class="cs-track">${p.map(([n, r]) => `<div class="cs-chip">${avatar(n, "sm")}<span><b>${esc(n)}</b><small>${esc(r || "")}</small></span></div>`).join("")}</div></section>`;
    return `<section class="b-cast css-circles">${headOf(b.heading)}<div class="cs-track">${p.map(([n, r]) => `<div class="cs-p">${avatar(n)}<b>${esc(n)}</b><small>${esc(r || "")}</small></div>`).join("")}</div></section>`;
  }
  function awards(b) {
    const st = b.awStyle || "Cards", a = rowsOf(b.awards);
    const chips = b.filters ? `<div class="aw-chips"><span class="on">All</span><span>Wins</span><span>Nominations</span></div>` : "";
    if (st === "List") return `<section class="b-awards aws-list">${headOf(b.heading)}${chips}${a.map(([t, d]) => `<div class="aw-row"><span class="aw-ic">${icon("award")}</span><span><b>${esc(t)}</b><small>${esc(d || "")}</small></span></div>`).join("")}</section>`;
    return `<section class="b-awards aws-cards">${headOf(b.heading)}${chips}<div class="aw-track">${a.map(([t, d], i) => `<div class="aw-card">${b.pics !== false && i % 2 === 0 ? `<div class="aw-img">${art((b.seed || 0) + i + 3, "16:9")}</div>` : ""}<span class="aw-ic">${icon("award")}</span><b>${esc(t)}</b><small>${esc(d || "")}</small></div>`).join("")}</div></section>`;
  }
  function actionbar(b, ctx) {
    const type = b.abType || "Available", st = b.abStyle || "Banner", live = type === "Live", up = type === "Upcoming", [t] = titleOf(b.seed, "16:9");
    const bn = BANNERS.find((x) => x.id === b.banner) || BANNERS[0], banner = b.showBanner !== false ? preBanner(bn, t) : "";
    const label = b.label || (live ? "Watch live" : up ? "Remind me" : st === "Continue" ? "Continue watching" : "Watch now");
    if (st === "Release" || (up && st !== "Continue")) return `<section class="b-actionbar abs-release"><div class="ab-in">${banner}<div class="ab-row"><div class="ab-date"><small>Releases on</small><b>${esc(b.release || "16 May 2026")}</b></div>${btn(b.label || "Add to Watchlist", "primary", "plus", "lg")}</div></div></section>`;
    if (st === "Continue") return `<section class="b-actionbar abs-continue"><div class="ab-in">${banner}<div class="ab-row"><span class="q-btn b-primary s-lg ab-cont">${icon(live ? "live" : "play")}<span><b>${esc(label)}</b>${b.subtitle ? `<small>${esc(b.subtitle)}</small>` : ""}</span></span>${!live && b.showWatch !== false ? iconBtn("plus", "secondary", "lg") : ""}</div></div></section>`;
    return `<section class="b-actionbar abs-banner"><div class="ab-in">${banner}<div class="ab-row">${!live && b.showWatch !== false ? iconBtn("plus", "secondary", "lg") : ""}${!live && b.showDownload !== false ? iconBtn("download", "secondary", "lg") : ""}${btn(label, "primary", live ? "live" : "play", "lg")}</div></div></section>`;
  }
  function spacer(b) { return `<div class="b-spacer" style="height:${Number(b.height) || 24}px"></div>`; }
  const RAW = { hero, rail, chips, banner, grid, search, detail, episodes, player, plans, heading, form, list, profile, onboarding, choices, buttons, spacer, socialproof, detailcards, infotable, ratings, cast, awards, actionbar };
  const RENDER = Object.fromEntries(Object.entries(RAW).map(([k, fn]) => [k, (b, ctx) => { CUR = b; try { return fn(b, ctx); } finally { CUR = null; } }]));

  // ------------------------------------------------------------------ app chrome
  const NAV_ICONS = { settings: "settings", list: "download", profiles: "user",  home: "home", movies: "film", shows: "tv", sports: "trophy", kids: "kids", mylist: "list", search: "search", detail: "film", plans: "crown", live: "live", custom: "grid" };
  // the client's logo, or the Quickplay logo until the client has one
  function logo(brand, small) {
    if (brand.logo) return `<span class="app-logo"><img src="${esc(brand.logo)}" alt="${esc(brand.name || "")}"></span>`;
    return `<span class="app-logo is-qp"><img src="/logo.png" alt="Quickplay">${small ? "" : '<span class="lg-word">Quickplay</span>'}</span>`;
  }
  // App chrome. ctx.top: { style: Transparent | Solid | Centred, logo, search, cast, bell, profile }
  //             ctx.nav: { style: Solid | Floating | Centre action (phones and tablets), Side nav (collapsed) | Side nav (expanded) | Header (web), Side rail | Top menu (TV); labels, subscribe }
  function chrome(ctx, pages, activeId, html) {
    const d = ctx.device, nav = pages.filter((p) => p.inNav), brand = ctx.brand, T = ctx.top || {}, N = ctx.nav || {};
    if (ctx.page.chrome === "none") return `<div class="app is-bare"><main class="app-main">${html}</main></div>`;
    const isRoot = ctx.page.inNav && ctx.page.chrome !== "back";
    const icons = `<span class="tb-icons">${T.cast !== false ? icon("cast") : ""}${T.bell ? icon("bell") : ""}${T.search !== false ? icon("search") : ""}${T.profile !== false ? '<span class="tb-avatar"></span>' : ""}</span>`;
    if (d === "mobile" || (d === "tablet" && ctx.orientation === "portrait")) {
      const st = T.style || "Transparent";
      const top = ctx.page.chrome === "overlay" && d === "mobile" ? `<header class="app-top over" data-chrome="topbar"><span data-go="${(nav[0] || {}).id || ""}" class="tb-back">${iconBtn("chevronLeft", "plain")}</span><span class="tb-title">${esc(ctx.page.name)}</span><span class="tb-icons">${icon("cast")}${icon("share")}</span></header>`
        : !isRoot ? `<header class="app-top solid" data-chrome="topbar"><span data-go="${(nav[0] || {}).id || ""}" class="tb-back">${iconBtn("chevronLeft", "plain")}</span><span class="tb-title">${esc(ctx.page.name)}</span>${icon("share")}</header>`
        : st === "Centred" ? `<header class="app-top centred ${T.solid ? "solid" : ""}" data-chrome="topbar"><span class="tb-left">${T.profile !== false ? '<span class="tb-avatar"></span>' : ""}</span>${T.logo !== false ? logo(brand) : ""}<span class="tb-icons">${T.cast !== false ? icon("cast") : ""}${T.bell ? icon("bell") : ""}${T.search !== false ? icon("search") : ""}</span></header>`
        : `<header class="app-top ${st === "Solid" ? "solid" : ""}" data-chrome="topbar">${T.logo !== false ? logo(brand) : "<span></span>"}${icons}</header>`;
      let items = nav.slice(0, 5); if (nav.length > 5 && nav.some((p) => p.id === activeId) && !items.some((p) => p.id === activeId)) items = [...nav.slice(0, 4), nav.find((p) => p.id === activeId)];
      const bs = N.style || "Solid", center = bs === "Centre action";
      const navItems = items.map((p, i) => `${center && i === Math.floor(items.length / 2) ? `<span class="bn-center">${icon("play")}</span>` : ""}<span class="bn-item${p.id === activeId ? " on" : ""}" data-go="${p.id}">${icon(p.navIcon || NAV_ICONS[p.kind] || "grid")}<small>${esc(p.name)}</small></span>`).join("");
      const bottom = isRoot && items.length ? `<nav class="app-bottom st-${bs.toLowerCase().replace(/ /g, "-")}${N.labels === false ? " no-labels" : ""}" data-chrome="nav">${navItems}</nav>` : "";
      return `<div class="app ${isRoot ? "" : "is-pushed"}">${top}<main class="app-main">${html}<div class="app-endpad"></div></main>${bottom}</div>`;
    }
    const ns = N.style || (d === "tv" ? "Side rail" : "Side nav (collapsed)");
    if ((d === "web" && ns === "Header") || (d === "tv" && ns === "Top menu")) {
      return `<div class="app has-header${d === "tv" ? " tv-top" : ""}${T.style === "Solid" ? " solid-top" : ""}"><header class="app-header" data-chrome="nav">${T.logo !== false ? logo(brand) : ""}<nav>${nav.map((p) => `<span class="${p.id === activeId ? "on" : ""}" data-go="${p.id}">${esc(p.name)}</span>`).join("")}</nav>${icons}</header><main class="app-main">${html}<div class="app-endpad"></div></main></div>`;
    }
    const expanded = d === "web" && ns === "Side nav (expanded)";
    const items = nav.map((p) => `<span class="sn-item${p.id === activeId ? " on" : ""}" data-go="${p.id}">${icon(p.navIcon || NAV_ICONS[p.kind] || "grid")}${expanded ? `<small>${esc(p.name)}</small>` : ""}</span>`).join("");
    return `<div class="app has-side ${expanded ? "side-open" : ""}"><nav class="app-side" data-chrome="nav">${T.logo !== false ? logo(brand, !expanded) : ""}<div class="sn-menu">${N.subscribe !== false ? `<span class="sn-sub">${icon("crown")}${expanded ? "<small>Subscribe</small>" : ""}</span>` : ""}<span class="sn-item">${icon("search")}${expanded ? "<small>Search</small>" : ""}</span>${items}</div>${T.profile !== false ? '<span class="tb-avatar"></span>' : ""}</nav><main class="app-main">${html}<div class="app-endpad"></div></main></div>`;
  }

  window.QPRender = { BANNERS, DCARDS, PROOF, NAV_ICONS, IMG, pickImg, RENDER, HERO_LAYOUTS, chrome, icon, esc, TITLES, PAL, artSvg };
})();
