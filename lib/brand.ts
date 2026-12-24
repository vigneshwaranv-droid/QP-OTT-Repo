/* The client document and brand model. Mirrors site/studio/studio.js so a client saved here
   opens unchanged in the builder, and the other way round. */

export type FontChoice = { source: "google" | "upload"; family?: string; asset?: string; fileName?: string };

export type Brand = {
  colors: Record<string, string>;
  palette: { name: string; value: string }[];
  logoDark: string | null;
  logoLight: string | null;
  fonts: { heading: FontChoice; body: FontChoice };
  radius: "Sharp" | "Soft" | "Rounded" | "Round" | "Custom";
  radii?: Record<string, number>;
  buttons: "Square" | "Rounded" | "Pill" | "Custom";
  btn?: { button: number; chip: number; height: number };
  treatment: "static" | "gradient" | "frost" | "custom";
  finish?: { base?: "static" | "gradient" | "frost"; angle?: number; blur?: number; glass?: number };
  modes: "both" | "dark" | "light";
  defaultMode: "dark" | "light";
  [key: string]: unknown;
};

export type ClientDoc = {
  id: string;
  name: string;
  brand: Brand;
  pages: unknown[];
  images?: Record<string, unknown>;
  library?: unknown[];
  chrome?: Record<string, unknown>;
  nav?: unknown;
  updatedAt?: string;
  updatedBy?: string;
  [key: string]: unknown;
};

export type ClientSummary = {
  id: string;
  name: string;
  colors?: Record<string, string>;
  logo?: string | null;
  pages: number;
  updatedAt?: string;
  updatedBy?: string;
  share?: boolean;
};

export const DEFAULT_BRAND = (): Brand => ({
  colors: { primary: "#5b5bf6", secondary: "#ff6b35", bgDark: "", bgLight: "" },
  palette: [],
  logoDark: null,
  logoLight: null,
  fonts: { heading: { source: "google", family: "Manrope" }, body: { source: "google", family: "Inter" } },
  radius: "Soft",
  buttons: "Rounded",
  treatment: "static",
  modes: "both",
  defaultMode: "dark",
});

export function normaliseDoc(doc: ClientDoc): ClientDoc {
  const base = DEFAULT_BRAND();
  const brand = { ...base, ...(doc.brand ?? {}) } as Brand;
  brand.palette = brand.palette ?? [];
  brand.colors = { ...base.colors, ...(brand.colors ?? {}) };
  brand.fonts = { ...base.fonts, ...(brand.fonts ?? {}) };
  return { ...doc, brand, pages: doc.pages ?? [] };
}

export const RADIUS: Record<string, number[]> = {
  Sharp: [2, 4, 2, 4, 3],
  Soft: [8, 12, 6, 8, 4],
  Rounded: [14, 20, 10, 12, 6],
  Round: [20, 28, 14, 16, 10],
};
export const BTN: Record<string, number[]> = { Square: [4, 4], Rounded: [10, 8], Pill: [999, 999] };
export const RADIUS_KEYS: [string, string][] = [
  ["card", "Cards"],
  ["hero", "Hero cards"],
  ["thumb", "Thumbnails"],
  ["input", "Text fields"],
  ["badge", "Badges and tags"],
];

/* colour roles: the first four are the basics; the rest are optional */
export const ROLES: [string, string, string][] = [
  ["primary", "Primary", "Buttons, highlights, progress and focus"],
  ["secondary", "Secondary", "Gradients and accents"],
  ["bgDark", "Dark background", "Surfaces, borders and fades are worked out from it"],
  ["bgLight", "Light background", "Surfaces, borders and fades are worked out from it"],
  ["surfaceDark", "Dark surface", "Cards, sheets and fields in dark mode"],
  ["surfaceLight", "Light surface", "Cards, sheets and fields in light mode"],
  ["textDark", "Text on dark", "Main text in dark mode"],
  ["textLight", "Text on light", "Main text in light mode"],
  ["gradientStart", "Gradient start", "Gradient buttons and brand gradients"],
  ["gradientEnd", "Gradient end", "Where the gradient finishes"],
  ["link", "Links", "Inline links"],
  ["live", "Live", "Live badges and dots"],
  ["premium", "Premium", "Premium badges, crowns and gold accents"],
  ["error", "Error", "Errors and destructive actions"],
  ["success", "Success", "Confirmations"],
  ["warning", "Warning", "Cautions"],
];

