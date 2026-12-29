"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Copy, Plus, Trash2, X } from "lucide-react";
import { type Block, type Flow, type Page, blockLabel, ensureFlows, flowsOf, linksOf, movePageInFlow, setLink, setVal, uid } from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { ActivePill, IconButton, RIcon } from "./parts";
import { NewPageMenu } from "./left-panel";
import { useWorkspace } from "./store";

/** Where a connection starts: a page, or one block on it. */
type Source = { page: string; block?: string };
const keyOf = (s: Source) => (s.block ? `${s.page}:${s.block}` : s.page);

const quiet = "flex h-8 items-center gap-2 rounded-ctl px-2.5 text-[13px] text-fg-3 outline-none hover:bg-white/[0.05] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent";
/** Controls that stay out of the way until their row is hovered or focused. Always there on touch screens. */
const onHover = "opacity-0 transition-opacity duration-150 group-focus-within/row:opacity-100 group-hover/row:opacity-100 [@media(hover:none)]:opacity-100";

/** Structure: every flow as a column of its pages, in order. Prototype: the same pages, joined by the taps that lead between them. */
export function Sitemap() {
  const { doc, ui, setUI, commit } = useWorkspace();
  const flows = flowsOf(doc);
  const links = useMemo(() => linksOf(doc), [doc]);
  const proto = ui.sitemap === "prototype";
  const pill = useId();
  const addFlow = () => {
    commit((d) => { ensureFlows(d).push({ id: "f" + uid(), name: "New flow", pageIds: [] }); });
    setUI({ leftTab: "flows", leftOpen: true });
  };
  return (
    <div className="flex h-full flex-col">
      <h1 className="sr-only">Sitemap</h1>
      <div className="flex shrink-0 items-center gap-4 px-8 pb-6 pt-6">
        <div role="tablist" aria-label="Sitemap mode" className="flex h-8 rounded-ctl bg-s2 p-0.5">
          {(["structure", "prototype"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={ui.sitemap === m}
              onClick={() => setUI({ sitemap: m })}
              className={cn("relative rounded-[6px] px-3 text-[13px] outline-none focus-visible:outline-2 focus-visible:outline-accent", ui.sitemap === m ? "text-fg" : "text-fg-3 hover:text-fg")}
            >
              {ui.sitemap === m && <ActivePill id={pill} />}
              <span className="relative">{m === "structure" ? "Structure" : "Prototype"}</span>
            </button>
          ))}
        </div>
        {proto && doc.pages.length > 1 && !links.length && <p className="min-w-0 truncate text-[13px] text-fg-3">Drag from a dot to another page to connect them</p>}
        <button type="button" onClick={addFlow} className={cn(quiet, "ml-auto shrink-0")}>
          <Plus className="size-4" /> New flow
        </button>
      </div>
      <div key={ui.sitemap} className="min-h-0 flex-1 animate-fade-in overflow-auto">
        {proto ? <Prototype flows={flows} /> : <Structure flows={flows} />}
      </div>
    </div>
  );
}

function FlowHead({ f }: { f: Flow }) {
  return <h2 className="mb-3 truncate px-3 text-[13px] text-fg-3">{f.name}</h2>;
}

function AddPage({ f }: { f: Flow }) {
  return (
    <NewPageMenu side="bottom" flowId={f.id}>
      <button type="button" aria-label={`Add a page to ${f.name}`} className={cn(quiet, "relative z-10 w-full")}>
        <Plus className="size-4" /> Add page
      </button>
    </NewPageMenu>
  );
}

function useOpenPage() {
  const { setUI } = useWorkspace();
  return (p: Page) => setUI({ pageId: p.id, selected: null, picker: null, view: "design" });
}

// ------------------------------------------------------------------ structure: flows and the order of their pages
function Structure({ flows }: { flows: Flow[] }) {
  const { doc } = useWorkspace();
  return (
    <div className="flex w-max items-start gap-8 px-8 pb-10">
      {flows.map((f) => {
        const pages = f.pageIds.map((id) => doc.pages.find((p) => p.id === id)).filter((p): p is Page => !!p);
        return (
          <section key={f.id} aria-label={f.name} className="w-[232px] shrink-0">
            <FlowHead f={f} />
            <ol className="mb-1.5 space-y-1.5">
              {pages.map((p, i) => <StructureCard key={p.id} p={p} index={i} count={pages.length} fixed={f.id === "_loose"} />)}
            </ol>
            {f.id !== "_loose" && <AddPage f={f} />}
          </section>
        );
      })}
      {!flows.length && <EmptyMap />}
    </div>
  );
}

function EmptyMap() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-fg-3">No pages yet</p>
      <NewPageMenu side="bottom">
        <button type="button" className={cn(quiet, "-ml-2.5")}><Plus className="size-4" /> Add page</button>
      </NewPageMenu>
    </div>
  );
}

