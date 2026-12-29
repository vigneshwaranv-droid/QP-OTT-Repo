/* The Studio workspace model: pages, blocks, flows, styles and notes on a client document.
   Mirrors the rules in site/studio/studio.js so a client edited here opens unchanged in the
   classic editor, and the other way round. New fields (flows, links, savedStyles, pageStyles,
   page.pageStyle) are ignored by the classic editor and kept when it saves. */

import type { Brand } from "../brand";

export type Device = "mobile" | "tablet" | "web" | "tv";
export type Orientation = "portrait" | "landscape";
export type Mode = "dark" | "light";

export type Note = { id: string; text: string; type: string; device: string; by?: string; at: number; done?: boolean; doneBy?: string };
export type Block = {
  id: string;
  kind: string;
  styles?: Partial<Record<Device, string>>;
  over?: Partial<Record<Device, Record<string, unknown>>>;
  notes?: Note[];
  [key: string]: unknown;
};
export type Page = {
  id: string;
  kind: string;
  name: string;
  inNav?: boolean;
  chrome?: "auto" | "back" | "none" | "overlay";
  blocks: Block[];
  pageStyle?: string;
  pageStyleEveryDevice?: boolean;
  navIcon?: string;
  [key: string]: unknown;
};
export type Flow = { id: string; name: string; pageIds: string[] };
/** A prototype connection: tapping the page, or one block on it, opens another page. */
export type Link = { id: string; from: string; block?: string; to: string };
/** A splash screen's picture or clip: an uploaded file, or a link to one. */
export type Media = { url: string; type: "image" | "video"; name?: string };
export type SavedPageStyle = { id: string; name: string; kind: string; chrome?: Page["chrome"]; blocks: { kind: string; styles?: Block["styles"]; [k: string]: unknown }[] };

export type StyleDef = { id: string; name: string; note?: string; preset: Record<string, unknown> };
export type ContentField = {
  key: string;
  label: string;
  type: string;
  options?: (string | number)[];
  labels?: string[];
  help?: string;
  placeholder?: string;
  rows?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  group?: string;
  dflt?: unknown;
  /** one value for every device, whatever the edit scope */
  shared?: boolean;
  when?: (b: Record<string, unknown>, style?: Record<string, unknown>) => unknown;
};
export type ComponentDef = {
  label: string;
  hint: string;
  icon: string;
  group: string;
  base: string;
  figma: string;
  app?: boolean;
  note?: string;
  mobileOnly?: boolean;
  defaults: Record<string, unknown>;
  content: ContentField[];
};
export type Template = { name: string; inNav?: boolean; chrome?: Page["chrome"]; blocks: { kind: string; [k: string]: unknown }[] };
export type Catalog = {
  COMPONENTS: Record<string, ComponentDef>;
  STYLES: Record<string, Partial<Record<Device, StyleDef[]>>>;
  GROUPS: [string, string[]][];
  TEMPLATES: Record<string, Template>;
  TEMPLATE_GROUPS: [string, [string, string][]][];
  PAGE_ICONS: Record<string, string>;
  NAV_ICONS: string[];
};
export type Renderer = { icon(name: string, cls?: string): string; NAV_ICONS: Record<string, string> };

export type WorkDoc = {
  id: string;
  name: string;
  brand: Brand;
  pages: Page[];
  images?: Record<string, unknown>;
  library?: unknown[];
  chrome?: { topbar?: Block; nav?: Block & { order?: string[] } };
  nav?: unknown;
  updatedAt?: string;
  updatedBy?: string;
  flows?: Flow[];
  links?: Link[];
  savedStyles?: Record<string, string[]>;
  pageStyles?: SavedPageStyle[];
  [key: string]: unknown;
};

export const DEVICES: Record<Device, { label: string; size: Partial<Record<Orientation, [number, number]>> }> = {
  mobile: { label: "Mobile", size: { portrait: [412, 917], landscape: [917, 412] } },
  tablet: { label: "Tablet", size: { portrait: [834, 1194], landscape: [1194, 834] } },
  web: { label: "Web", size: { landscape: [1440, 900] } },
  tv: { label: "TV", size: { landscape: [1920, 1080] } },
};
export const DEVICE_KEYS = Object.keys(DEVICES) as Device[];
export const canRotate = (d: Device) => d === "mobile" || d === "tablet";
export const orientationOf = (d: Device, o: Orientation): Orientation => (canRotate(d) ? o : DEVICES[d].size.portrait ? "portrait" : "landscape");
export const sizeOf = (d: Device, o: Orientation): [number, number] => {
  const s = DEVICES[d].size;
  return (s[orientationOf(d, o)] ?? s.portrait ?? s.landscape) as [number, number];
};