export const ROLE_FALLBACK: Record<string, string> = {
  bgDark: "#0b0c10",
  bgLight: "#f5f6f8",
  surfaceDark: "#1a1c22",
  surfaceLight: "#ffffff",
  textDark: "#ffffff",
  textLight: "#111111",
};

export const GOOGLE_FONTS = [
  "Inter", "Manrope", "Poppins", "Montserrat", "Plus Jakarta Sans", "DM Sans", "Outfit", "Sora", "Urbanist", "Figtree",
  "Lexend", "Rubik", "Work Sans", "Nunito Sans", "Nunito", "Mulish", "Roboto", "Roboto Condensed", "Open Sans", "Lato",
  "Source Sans 3", "IBM Plex Sans", "Noto Sans", "Barlow", "Barlow Condensed", "Archivo", "Archivo Black", "Space Grotesk",
  "Red Hat Display", "Lexend Deca", "Kanit", "Prompt", "Oswald", "Bebas Neue", "Anton", "League Spartan", "Raleway",
  "Josefin Sans", "Exo 2", "Titillium Web", "Saira", "Chakra Petch", "Playfair Display", "DM Serif Display", "Fraunces",
  "Libre Baskerville", "Merriweather", "Hind", "Mukta", "Baloo 2", "Noto Sans Devanagari", "Noto Sans Tamil", "Noto Sans Arabic",
];