function StructureCard({ p, index, count, fixed }: { p: Page; index: number; count: number; fixed: boolean }) {
  const { K, page, commit, copyPage, deletePage } = useWorkspace();
  const open = useOpenPage();
  return (
    <li className={cn("group/row relative rounded-card border bg-s1 transition-colors hover:border-line-strong hover:bg-s2", p.id === page?.id ? "border-line-strong" : "border-line")}>
      <button type="button" onClick={() => open(p)} title={`Design ${p.name}`} className="flex h-11 w-full items-center gap-2.5 rounded-card px-3 text-left text-[13px] text-fg outline-none focus-visible:outline-2 focus-visible:outline-accent">
        <RIcon name={K.PAGE_ICONS[p.kind] || "grid"} className="text-fg-3" />
        <span className="min-w-0 flex-1 truncate">{p.name}</span>
      </button>
      <div role="group" aria-label={`${p.name} actions`} className={cn("absolute inset-y-0 right-1.5 flex items-center rounded-r-card bg-s2 pl-1", onHover)}>
        <IconButton label={`Move ${p.name} up`} className="size-6 [&_svg]:size-3.5" disabled={fixed || index === 0} onClick={() => commit((d) => movePageInFlow(d, p.id, -1))}><ArrowUp /></IconButton>
        <IconButton label={`Move ${p.name} down`} className="size-6 [&_svg]:size-3.5" disabled={fixed || index === count - 1} onClick={() => commit((d) => movePageInFlow(d, p.id, 1))}><ArrowDown /></IconButton>
        <IconButton label={`Duplicate ${p.name}`} className="size-6 [&_svg]:size-3.5" onClick={() => copyPage(p.id)}><Copy /></IconButton>
        <IconButton label={`Remove ${p.name}`} className="size-6 hover:text-danger [&_svg]:size-3.5" onClick={() => deletePage(p.id)}><Trash2 /></IconButton>
      </div>
    </li>
  );
}

// ------------------------------------------------------------------ prototype: connections between pages
type Line = { id: string; d: string; from: string; to: string };

/** A curve from a row to a page card. Pages in the same or an earlier column are reached around the side. */
function curve(a: DOMRect, b: DOMRect, o: DOMRect) {
  const y1 = a.top + a.height / 2 - o.top;
  const y2 = b.top + 20 - o.top;
  const forward = b.left > a.right;
  const back = b.right < a.left;
  const x1 = (back ? a.left : a.right) - o.left;
  const x2 = (forward ? b.left : b.right) - o.left + (forward ? -3 : 8);
  if (!forward && !back) return `M${x1} ${y1} C${x1 + 60} ${y1} ${x2 + 60} ${y2} ${x2} ${y2}`;
  const bend = Math.max(40, Math.abs(x2 - x1) / 2) * (forward ? 1 : -1);
  return `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`;
}