export const uid = () => Math.random().toString(36).slice(2, 9);
export const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o));

export const modesAllowed = (doc: { brand: Brand }): Mode[] =>
  doc.brand.modes === "dark" ? ["dark"] : doc.brand.modes === "light" ? ["light"] : ["dark", "light"];

// ------------------------------------------------------------------ app bars (top bar and navigation)
export function chromeOf(K: Catalog, doc: WorkDoc) {
  const c = doc.chrome ?? {};
  const legacyNav = (doc.nav as { styles?: Block["styles"] } | undefined)?.styles;
  return {
    topbar: { ...clone(K.COMPONENTS.topbar.defaults), styles: {}, ...(c.topbar ?? {}), kind: "topbar", id: "chrome:topbar" } as Block,
    nav: { ...clone(K.COMPONENTS.nav.defaults), styles: legacyNav ?? {}, ...(c.nav ?? {}), kind: "nav", id: "chrome:nav" } as Block & { order?: string[] },
  };
}
/** Writes the app bars into the document (what the classic editor's normalise() does) before an edit. */
export function ensureChrome(K: Catalog, doc: WorkDoc) {
  const c = chromeOf(K, doc);
  doc.chrome = { ...(doc.chrome ?? {}), topbar: c.topbar, nav: c.nav };
  delete (doc as Record<string, unknown>).nav;
}

// ------------------------------------------------------------------ styles and content
export function stylesFor(K: Catalog, kind: string, device: Device): StyleDef[] {
  return K.STYLES[kind]?.[device] ?? [{ id: "s1", name: "Style 1", preset: {} }];
}
export function styleFor(K: Catalog, kind: string, styles: Block["styles"], device: Device): StyleDef {
  const list = stylesFor(K, kind, device);
  const id = styles?.[device] ?? list[0].id;
  return list.find((s) => s.id === id) ?? list[0];
}
export const styleLabel = (s: StyleDef) => (s.note ? `${s.name.replace(/^Style /, "")} · ${s.note}` : s.name);
export const eff = (K: Catalog, b: Block, dev: Device): Record<string, unknown> => ({
  ...(K.COMPONENTS[b.kind]?.defaults ?? {}),
  ...b,
  ...(b.over?.[dev] ?? {}),
});
export function setVal(b: Block, key: string, val: unknown, device: Device, scope: "device" | "all") {
  if (scope === "all") {
    b[key] = val;
    if (b.over) for (const d of Object.keys(b.over) as Device[]) {
      const o = b.over[d];
      if (!o) continue;
      delete o[key];
      if (!Object.keys(o).length) delete b.over[d];
    }
    return;
  }
  b.over = b.over ?? {};
  b.over[device] = { ...(b.over[device] ?? {}), [key]: val };
}
export const overriddenOn = (b: Block, key: string) => (Object.keys(b.over ?? {}) as Device[]).filter((d) => key in (b.over?.[d] ?? {}));
export const blockLabel = (K: Catalog, b: Block) => {
  const d = K.COMPONENTS[b.kind];
  if (!d) return b.kind;
  return d.base === "rail" && typeof b.title === "string" && b.title ? b.title : d.label;
};
export const newBlock = (K: Catalog, kind: string, content: Record<string, unknown> = {}): Block => ({
  id: uid(),
  kind,
  seed: Math.floor(Math.random() * 24),
  styles: { mobile: "s1", tablet: "s1", web: "s1", tv: "s1" },
  ...clone(K.COMPONENTS[kind]?.defaults ?? {}),
  ...content,
});
/** True when every device that has the chosen style uses it. */
export function sameOnEveryDevice(K: Catalog, b: Block) {
  const ids = DEVICE_KEYS.map((d) => styleFor(K, b.kind, b.styles, d).id);
  return ids.every((x) => x === ids[0]);
}
export function setStyle(K: Catalog, b: Block, device: Device, id: string, everyDevice: boolean) {
  b.styles = { ...(b.styles ?? {}) };
  if (!everyDevice) { b.styles[device] = id; return; }
  for (const d of DEVICE_KEYS) if (stylesFor(K, b.kind, d).some((s) => s.id === id)) b.styles[d] = id;
}

