"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronRight, Copy, ExternalLink, FileText, MoreHorizontal, Shuffle, Trash2, Workflow } from "lucide-react";
import {
  type Block,
  type ContentField,
  type Media,
  type Page,
  DEVICES,
  DEVICE_KEYS,
  blockLabel,
  clone,
  currentPageStyle,
  eff,
  ensureFlows,
  flowOfPage,
  flowsOf,
  isSaved,
  movePageToFlow,
  openNotes,
  overriddenOn,
  pageStylesFor,
  sameOnEveryDevice,
  savePageStyle,
  setStyle,
  setVal,
  styleFor,
  stylesFor,
  uid,
} from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { Button } from "../../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { ActivePill, FieldLabel, IconButton, RIcon, Row, Seg, Switch, inputCls, selectCls } from "./parts";
import { ScreenFrame, type PaintOptions } from "./screen-frame";
import { StylePicker, PageStylePicker } from "./style-picker";
import { NotesPanel } from "./notes-panel";
import { useWorkspace } from "./store";
import { MediaField } from "./media-field";

export function RightPanel() {
  const { ui, setUI, page, selected, doc, K } = useWorkspace();
  const notes = page ? openNotes([...page.blocks, ...(doc.chrome?.topbar ? [doc.chrome.topbar] : []), ...(doc.chrome?.nav ? [doc.chrome.nav] : [])]) : 0;
  void K;
  const pill = useId();
  // fade when the panel shows something else, not while its values are being edited
  const showing = ui.rightTab === "notes" ? "notes" : !page ? "empty" : ui.picker === "component" && selected ? "styles" : ui.picker === "page" ? "page-styles" : (selected?.id ?? page.id);
  return (
    <aside aria-label="Style and properties" className="flex w-[320px] shrink-0 flex-col border-l border-line bg-canvas">
      <div className="p-4 pb-0">
        <div role="tablist" className="grid h-9 grid-cols-2 rounded-ctl border border-line bg-s1 p-0.5">
          {(["design", "notes"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={ui.rightTab === t}
              onClick={() => setUI({ rightTab: t })}
              className={cn("relative rounded-[6px] text-[13px] outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent", ui.rightTab === t ? "font-medium text-fg" : "text-fg-2 hover:text-fg")}
            >
              {ui.rightTab === t && <ActivePill id={pill} />}
              <span className="relative">{t === "design" ? "Style & properties" : `Notes${notes ? ` ${notes}` : ""}`}</span>
            </button>
          ))}
        </div>
      </div>
      <div key={showing} className="min-h-0 flex-1 animate-fade-in overflow-y-auto p-4">
        {ui.rightTab === "notes" ? (
          <NotesPanel />
        ) : !page ? (
          <p className="text-[13px] text-fg-3">Add a page to start. Pick a template on the canvas or use + in Pages.</p>
        ) : ui.picker === "component" && selected ? (
          <StylePicker />
        ) : ui.picker === "page" ? (
          <PageStylePicker />
        ) : selected ? (
          <BlockProps key={selected.id} />
        ) : (
          <PageProps key={page.id} page={page} />
        )}
      </div>
    </aside>
  );
}

// ------------------------------------------------------------------ the style row: thumbnail, name, shuffle, open the picker
function StyleCard({ title, sub, preview, onOpen, onShuffle, shuffleLabel }: { title: string; sub: string; preview: PaintOptions | null; onOpen: () => void; onShuffle?: () => void; shuffleLabel: string }) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-s1 p-2 pr-1.5">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-accent">
        <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded-[6px] border border-line bg-black">
          {preview && <ScreenFrame opts={preview} scale={40 / 412} lazy />}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium text-fg">{title}</span>
          <span className="block truncate text-xs text-fg-3">{sub}</span>
        </span>
      </button>
      {onShuffle && (
        <IconButton label={shuffleLabel} onClick={onShuffle}>
          <Shuffle />
        </IconButton>
      )}
      <IconButton label="See all styles" onClick={onOpen}>
        <ChevronRight />
      </IconButton>
    </div>
  );
}

