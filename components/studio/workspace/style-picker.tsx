"use client";

import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, ChevronLeft, Search, Shuffle, X } from "lucide-react";
import {
  type Block,
  type Page,
  type PageStyle,
  type StyleDef,
  type WorkDoc,
  applyPageStyle,
  blockLabel,
  clone,
  currentPageStyle,
  pageStylesFor,
  sameOnEveryDevice,
  setStyle,
  styleFor,
  stylesFor,
  toggleSaved,
  isSaved,
  sizeOf,
} from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { Button } from "../../ui/button";
import { IconButton } from "./parts";
import { ScreenFrame, type PaintOptions } from "./screen-frame";
import { useWorkspace } from "./store";

const CARD_W = 136;

function PickerHead({ title, onBack, q, setQ, placeholder }: { title: string; onBack: () => void; q: string; setQ: (v: string) => void; placeholder: string }) {
  return (
    <>
      <div className="mb-3 flex items-center gap-1">
        <IconButton label="Back" onClick={onBack} className="-ml-2">
          <ChevronLeft />
        </IconButton>
        <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold">{title}</h2>
        <IconButton label="Close" onClick={onBack} className="-mr-1">
          <X />
        </IconButton>
      </div>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-3" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-9 w-full rounded-ctl border border-line bg-s1 pl-9 pr-3 text-[13px] text-fg outline-none placeholder:text-fg-3 focus:border-fg-3" />
      </div>
    </>
  );
}

function Tabs<T extends string>({ value, tabs, onChange }: { value: T; tabs: { key: T; label: string; n?: number }[]; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="mb-3 flex gap-5 border-b border-line">
      {tabs.map((t) => (
        <button key={t.key} role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)} className={cn("-mb-px border-b-2 pb-2 text-[13px] outline-none transition-colors focus-visible:text-fg", value === t.key ? "border-fg font-medium text-fg" : "border-transparent text-fg-3 hover:text-fg-2")}>
          {t.label}
          {t.n !== undefined && <span className="ml-1.5 text-fg-3">{t.n}</span>}
        </button>
      ))}
    </div>
  );
}