/* ---------------------------------------------------------------- colour helpers */
export const isHex = (h?: string) => /^#?[0-9a-f]{6}$/i.test(h ?? "");
export const hexRgb = (h?: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h ?? "");
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
export const mix = (h: string, t: string, a: number) => {
  const A = hexRgb(h) ?? [0, 0, 0];
  const B = hexRgb(t) ?? [0, 0, 0];
  return toHex(A[0] + (B[0] - A[0]) * a, A[1] + (B[1] - A[1]) * a, A[2] + (B[2] - A[2]) * a);
};
export const rgba = (h: string, a: number) => {
  const c = hexRgb(h) ?? [0, 0, 0];
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
};
export const lum = (h: string) => {
  const c = (hexRgb(h) ?? [0, 0, 0]).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const onColour = (c: string) => (lum(c) > 0.45 ? "#0a0a0a" : "#ffffff");

export const famCss = (f: FontChoice | undefined, fallback: string) =>
  !f ? fallback : f.source === "upload" && f.asset ? `"QPC-${f.asset}", ${fallback}` : f.family ? `"${f.family}", ${fallback}` : fallback;

/* ---------------------------------------------------------------- fonts */
const loadedGoogle = new Set<string>();
export function loadFonts(brand: Brand) {
  if (typeof document === "undefined") return;
  const css: string[] = [];
  for (const k of ["heading", "body"] as const) {
    const f = brand.fonts?.[k];
    if (!f) continue;
    if (f.source === "upload" && f.asset) {
      css.push(`@font-face{font-family:"QPC-${f.asset}";src:url("/api/studio?op=asset&id=${f.asset}");font-display:swap;font-weight:100 900}`);
    }
    if (f.source === "google" && f.family && !loadedGoogle.has(f.family)) {
      loadedGoogle.add(f.family);
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family).replace(/%20/g, "+")}:wght@400;500;600;700;800&display=swap`;
      document.head.appendChild(link);
    }
  }
  let tag = document.getElementById("qp-client-fonts") as HTMLStyleElement | null;
  if (!tag) {
    tag = document.createElement("style");
    tag.id = "qp-client-fonts";
    document.head.appendChild(tag);
  }
  tag.textContent = css.join("\n");
}

/* ---------------------------------------------------------------- import colours from CSS / JSON */
export type FoundColour = { name: string; value: string; role: string };

let ctx2d: CanvasRenderingContext2D | null = null;
function cssToHex(v: string): string | null {
  v = String(v).trim();
  if (!/^(#[0-9a-f]{3,8}|rgba?\(|hsla?\()/i.test(v)) return null;
  ctx2d = ctx2d ?? document.createElement("canvas").getContext("2d");
  if (!ctx2d) return null;
  ctx2d.fillStyle = "#010203";
  ctx2d.fillStyle = v;
  const out = ctx2d.fillStyle as string;
  if (out === "#010203" && !/^#010203$/i.test(v)) return null;
  if (out.startsWith("#")) return out.toLowerCase();
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(out);
  return m ? toHex(+m[1], +m[2], +m[3]) : null;
}

const COLOUR_RE = /#[0-9a-f]{8}\b|#[0-9a-f]{6}\b|#[0-9a-f]{3,4}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi;

/** A DESIGN.md keeps its tokens in YAML front matter; take only the `colors:` block so prose hex codes don't leak in. */
function designMdColours(t: string): string | null {
  const fm = /^---\s*\n([\s\S]*?)\n---/.exec(t);
  if (!fm) return null;
  const lines = fm[1].split("\n");
  const start = lines.findIndex((l) => /^colou?rs:\s*$/.test(l));
  if (start < 0) return null;
  const block: string[] = [];
  for (let i = start + 1; i < lines.length && (/^\s/.test(lines[i]) || !lines[i].trim()); i++) block.push(lines[i]);
  return block.length ? block.join("\n") : null;
}

export function parseColours(text: string): { name: string; value: string }[] {
  const out: { name: string; value: string }[] = [];
  const seen = new Set<string>();
  const add = (name: string, raw: string) => {
    const hex = cssToHex(raw);
    if (!hex) return;
    const n = (name || "").replace(/^[-$@]+|^(color|colour|colors|colours)[-._]/gi, "").replace(/[._]/g, "-").trim() || `Colour ${out.length + 1}`;
    const key = n.toLowerCase() + hex;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ name: n.slice(0, 40), value: hex });
  };
  let t = String(text || "").trim();
  if (!t) return out;
  t = designMdColours(t) ?? t;
  try {
    const walk = (o: unknown, path: string[]): void => {
      if (typeof o === "string") return add(path.join("-"), o);
      if (!o || typeof o !== "object") return;
      const rec = o as Record<string, unknown>;
      if (typeof rec.value === "string" || typeof rec.$value === "string") return add(path.join("-"), (rec.value ?? rec.$value) as string);
      for (const [k, v] of Object.entries(rec)) if (!/^\$(type|description)$/.test(k)) walk(v, [...path, k]);
    };
    walk(JSON.parse(t), []);
    if (out.length) return out;
  } catch {
    /* not JSON */
  }
  const decl = /([-$@]{0,2}[a-z][\w-]*)\s*[:=]\s*([^;\n}]*)/gi;
  let m: RegExpExecArray | null;
  while ((m = decl.exec(t))) {
    const v = (m[2].match(COLOUR_RE) ?? [])[0];
    if (v) add(m[1], v);
  }
  if (!out.length) (t.match(COLOUR_RE) ?? []).forEach((v) => add("", v));
  return out.slice(0, 200);
}

export function guessRole(name: string, hex: string): string {
  const n = name.toLowerCase();
  const light = lum(hex) > 0.4;
  const rules: [RegExp, string][] = [
    [/gradient.*(start|from|1)\b/, "gradientStart"],
    [/gradient.*(end|to|2)\b/, "gradientEnd"],
    [/secondary/, "secondary"],
    [/primary|brand|main|key/, "primary"],
    [/(background|bg|canvas|base)\b|background|^bg/, light ? "bgLight" : "bgDark"],
    [/surface|card|panel|sheet|elevat|container/, light ? "surfaceLight" : "surfaceDark"],
    [/text|foreground|fg|on-?(bg|background|surface)|ink|copy/, light ? "textDark" : "textLight"],
    [/link/, "link"],
    [/live/, "live"],
    [/premium|gold|vip/, "premium"],
    [/error|danger|negative|critical/, "error"],
    [/success|positive|valid/, "success"],
    [/warning|caution|alert/, "warning"],
    [/accent|tertiary/, "secondary"],
  ];
  for (const [re, r] of rules) if (re.test(n)) return r;
  return "";
}