// saved styles are kept per component kind as "device:styleId"
export const savedKey = (device: Device, id: string) => `${device}:${id}`;
export const isSaved = (doc: WorkDoc, kind: string, device: Device, id: string) => (doc.savedStyles?.[kind] ?? []).includes(savedKey(device, id));
export function toggleSaved(doc: WorkDoc, kind: string, device: Device, id: string) {
  const all = { ...(doc.savedStyles ?? {}) };
  const list = new Set(all[kind] ?? []);
  const k = savedKey(device, id);
  if (list.has(k)) list.delete(k); else list.add(k);
  all[kind] = [...list];
  doc.savedStyles = all;
  return list.has(k);
}

// ------------------------------------------------------------------ pages
export const uniqueName = (doc: WorkDoc, base: string) => {
  let n = base, k = 2;
  while (doc.pages.some((p) => p.name === n)) n = `${base} ${k++}`;
  return n;
};
export function makePage(K: Catalog, doc: WorkDoc, kind: string): Page {
  const t = kind !== "blank" ? K.TEMPLATES[kind] : undefined;
  if (!t) return { id: "p" + uid(), kind: "custom", name: uniqueName(doc, doc.pages.length ? "New page" : "Page 1"), inNav: false, blocks: [] };
  return {
    id: "p" + uid(),
    kind,
    name: uniqueName(doc, t.name),
    inNav: t.inNav || (!doc.pages.length && /^(home|movies|shows|sports|mylist)$/.test(kind)),
    chrome: t.chrome,
    blocks: t.blocks.map(({ kind: k, ...c }) => newBlock(K, k, c)),
  };
}
export function navPages(doc: WorkDoc) {
  const o = doc.chrome?.nav?.order ?? [];
  const at = (p: Page) => { const i = o.indexOf(p.id); return i < 0 ? 1000 + doc.pages.indexOf(p) : i; };
  return [...doc.pages].sort((a, b) => at(a) - at(b));
}