function Prototype({ flows }: { flows: Flow[] }) {
  const { doc, commit, toast } = useWorkspace();
  const links = useMemo(() => linksOf(doc), [doc]);
  const board = useRef<HTMLDivElement>(null);
  const arrow = useId();
  const [lines, setLines] = useState<Line[]>([]);
  const [source, setSource] = useState<Source | null>(null);
  const [pointer, setPointer] = useState<string | null>(null); // the line that follows the pointer while dragging
  const [over, setOver] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null); // the hovered page keeps its lines bright
  const [opened, setOpened] = useState<string[]>([]); // pages listing every component, not just the connected ones

  const find = (attr: string, id: string) => board.current?.querySelector(`[data-${attr}="${CSS.escape(id)}"]`)?.getBoundingClientRect();
  const measure = useCallback(() => {
    const o = board.current?.getBoundingClientRect();
    if (!o) return;
    setLines(
      links.flatMap((l) => {
        const a = find("source", keyOf({ page: l.from, block: l.block }));
        const b = find("target", l.to);
        return a && b ? [{ id: l.id, d: curve(a, b, o), from: l.from, to: l.to }] : [];
      }),
    );
  }, [links]);
  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (board.current) ro.observe(board.current);
    return () => ro.disconnect();
  }, [measure, doc, opened]);

  const cancel = useCallback(() => {
    setSource(null);
    setPointer(null);
    setOver(null);
  }, []);
  const connect = useCallback(
    (s: Source, to: string) => {
      cancel();
      if (s.page === to) return toast("A page can't connect to itself");
      commit((d) => setLink(d, s.page, s.block, to));
    },
    [cancel, commit, toast],
  );
  const disconnect = (id: string) => commit((d) => { d.links = (d.links ?? []).filter((l) => l.id !== id); });

  useEffect(() => {
    if (!source) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [source, cancel]);

  // drag from a dot and drop on a page; a plain click on the dot leaves it waiting for a page to be picked
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDrag.current?.(), []);
  const startDrag = (s: Source, e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const [x0, y0] = [e.clientX, e.clientY];
    let moved = false;
    const pageAt = (ev: PointerEvent) => document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>("[data-target]")?.dataset.target ?? null;
    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
      moved = true;
      setSource(s);
      const o = board.current!.getBoundingClientRect();
      const [x, y] = [ev.clientX - o.left, ev.clientY - o.top];
      const [sx, sy] = [x0 - o.left, y0 - o.top];
      setPointer(`M${sx} ${sy} C${sx + (x - sx) / 2} ${sy} ${sx + (x - sx) / 2} ${y} ${x} ${y}`);
      const hit = pageAt(ev);
      setOver(hit === s.page ? null : hit);
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      stopDrag.current = null;
    };
    const onUp = (ev: PointerEvent) => {
      stop();
      if (!moved) return; // the click handler takes it from here
      const hit = pageAt(ev);
      if (hit && hit !== s.page) connect(s, hit);
      else cancel();
    };
    const onCancel = () => { stop(); cancel(); };
    stopDrag.current = stop;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  if (!flows.length) return <div className="px-8"><EmptyMap /></div>;
  return (
    <>
      <div ref={board} className={cn("relative flex w-max items-start gap-28 px-8 pb-24", pointer && "cursor-crosshair select-none")}>
        <svg aria-hidden className="pointer-events-none absolute inset-0 z-[5] size-full overflow-visible">
          <defs>
            <marker id={arrow} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M1 1 L7 4 L1 7" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
          </defs>
          {lines.map((l) => {
            const on = focus === l.from || focus === l.to;
            return <path key={l.id} d={l.d} fill="none" markerEnd={`url(#${arrow})`} className={cn("transition-[stroke,opacity] duration-150", on ? "stroke-fg" : "stroke-fg-3", focus && !on && "opacity-30")} strokeWidth={1.25} />;
          })}
        </svg>
        {pointer && (
          <svg aria-hidden className="pointer-events-none absolute inset-0 z-30 size-full overflow-visible">
            <path d={pointer} fill="none" className="stroke-fg" strokeWidth={1.5} strokeDasharray="4 4" markerEnd={`url(#${arrow})`} />
          </svg>
        )}
        {flows.map((f) => (
          <section key={f.id} aria-label={f.name} className="w-[232px] shrink-0">
            <FlowHead f={f} />
            <div className="mb-1.5 space-y-4">
              {f.pageIds.map((id) => {
                const p = doc.pages.find((x) => x.id === id);
                return p && <ProtoCard key={id} p={p} source={source} over={over === id} opened={opened.includes(id)} onToggle={() => setOpened((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]))} setFocus={setFocus} onPick={(s) => setSource((c) => (c && keyOf(c) === keyOf(s) ? null : s))} onDrag={startDrag} onConnect={(to) => source && connect(source, to)} onDisconnect={disconnect} />;
              })}
            </div>
            {f.id !== "_loose" && <AddPage f={f} />}
          </section>
        ))}
      </div>
      {source && !pointer && (
        <div role="status" className="sticky bottom-6 left-0 z-40 mx-auto flex w-max items-center gap-3 rounded-full border border-line-strong bg-s4 py-1.5 pl-4 pr-1.5 text-[13px] shadow-xl">
          Choose the page it opens
          <button type="button" onClick={cancel} className="h-7 rounded-full px-3 text-fg-2 outline-none hover:bg-white/[0.08] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">Cancel</button>
        </div>
      )}
    </>
  );
}

