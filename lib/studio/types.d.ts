// Globals shared with the plain-JavaScript editor in site/studio (render.js, catalog.js).

interface RenderCtx {
  device: "mobile" | "tablet" | "web" | "tv";
  orientation?: "portrait" | "landscape";
}

/** A placed component: its saved content plus the chosen style preset. */
interface Block {
  [prop: string]: any;
}

interface TitleInfo {
  s: number;
  type: string;
  t: string;
  genres: string[];
  meta: string[];
  desc: string;
  live?: boolean;
  series?: boolean;
  age?: string;
  dur?: string;
  score?: string[];
}

type BannerAction = "Link" | "Logo" | "Check" | "Badge" | "Icon";
interface Banner { id: string; group: string; tone: string; msg: string; act: BannerAction; label: string }
interface DetailCard { id: string; cat: string; title: string; cta: string }

type Renderer = (b: Block, ctx: RenderCtx) => string;

interface QPRender {
  RENDER: Record<string, Renderer>;
  ICONS: Record<string, string>;
  TITLES: [title: string, subtitle: string][];
  PAL: [string, string][];
  register(name: string, fn: Renderer): void;
  icon(name: string, cls?: string): string;
  esc(value: unknown): string;
  art(seed: number, ratio: string, cls?: string, inner?: string): string;
  btn(label: string, kind?: string, icon?: string | null, size?: string): string;
  iconBtn(icon: string, kind?: string, size?: string): string;
  titleOf(seed: number, ratio: string): [string, string];
  pickImg(b: Block, offset: number, ratio: string): { genres?: string[]; rating?: string; description?: string } | null | undefined;
  BANNERS: Banner[];
  DCARDS: DetailCard[];
  PROOF: Record<string, [string, string, string]>;
}

interface ContentField {
  key: string;
  label: string;
  type: string;
  options?: (string | number)[];
  labels?: string[];
  help?: string;
  placeholder?: string;
  rows?: number;
  when?: (b: Block, style?: Block) => unknown;
}

interface ComponentDef {
  label: string;
  hint: string;
  icon: string;
  group: string;
  base: string;
  figma: string;
  mobileOnly?: boolean;
  defaults: Record<string, unknown>;
  content: ContentField[];
}

interface Style { id: string; name: string; note: string; preset: Record<string, unknown> }

interface QPCatalog {
  COMPONENTS: Record<string, ComponentDef>;
  STYLES: Record<string, Record<RenderCtx["device"], Style[]>>;
  GROUPS: [string, string[]][];
  TEMPLATES: Record<string, unknown>;
  TEMPLATE_GROUPS: [string, string[][]][];
  PAGE_ICONS: Record<string, string>;
}

interface Window {
  QPRender: QPRender;
  QPCatalog: QPCatalog;
}