// ------------------------------------------------------------------ flows: groups of pages
const FLOW_OF: Record<string, string> = {
  home: "Browse", movies: "Browse", shows: "Browse", sports: "Browse", kids: "Browse", search: "Browse", mylist: "Browse",
  detail: "Title", player: "Title",
  settings: "Account", editprofile: "Account", profiles: "Account", plans: "Account", list: "Account",
  splash: "Onboarding", onboarding: "Onboarding", signin: "Onboarding", mobile: "Onboarding", signup: "Onboarding", otp: "Onboarding", pin: "Onboarding", preferences: "Onboarding", languages: "Onboarding",
};
const FLOW_ORDER = ["Browse", "Title", "Account", "Onboarding", "Other"];
/** The document's flows, or a suggested grouping by page type until someone edits them. */
export function flowsOf(doc: WorkDoc): Flow[] {
  if (doc.flows?.length) {
    const known = new Set(doc.flows.flatMap((f) => f.pageIds));
    const flows = doc.flows.map((f) => ({ ...f, pageIds: f.pageIds.filter((id) => doc.pages.some((p) => p.id === id)) }));
    const loose = doc.pages.filter((p) => !known.has(p.id)).map((p) => p.id);
    if (loose.length) flows.push({ id: "_loose", name: "Not in a flow", pageIds: loose });
    return flows;
  }
  const by = new Map<string, string[]>();
  for (const p of doc.pages) {
    const f = FLOW_OF[p.kind] ?? "Other";
    by.set(f, [...(by.get(f) ?? []), p.id]);
  }
  return FLOW_ORDER.filter((f) => by.has(f)).map((f) => ({ id: "f-" + f.toLowerCase(), name: f, pageIds: by.get(f)! }));
}
/** Turns the suggested flows into saved ones so they can be edited. */
export function ensureFlows(doc: WorkDoc) {
  if (!doc.flows?.length) doc.flows = flowsOf(doc).filter((f) => f.id !== "_loose");
  return doc.flows;
}
export const flowOfPage = (doc: WorkDoc, pageId: string) => flowsOf(doc).find((f) => f.pageIds.includes(pageId));
export function movePageToFlow(doc: WorkDoc, pageId: string, flowId: string) {
  const flows = ensureFlows(doc);
  for (const f of flows) f.pageIds = f.pageIds.filter((x) => x !== pageId);
  const to = flows.find((f) => f.id === flowId);
  if (to) to.pageIds.push(pageId);
}
/** Moves a page one place up (-1) or down (1) within its flow. */
export function movePageInFlow(doc: WorkDoc, pageId: string, dir: -1 | 1) {
  // only pages that still exist count, so a leftover id can't swallow a move
  const ids = flowOfPage(doc, pageId)?.pageIds ?? [];
  const f = ensureFlows(doc).find((x) => x.pageIds.includes(pageId));
  const i = ids.indexOf(pageId), j = i + dir;
  if (!f || i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  f.pageIds = ids;
}
/** Copies a page to just below the original, with the connections that start from it. */
export function duplicatePage(doc: WorkDoc, pageId: string): Page | null {
  const at = doc.pages.findIndex((p) => p.id === pageId);
  if (at < 0) return null;
  const p = doc.pages[at];
  const copy: Page = { ...clone(p), id: "p" + uid(), name: uniqueName(doc, p.name + " copy") };
  const ids = new Map<string, string>();
  for (const b of copy.blocks) {
    const id = uid();
    ids.set(b.id, id);
    b.id = id;
  }
  doc.pages.splice(at + 1, 0, copy);
  const f = doc.flows?.find((x) => x.pageIds.includes(pageId));
  if (f) f.pageIds.splice(f.pageIds.indexOf(pageId) + 1, 0, copy.id);
  const own = linksOf(doc).filter((l) => l.from === pageId);
  if (own.length) doc.links = [...(doc.links ?? []), ...own.map((l) => ({ ...l, id: "l" + uid(), from: copy.id, ...(l.block ? { block: ids.get(l.block) } : {}) }))];
  return copy;
}
export function removePage(doc: WorkDoc, pageId: string) {
  doc.pages = doc.pages.filter((p) => p.id !== pageId);
  for (const f of doc.flows ?? []) f.pageIds = f.pageIds.filter((x) => x !== pageId);
  if (doc.links) doc.links = doc.links.filter((l) => l.from !== pageId && l.to !== pageId);
}

// ------------------------------------------------------------------ prototype connections
/** The connections whose pages and block still exist. */
export function linksOf(doc: WorkDoc): Link[] {
  const pages = new Map(doc.pages.map((p) => [p.id, p]));
  return (doc.links ?? []).filter((l) => pages.has(l.to) && pages.has(l.from) && (!l.block || pages.get(l.from)!.blocks.some((b) => b.id === l.block)));
}
/** Connects a page or block to a page. Each one opens a single page, so this replaces its earlier connection. */
export function setLink(doc: WorkDoc, from: string, block: string | undefined, to: string) {
  if (from === to) return;
  doc.links = [...linksOf(doc).filter((l) => l.from !== from || l.block !== block), { id: "l" + uid(), from, ...(block ? { block } : {}), to }];
}

/** A new page joins the flow of the page it was added from, or its type's usual flow. */
export function placeNewPage(doc: WorkDoc, page: Page, fromPageId?: string | null) {
  if (!doc.flows?.length) return; // suggested flows pick it up by type
  const from = fromPageId ? doc.flows.find((f) => f.pageIds.includes(fromPageId)) : undefined;
  const byType = doc.flows.find((f) => f.name === (FLOW_OF[page.kind] ?? ""));
  const target = from ?? byType ?? doc.flows[0];
  if (target) target.pageIds.push(page.id);
}

// ------------------------------------------------------------------ page styles: a page's blocks and their order
export type PageStyle = { id: string; name: string; note: string; mine?: boolean; chrome?: Page["chrome"]; blocks: { kind: string; styles?: Block["styles"]; [k: string]: unknown }[] };
const BROWSE = new Set(["home", "movies", "shows", "sports", "kids"]);
const railCount = (K: Catalog, blocks: { kind: string }[]) => blocks.filter((b) => K.COMPONENTS[b.kind]?.base === "rail").length;
const describe = (K: Catalog, blocks: { kind: string }[]) => {
  const hero = blocks.some((b) => b.kind === "hero");
  const rails = railCount(K, blocks);
  const parts = [hero ? "Hero" : null, rails ? `${rails} rail${rails === 1 ? "" : "s"}` : null].filter(Boolean);
  return parts.length ? parts.join(" + ") : `${blocks.length} block${blocks.length === 1 ? "" : "s"}`;
};
const pad = (n: number) => String(n).padStart(2, "0");
export function pageStylesFor(K: Catalog, doc: WorkDoc, page: Page): PageStyle[] {
  const t = K.TEMPLATES[page.kind];
  const list: PageStyle[] = [];
  if (t) {
    const base = t.blocks.map((b) => ({ ...b }));
    list.push({ id: `${page.kind}:01`, name: "Spotlight", note: describe(K, base), chrome: t.chrome, blocks: base });
    if (BROWSE.has(page.kind)) {
      const hero = base.find((b) => b.kind === "hero");
      const rest = base.filter((b) => b.kind !== "hero");
      const quick = rest.filter((b) => b.kind === "chips" || b.kind === "top10");
      const stack = [...(hero ? [{ ...hero, styles: { mobile: "s2", tablet: "s2", web: "s2", tv: "s2" } }] : []), ...quick, ...rest.filter((b) => !quick.includes(b))];
      list.push({ id: `${page.kind}:02`, name: "Card stack", note: describe(K, stack), chrome: t.chrome, blocks: stack });
      const editorial = [
        ...(rest.some((b) => b.kind === "feature") ? [] : [{ kind: "feature" }]),
        ...[...rest].sort((a, b) => (a.kind === "feature" ? -1 : b.kind === "feature" ? 1 : a.kind === "landscape" ? -1 : b.kind === "landscape" ? 1 : 0)),
      ].filter((b) => K.COMPONENTS[b.kind]);
      list.push({ id: `${page.kind}:03`, name: "Editorial", note: describe(K, editorial), chrome: t.chrome, blocks: editorial });
    }
  }
  for (const m of doc.pageStyles ?? []) {
    if (m.kind === page.kind || (!t && m.kind === "custom")) list.push({ id: m.id, name: m.name, note: describe(K, m.blocks), mine: true, chrome: m.chrome, blocks: m.blocks });
  }
  return list.map((s, i) => (s.mine ? s : { ...s, name: `${pad(i + 1)} · ${s.name}` }));
}
export function currentPageStyle(K: Catalog, doc: WorkDoc, page: Page): PageStyle | null {
  const list = pageStylesFor(K, doc, page);
  return list.find((s) => s.id === page.pageStyle) ?? (page.pageStyle ? null : list[0] ?? null);
}
/** Rebuilds the page's blocks in the style's order. Blocks already on the page keep their content and notes. */
export function applyPageStyle(K: Catalog, page: Page, style: PageStyle, device: Device, everyDevice: boolean) {
  const pool = [...page.blocks];
  page.blocks = style.blocks.map(({ kind, styles, ...content }) => {
    const i = pool.findIndex((b) => b.kind === kind);
    const b = i >= 0 ? pool.splice(i, 1)[0] : newBlock(K, kind, content);
    if (styles) {
      b.styles = { ...(b.styles ?? {}) };
      for (const d of everyDevice ? DEVICE_KEYS : [device]) if (styles[d]) b.styles[d] = styles[d];
    }
    return b;
  });
  page.pageStyle = style.id;
  if (style.chrome) page.chrome = style.chrome;
}
export function savePageStyle(doc: WorkDoc, page: Page, name: string): SavedPageStyle {
  const s: SavedPageStyle = {
    id: "mine:" + uid(),
    name,
    kind: page.kind,
    chrome: page.chrome,
    blocks: page.blocks.map(({ id: _id, notes: _notes, ...rest }) => clone(rest)),
  };
  doc.pageStyles = [...(doc.pageStyles ?? []), s];
  return s;
}

// ------------------------------------------------------------------ notes
export const NOTE_TYPES: [string, string][] = [["dev", "Development"], ["design", "Design"], ["req", "Requirement"], ["question", "Question"]];
export function ago(t: number) {
  const s = Math.max(1, Math.round((Date.now() - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 7) return new Date(t).toLocaleDateString(undefined, { weekday: "short" });
  return new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
export const openNotes = (blocks: Block[]) => blocks.reduce((n, b) => n + (b.notes ?? []).filter((x) => !x.done).length, 0);