function PreviewCard({ name, on, saved, onPick, onSave, opts }: { name: string; on: boolean; saved: boolean; onPick: () => void; onSave?: () => void; opts: PaintOptions }) {
  const W = sizeOf(opts.device, opts.orientation)[0];
  return (
    <div className={cn("group relative overflow-hidden rounded-card border bg-s1 transition-colors", on ? "border-fg" : "border-line hover:border-line-strong")}>
      <div className="flex h-8 items-center gap-1.5 px-2">
        <span className="min-w-0 flex-1 truncate text-xs text-fg" title={name}>{name}</span>
        {onSave && (
          <button
            type="button"
            onClick={onSave}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${name} from Saved` : `Save ${name}`}
            title={saved ? "Saved for every page. Click to remove." : "Save for every page"}
            className={cn("flex h-5 shrink-0 items-center gap-1 rounded-[5px] px-1.5 text-[11px] outline-none focus-visible:outline-2 focus-visible:outline-accent", saved ? "bg-s4 text-fg-2" : "text-fg-3 opacity-0 hover:text-fg group-hover:opacity-100 focus-visible:opacity-100")}
          >
            {saved ? <BookmarkCheck className="size-3" /> : <Bookmark className="size-3" />}
            {saved ? "Saved" : "Save"}
          </button>
        )}
      </div>
      <button type="button" onClick={onPick} aria-label={`Use ${name}`} className="block w-full outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
        <div className="relative mx-2 mb-2 h-[200px] overflow-hidden rounded-[6px] bg-black">
          <ScreenFrame opts={opts} scale={(CARD_W - 16) / W} lazy title={`${name} preview`} />
        </div>
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ styles for one block (or the top bar / navigation)
export function StylePicker() {
  const { K, doc, ui, setUI, page, selected, isChrome, commit } = useWorkspace();
  const b = selected as Block;
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"suggested" | "saved" | "all">("suggested");
  const list = stylesFor(K, b.kind, ui.device);
  const cur = styleFor(K, b.kind, b.styles, ui.device);
  const savedList = list.filter((s) => isSaved(doc, b.kind, ui.device, s.id));
  const suggested = [...list.slice(0, 4), ...(list.slice(0, 4).some((s) => s.id === cur.id) ? [] : [cur])];
  const shown = (tab === "saved" ? savedList : tab === "all" ? list : suggested).filter((s) => !q || `${s.name} ${s.note ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const every = sameOnEveryDevice(K, b);
  const label = isChrome ? K.COMPONENTS[b.kind].label : blockLabel(K, b);

  const apply = (s: StyleDef) =>
    commit((d) => {
      const x = isChrome ? (b.kind === "topbar" ? d.chrome!.topbar! : d.chrome!.nav!) : d.pages.find((p) => p.id === page!.id)?.blocks.find((y) => y.id === b.id);
      if (x) setStyle(K, x, ui.device, s.id, every);
    });
  const previewFor = (s: StyleDef): PaintOptions => {
    const d = clone(doc) as WorkDoc;
    if (isChrome) {
      d.chrome = { ...(d.chrome ?? {}) };
      const key = b.kind as "topbar" | "nav";
      d.chrome[key] = { ...(d.chrome[key] ?? (b as Block)), styles: { ...(b.styles ?? {}), [ui.device]: s.id } } as Block;
      return { doc: d, pageId: page?.id, device: ui.device, orientation: "portrait", mode: ui.mode };
    }
    const p = d.pages.find((x) => x.id === page!.id)!;
    const x = p.blocks.find((y) => y.id === b.id)!;
    x.styles = { ...(x.styles ?? {}), [ui.device]: s.id };
    return { doc: d, page: p, device: ui.device, orientation: "portrait", mode: ui.mode, scrollTo: b.id };
  };
  // previews are rebuilt only when the content behind them changes
  const key = JSON.stringify([page?.id, b, ui.device, ui.mode, doc.brand, doc.images, doc.chrome]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const previews = useMemo(() => new Map(list.map((s) => [s.id, previewFor(s)])), [key]);

  return (
    <div className="flex min-h-full flex-col">
      <PickerHead title={`${label} styles`} onBack={() => setUI({ picker: null })} q={q} setQ={setQ} placeholder={`Search ${label.toLowerCase()} styles`} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: "suggested", label: "Suggested" }, { key: "saved", label: "Saved", n: savedList.length }, { key: "all", label: "All", n: list.length }]} />
      <div className="grid grid-cols-2 gap-2">
        {shown.map((s) => (
          <PreviewCard
            key={s.id}
            name={s.note ?? s.name}
            on={s.id === cur.id}
            saved={isSaved(doc, b.kind, ui.device, s.id)}
            onPick={() => apply(s)}
            onSave={() => commit((d) => { toggleSaved(d, b.kind, ui.device, s.id); })}
            opts={previews.get(s.id)!}
          />
        ))}
      </div>
      {!shown.length && <p className="py-6 text-center text-[13px] text-fg-3">{tab === "saved" ? "No saved styles yet. Use Save on a style to keep it for every page." : "No styles match."}</p>}
      <p className="mt-3 text-xs text-fg-3">Click a style to apply it{every ? " on every device" : ` on ${ui.device === "tv" ? "TV" : ui.device[0].toUpperCase() + ui.device.slice(1)}`}. Save keeps it in Saved for every page.</p>
      <div className="flex-1" />
      <Button
        variant="secondary"
        className="sticky bottom-0 mt-4 w-full"
        disabled={list.length < 2}
        onClick={() => {
          const others = list.filter((s) => s.id !== cur.id);
          apply(others[Math.floor(Math.random() * others.length)]);
        }}
      >
        <Shuffle /> Shuffle style
      </Button>
    </div>
  );
}

// ------------------------------------------------------------------ page styles: the page's blocks and their order
export function PageStylePicker() {
  const { K, doc, ui, setUI, page, commit, toast } = useWorkspace();
  const p = page as Page;
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"suggested" | "saved" | "mine">("suggested");
  const all = pageStylesFor(K, doc, p);
  const cur = currentPageStyle(K, doc, p);
  const savedKind = `page:${p.kind}`;
  const isPinned = (s: PageStyle) => (doc.savedStyles?.[savedKind] ?? []).includes(s.id);
  const suggested = all.filter((s) => !s.mine);
  const mine = all.filter((s) => s.mine);
  const pinned = all.filter(isPinned);
  const shown = (tab === "mine" ? mine : tab === "saved" ? pinned : suggested).filter((s) => !q || `${s.name} ${s.note}`.toLowerCase().includes(q.toLowerCase()));
  const every = !!p.pageStyleEveryDevice;

  const apply = (s: PageStyle) => {
    commit((d) => {
      const x = d.pages.find((y) => y.id === p.id);
      if (x) applyPageStyle(K, x, s, ui.device, every);
    });
    toast(`${s.name} applied. Blocks you'd edited keep their content.`);
  };
  const key = JSON.stringify([p, ui.device, ui.mode, doc.brand, doc.images, doc.chrome, doc.pageStyles]);
  const previews = useMemo(() => {
    const m = new Map<string, PaintOptions>();
    for (const s of all) {
      const d = clone(doc) as WorkDoc;
      const x = d.pages.find((y) => y.id === p.id)!;
      applyPageStyle(K, x, s, ui.device, every);
      m.set(s.id, { doc: d, page: x, device: ui.device, orientation: "portrait", mode: ui.mode });
    }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div className="flex min-h-full flex-col">
      <PickerHead title={`${p.name} page styles`} onBack={() => setUI({ picker: null })} q={q} setQ={setQ} placeholder="Search page styles" />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: "suggested", label: "Suggested" }, { key: "saved", label: "Saved", n: pinned.length }, { key: "mine", label: "Mine", n: mine.length }]} />
      <div className="grid grid-cols-2 gap-2">
        {shown.map((s) => (
          <PreviewCard
            key={s.id}
            name={s.name}
            on={s.id === cur?.id}
            saved={isPinned(s)}
            onPick={() => apply(s)}
            onSave={() =>
              commit((d) => {
                const all2 = { ...(d.savedStyles ?? {}) };
                const set = new Set(all2[savedKind] ?? []);
                if (set.has(s.id)) set.delete(s.id); else set.add(s.id);
                all2[savedKind] = [...set];
                d.savedStyles = all2;
              })
            }
            opts={previews.get(s.id)!}
          />
        ))}
      </div>
      {!shown.length && (
        <p className="py-6 text-center text-[13px] text-fg-3">
          {tab === "mine" ? "Nothing here yet. Use Save as a page style on any page to reuse its layout." : tab === "saved" ? "No saved page styles yet." : "This page type has no ready-made styles yet. Save your own from the page settings."}
        </p>
      )}
      <p className="mt-3 text-xs text-fg-3">A page style sets the page&apos;s blocks and their order. Blocks you changed keep your edits.</p>
      <div className="flex-1" />
      <Button
        variant="secondary"
        className="sticky bottom-0 mt-4 w-full"
        disabled={all.length < 2}
        onClick={() => {
          const others = all.filter((s) => s.id !== cur?.id);
          apply(others[Math.floor(Math.random() * others.length)]);
        }}
      >
        <Shuffle /> Shuffle page style
      </Button>
    </div>
  );
}