function ProtoCard({ p, source, over, opened, onToggle, setFocus, onPick, onDrag, onConnect, onDisconnect }: {
  p: Page;
  source: Source | null;
  over: boolean;
  opened: boolean;
  onToggle: () => void;
  setFocus: (id: string | null) => void;
  onPick: (s: Source) => void;
  onDrag: (s: Source, e: React.PointerEvent) => void;
  onConnect: (to: string) => void;
  onDisconnect: (linkId: string) => void;
}) {
  const { doc, K } = useWorkspace();
  const open = useOpenPage();
  const links = linksOf(doc).filter((l) => l.from === p.id);
  const canTake = !!source && source.page !== p.id;
  const blocks = opened ? p.blocks : p.blocks.filter((b) => b.kind === "splash" || links.some((l) => l.block === b.id));

  const row = (s: Source, label: string, body: React.ReactNode) => {
    const link = links.find((l) => l.block === s.block);
    const to = link && doc.pages.find((x) => x.id === link.to);
    const active = !!source && keyOf(source) === keyOf(s);
    return (
      <div key={keyOf(s)} data-source={keyOf(s)} className={cn("group/row relative flex items-center gap-1.5 pl-3 pr-4", s.block ? "h-7" : "h-10")}>
        {body}
        {link && to && (
          <button type="button" aria-label={`Remove the connection from ${label} to ${to.name}`} title={`Opens ${to.name}. Click to remove.`} onClick={() => onDisconnect(link.id)} className={cn("grid size-5 shrink-0 place-items-center rounded-[5px] text-fg-3 outline-none hover:text-danger focus-visible:outline-2 focus-visible:outline-accent", onHover)}>
            <X className="size-3" />
          </button>
        )}
        <button
          type="button"
          aria-label={`${link ? "Change what" : "Connect"} ${label}${link ? " opens" : " to a page"}`}
          aria-pressed={active}
          title={link ? "Drag to another page to change it" : "Drag to a page to connect"}
          onPointerDown={(e) => onDrag(s, e)}
          onClick={() => onPick(s)}
          className="group/dot absolute -right-3 top-1/2 z-10 grid size-6 -translate-y-1/2 cursor-crosshair touch-none place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className={cn("size-2 rounded-full border transition-[background-color,border-color,scale] duration-150 ease-soft group-hover/dot:scale-140 group-hover/dot:border-fg group-hover/dot:bg-fg", active ? "scale-140 border-fg bg-fg" : link ? "border-fg-3 bg-fg-3" : "border-fg-3 bg-canvas")} />
        </button>
      </div>
    );
  };

  return (
    <article
      data-target={p.id}
      aria-label={p.name}
      onPointerEnter={() => setFocus(p.id)}
      onPointerLeave={() => setFocus(null)}
      className={cn("relative z-10 rounded-card border bg-s1 transition-colors", over ? "border-fg bg-s4" : canTake ? "border-fg-3 hover:border-fg" : "border-line hover:border-line-strong")}
    >
      {row({ page: p.id }, p.name, (
        <>
          <button type="button" onClick={() => open(p)} title={`Design ${p.name}`} className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-[13px] text-fg outline-none focus-visible:underline">
            <RIcon name={K.PAGE_ICONS[p.kind] || "grid"} className="text-fg-3" />
            <span className="truncate">{p.name}</span>
          </button>
          {p.blocks.length > 0 && (
            <button type="button" aria-expanded={opened} aria-label={`${opened ? "Hide" : "Show"} components on ${p.name}`} title={opened ? "Hide components" : "Show components to connect"} onClick={onToggle} className="order-last grid size-6 shrink-0 place-items-center rounded-[5px] text-fg-3 outline-none hover:bg-white/[0.06] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
              <ChevronDown className={cn("size-3.5 transition-transform duration-150", opened && "rotate-180")} />
            </button>
          )}
        </>
      ))}
      {blocks.length > 0 && (
        <div className="pb-2">
          {blocks.map((b) => row({ page: p.id, block: b.id }, `${blockLabel(K, b)} on ${p.name}`, b.kind === "splash" ? <SplashTime key={b.id} p={p} b={b} /> : <span className="min-w-0 flex-1 truncate pl-[26px] text-xs text-fg-3">{blockLabel(K, b)}</span>))}
        </div>
      )}
      {/* while picking, the whole card is one big target */}
      {canTake && <button type="button" aria-label={`Connect to ${p.name}`} onClick={() => onConnect(p.id)} className="absolute inset-0 z-20 cursor-pointer rounded-card outline-none focus-visible:outline-2 focus-visible:outline-accent" />}
    </article>
  );
}

/** How many seconds a splash screen stays before the page it's connected to opens. */
function SplashTime({ p, b }: { p: Page; b: Block }) {
  const { commit } = useWorkspace();
  const seconds = Number(b.seconds) || 3;
  const [v, setV] = useState(String(seconds));
  useEffect(() => setV(String(seconds)), [seconds]);
  const save = () => {
    const n = v.trim() && Number.isFinite(Number(v)) ? Math.min(15, Math.max(1, Math.round(Number(v) * 2) / 2)) : seconds;
    setV(String(n));
    if (n !== seconds) commit((d) => { const x = d.pages.find((y) => y.id === p.id)?.blocks.find((y) => y.id === b.id); if (x) setVal(x, "seconds", n, "mobile", "all"); });
  };
  return (
    <label className="flex min-w-0 flex-1 items-center gap-1.5 pl-[26px] text-xs text-fg-3" title="1 to 15 seconds. Connect the dot to the page that opens next.">
      Opens next after
      <input
        type="text"
        inputMode="decimal"
        aria-label={`Seconds to show ${p.name}`}
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-6 w-9 rounded-[5px] border border-line bg-s2 text-center tabular-nums text-fg outline-none transition-colors hover:border-line-strong focus:border-fg-3"
      />
      s
    </label>
  );
}