// ------------------------------------------------------------------ a block, or the shared top bar / navigation
function BlockProps() {
  const ws = useWorkspace();
  const { K, doc, ui, setUI, page, selected, isChrome, commit, select } = ws;
  const b = selected as Block;
  const def = K.COMPONENTS[b.kind];
  const st = styleFor(K, b.kind, b.styles, ui.device);
  const list = stylesFor(K, b.kind, ui.device);
  const saved = list.filter((s) => isSaved(doc, b.kind, ui.device, s.id)).length;
  const every = sameOnEveryDevice(K, b);
  const values = eff(K, b, ui.device);

  const edit = (fn: (x: Block) => void) =>
    commit((d) => {
      const x = isChrome ? (b.kind === "topbar" ? d.chrome!.topbar! : d.chrome!.nav!) : d.pages.find((p) => p.id === page!.id)?.blocks.find((y) => y.id === b.id);
      if (x) fn(x);
    });
  const preview = useMemo<PaintOptions | null>(() => (page ? { doc, pageId: page.id, device: ui.device, orientation: "portrait", mode: ui.mode, scrollTo: isChrome ? null : b.id } : null), [doc, page, ui.device, ui.mode, b.id, isChrome]);
  if (!def) return null;
  const idx = page && !isChrome ? page.blocks.findIndex((x) => x.id === b.id) : -1;
  const fields = def.content.filter((c) => !c.when || c.when(values, st.preset));
  let group: string | undefined;

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-card border border-line bg-s2 text-fg">
          <RIcon name={def.icon} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-semibold">{isChrome ? def.label : blockLabel(K, b)}</h2>
          <p className="truncate text-xs text-fg-3">{def.hint} · {DEVICES[ui.device].label}</p>
        </div>
        {!isChrome && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton label="More actions">
                <MoreHorizontal />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onSelect={() => {
                  const id = uid();
                  commit((d) => {
                    const p = d.pages.find((x) => x.id === page!.id);
                    if (p) p.blocks.splice(idx + 1, 0, { ...clone(b), id, notes: [] });
                  });
                  select(id);
                }}
              >
                <Copy /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                tone="danger"
                onSelect={() => {
                  commit((d) => {
                    const p = d.pages.find((x) => x.id === page!.id);
                    if (p) p.blocks = p.blocks.filter((x) => x.id !== b.id);
                  });
                  select(null);
                }}
              >
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      {isChrome && <p className="rounded-card border border-line bg-s1 px-3 py-2 text-xs text-fg-2">Shared by every page that shows app bars. {def.note ?? ""}</p>}

      <div>
        <FieldLabel>Style</FieldLabel>
        <StyleCard
          title={`${st.name}${st.note ? " · " + st.note : ""}`}
          sub={`${list.length} style${list.length === 1 ? "" : "s"}${saved ? ` · ${saved} saved` : ""}`}
          preview={preview}
          onOpen={() => setUI({ picker: "component" })}
          shuffleLabel="Shuffle style"
          onShuffle={
            list.length > 1
              ? () => {
                  const others = list.filter((s) => s.id !== st.id);
                  const pick = others[Math.floor(Math.random() * others.length)];
                  edit((x) => setStyle(K, x, ui.device, pick.id, every));
                }
              : undefined
          }
        />
      </div>

      {!isChrome && (
        <Row label={`Show on ${DEVICES[ui.device].label}`}>
          <Switch checked={!values.hidden} onChange={(v) => edit((x) => setVal(x, "hidden", !v, ui.device, "device"))} label={`Show on ${DEVICES[ui.device].label}`} />
        </Row>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-fg-3">Content</span>
          <Seg
            label="Where edits apply"
            value={ui.scope}
            onChange={(v) => setUI({ scope: v })}
            options={[{ value: "device", label: DEVICES[ui.device].label }, { value: "all", label: "All devices" }]}
            className="h-7 [&_button]:min-w-0 [&_button]:whitespace-nowrap [&_button]:px-2 [&_button]:text-xs"
          />
        </div>
        {fields.map((f) => {
          const head = f.group && f.group !== group ? <div key={"g" + f.key} className="pt-2 text-xs font-medium text-fg-2">{f.group}</div> : null;
          group = f.group ?? group;
          return (
            <div key={f.key}>
              {head}
              <Field f={f} b={b} values={values} preset={st.preset} onChange={(v) => edit((x) => {
                // the first image or video goes on every device, until one gets its own
                const first = f.type === "media" && !x[f.key] && !overriddenOn(x, f.key).length;
                setVal(x, f.key, v, ui.device, f.shared || first ? "all" : ui.scope);
              })} onReset={() => edit((x) => { if (x.over?.[ui.device]) { delete x.over[ui.device]![f.key]; if (!Object.keys(x.over[ui.device]!).length) delete x.over[ui.device]; } })} />
            </div>
          );
        })}
      </div>

      <div className="space-y-4 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[13px] text-fg">Same style on every device</div>
            <div className="text-xs text-fg-3">Turn off to pick a style per device</div>
          </div>
          <Switch
            checked={every}
            onChange={(v) => {
              if (v) edit((x) => setStyle(K, x, ui.device, st.id, true));
            }}
            label="Same style on every device"
          />
        </div>
        <div className="space-y-1.5">
          {DEVICE_KEYS.map((d) => {
            const s = styleFor(K, b.kind, b.styles, d);
            return (
              <button key={d} type="button" onClick={() => setUI({ device: d, zoom: "fit" })} className={cn("flex h-8 w-full items-center justify-between rounded-ctl px-2.5 text-xs outline-none hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-accent", d === ui.device ? "bg-s2 text-fg" : "text-fg-3")}>
                <span>{DEVICES[d].label}</span>
                <span className="truncate pl-3">{s.name}{s.note ? ` · ${s.note}` : ""}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-xs text-fg-3">Built from {def.figma}.</p>
    </div>
  );
}

function Field({ f, b, values, preset, onChange, onReset }: { f: ContentField; b: Block; values: Record<string, unknown>; preset: Record<string, unknown>; onChange: (v: unknown, now?: boolean) => void; onReset: () => void }) {
  const { ui, doc } = useWorkspace();
  let val = values[f.key];
  if (val === undefined && f.dflt !== undefined) val = typeof f.dflt === "function" ? (f.dflt as (a: unknown, b: unknown) => unknown)(values, preset) : f.dflt;
  const ovr = overriddenOn(b, f.key);
  const opts = f.options ?? [];
  const lab = (o: string | number, i: number) => (f.labels ? f.labels[i] : String(o));
  const num = typeof opts[0] === "number";
  const dot = ovr.includes(ui.device) ? (
    <button type="button" onClick={onReset} title={`${DEVICES[ui.device].label} has its own value. Click to use the shared value.`} aria-label="Use the shared value" className="ml-1.5 inline-block size-2 rounded-full bg-[#7c8cff] align-middle" />
  ) : ovr.length ? (
    <span title={`Own value on ${ovr.map((d) => DEVICES[d].label).join(", ")}`} className="ml-1.5 inline-block size-2 rounded-full border border-[#7c8cff] align-middle" />
  ) : null;
  const id = `fld-${b.id}-${f.key}`;

  if (f.type === "images" || f.type === "navitems") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-s1 px-3 py-2.5">
        <div className="min-w-0">
          <div className="text-[13px] text-fg">{f.label}</div>
          <div className="text-xs text-fg-3">{f.type === "images" ? `${(Array.isArray(val) ? val.length : 0) || "No"} images of its own` : "Menu items and icons"}</div>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href={`/studio/c/${doc.id}/classic`}>Edit <ExternalLink /></Link>
        </Button>
      </div>
    );
  }
  if (f.type === "media") return <MediaField label={f.label} help={f.help} dot={dot} value={(val as Media | null) ?? null} onChange={(v) => onChange(v, true)} />;
  if (f.type === "toggle") {
    return (
      <Row label={f.label} hint={f.help}>
        <span className="flex items-center">
          {dot}
          <Seg label={f.label} value={!!val} onChange={(v) => onChange(v, true)} options={[{ value: true, label: "On" }, { value: false, label: "Off" }]} className="ml-2 w-[150px]" />
        </span>
      </Row>
    );
  }
  if (f.type === "seg" && opts.length <= 3 && opts.every((o, i) => lab(o, i).length <= 9)) {
    return (
      <Row label={f.label} hint={f.help}>
        <span className="flex items-center">
          {dot}
          <Seg label={f.label} value={String(val)} onChange={(v) => onChange(num ? Number(v) : v, true)} options={opts.map((o, i) => ({ value: String(o), label: lab(o, i) }))} className="ml-2 w-[150px] [&_button]:min-w-0" />
        </span>
      </Row>
    );
  }
  if (f.type === "seg" || f.type === "select") {
    return (
      <Row label={f.label} hint={f.help}>
        <span className="flex w-[150px] shrink-0 items-center">
          {dot}
          <select id={id} aria-label={f.label} value={String(val ?? "")} onChange={(e) => onChange(num ? Number(e.target.value) : e.target.value, true)} className={cn(selectCls, "ml-1.5")}>
            {opts.map((o, i) => (
              <option key={String(o)} value={String(o)}>{lab(o, i)}</option>
            ))}
          </select>
        </span>
      </Row>
    );
  }
  if (f.type === "range") {
    return (
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[13px] text-fg-2">
          <label htmlFor={id} title={f.help}>{f.label}{dot}</label>
          <span className="tabular-nums text-fg">{String(val)}{f.unit ?? ""}</span>
        </div>
        <RangeInput id={id} min={f.min} max={f.max} step={f.step ?? 1} value={Number(val ?? 0)} onCommit={(n) => onChange(n, true)} />
      </div>
    );
  }
  return <TextField id={id} f={f} value={String(val ?? "")} dot={dot} onCommit={(v) => onChange(v, true)} />;
}

/** Sliders save once you let go, so dragging doesn't fill the undo history. */
function RangeInput({ id, min, max, step, value, onCommit }: { id: string; min?: number; max?: number; step: number; value: number; onCommit: (n: number) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const done = () => v !== value && onCommit(v);
  return <input id={id} type="range" min={min} max={max} step={step} value={v} onChange={(e) => setV(Number(e.target.value))} onPointerUp={done} onKeyUp={done} onBlur={done} className="w-full accent-[#e6e7e9]" />;
}

/** Text edits repaint after a short pause, so typing doesn't fill the undo history. */
function TextField({ id, f, value, dot, onCommit }: { id: string; f: ContentField; value: string; dot: React.ReactNode; onCommit: (v: string) => void }) {
  const [v, setV] = useState(value);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const last = useRef(value);
  useEffect(() => {
    if (value !== last.current) {
      setV(value);
      last.current = value;
    }
  }, [value]);
  const push = (x: string) => {
    clearTimeout(t.current);
    if (x !== last.current) {
      last.current = x;
      onCommit(x);
    }
  };
  const change = (x: string) => {
    setV(x);
    clearTimeout(t.current);
    t.current = setTimeout(() => push(x), 450);
  };
  return (
    <div>
      <FieldLabel htmlFor={id} hint={f.help}>
        {f.label}
        {dot}
      </FieldLabel>
      {f.type === "textarea" ? (
        <textarea id={id} rows={f.rows ?? 3} value={v} onChange={(e) => change(e.target.value)} onBlur={(e) => push(e.target.value)} className={cn(inputCls, "h-auto resize-y py-2 leading-5")} />
      ) : (
        <input id={id} type="text" value={v} placeholder={f.placeholder} onChange={(e) => change(e.target.value)} onBlur={(e) => push(e.target.value)} onKeyDown={(e) => e.key === "Enter" && push(e.currentTarget.value)} className={inputCls} />
      )}
    </div>
  );
}

// ------------------------------------------------------------------ the page: name, flow, page style, app bars
function PageProps({ page }: { page: Page }) {
  const { K, doc, ui, setUI, commit, select, toast } = useWorkspace();
  const [name, setName] = useState(page.name);
  const [saving, setSaving] = useState<string | null>(null);
  const flows = flowsOf(doc).filter((f) => f.id !== "_loose");
  const flow = flowOfPage(doc, page.id);
  const ps = currentPageStyle(K, doc, page);
  const styles = pageStylesFor(K, doc, page);
  const edit = (fn: (p: Page) => void) => commit((d) => { const p = d.pages.find((x) => x.id === page.id); if (p) fn(p); });
  const preview = useMemo<PaintOptions>(() => ({ doc, pageId: page.id, device: ui.device, orientation: "portrait", mode: ui.mode }), [doc, page.id, ui.device, ui.mode]);
  const tb = styleFor(K, "topbar", doc.chrome?.topbar?.styles, ui.device);
  const nv = styleFor(K, "nav", doc.chrome?.nav?.styles, ui.device);
  const others = flowsOf(doc).find((f) => f.pageIds.includes(page.id))?.pageIds.filter((x) => x !== page.id).map((x) => doc.pages.find((p) => p.id === x)?.name).filter(Boolean) ?? [];

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-card border border-line bg-s2 text-fg">
          <FileText className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold">{page.name}</h2>
          <p className="text-xs text-fg-3">Page · {page.blocks.length} block{page.blocks.length === 1 ? "" : "s"}</p>
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="page-name">Page name</FieldLabel>
        <input
          id="page-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name.trim() && name.trim() !== page.name && edit((p) => (p.name = name.trim()))}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className={inputCls}
        />
      </div>

      <div>
        <FieldLabel htmlFor="page-flow">Flow</FieldLabel>
        <select
          id="page-flow"
          value={flow && flow.id !== "_loose" ? flow.id : ""}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "_new") {
              const id = "f" + uid();
              commit((d) => {
                ensureFlows(d).push({ id, name: "New flow", pageIds: [] });
                movePageToFlow(d, page.id, id);
              });
              setUI({ leftTab: "flows", leftOpen: true });
            } else if (v) commit((d) => movePageToFlow(d, page.id, v));
          }}
          className={cn(selectCls, "h-9")}
        >
          {!flow || flow.id === "_loose" ? <option value="">Not in a flow</option> : null}
          {flows.map((f) => (
            <option key={f.id} value={f.id}>{f.name} · {f.pageIds.length} page{f.pageIds.length === 1 ? "" : "s"}</option>
          ))}
          <option value="_new">+ New flow</option>
        </select>
        {others.length > 0 && (
          <p className="mt-1.5 flex gap-1.5 text-xs text-fg-3">
            <Workflow className="mt-0.5 size-3.5 shrink-0" />
            <span>With {others.slice(0, 3).join(", ")}{others.length > 3 ? ` and ${others.length - 3} more` : ""}. See the journey in Sitemap.</span>
          </p>
        )}
      </div>

      {ps || styles.length ? (
        <div>
          <FieldLabel>Page style</FieldLabel>
          <StyleCard
            title={ps ? ps.name : "Custom"}
            sub={ps ? ps.note : `${page.blocks.length} blocks, arranged by hand`}
            preview={preview}
            onOpen={() => setUI({ picker: "page" })}
            shuffleLabel="Shuffle page style"
          />
        </div>
      ) : null}

      <div className="space-y-2">
        <Row label="Show in navigation">
          <Switch checked={!!page.inNav} onChange={(v) => edit((p) => (p.inNav = v))} label="Show in navigation" />
        </Row>
        <Row label="Screen" hint="Full screen hides the top bar and navigation, for onboarding, sign-in and profile pickers.">
          <select aria-label="Screen" value={page.chrome ?? "auto"} onChange={(e) => edit((p) => (p.chrome = e.target.value as Page["chrome"]))} className={cn(selectCls, "w-[150px]")}>
            <option value="auto">With app bars</option>
            <option value="back">Back bar</option>
            <option value="none">Full screen</option>
          </select>
        </Row>
        <Row label="Same page style on every device" hint="Off: picking a page style only changes this device's block styles. The blocks and their order are shared.">
          <Switch checked={!!page.pageStyleEveryDevice} onChange={(v) => edit((p) => (p.pageStyleEveryDevice = v))} label="Same page style on every device" />
        </Row>
      </div>

      {page.chrome !== "none" && (
        <div className="space-y-2">
          <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-fg-3">App bars · every page</div>
          <button type="button" onClick={() => select("chrome:topbar")} className="flex h-9 w-full items-center justify-between rounded-ctl border border-line bg-s1 px-3 text-[13px] text-fg-2 outline-none hover:border-line-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
            <span>Top bar</span>
            <span className="text-xs text-fg-3">{tb.note || tb.name}</span>
          </button>
          <button type="button" onClick={() => select("chrome:nav")} className="flex h-9 w-full items-center justify-between rounded-ctl border border-line bg-s1 px-3 text-[13px] text-fg-2 outline-none hover:border-line-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
            <span>Navigation</span>
            <span className="text-xs text-fg-3">{nv.note || nv.name}</span>
          </button>
        </div>
      )}

      {saving === null ? (
        <Button variant="secondary" className="w-full" onClick={() => setSaving(`${page.name} style`)} disabled={!page.blocks.length}>
          <Bookmark /> Save as a page style
        </Button>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = saving.trim();
            if (!n) return;
            commit((d) => { const p = d.pages.find((x) => x.id === page.id); if (p) p.pageStyle = savePageStyle(d, p, n).id; });
            setSaving(null);
            toast("Saved to Mine in page styles");
          }}
        >
          <input autoFocus aria-label="Page style name" value={saving} onChange={(e) => setSaving(e.target.value)} className={inputCls} />
          <Button type="submit" variant="primary">Save</Button>
        </form>
      )}
    </div>
  );
}
