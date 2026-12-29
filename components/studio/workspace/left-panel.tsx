"use client";

import { useMemo, useRef, useState } from "react";
import { Boxes, Copy, FileText, Folder, FolderPlus, Layers, LayoutGrid, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import {
  type Block,
  type Page,
  blockLabel,
  chromeOf,
  eff,
  ensureFlows,
  flowsOf,
  movePageToFlow,
  styleFor,
  uid,
} from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { IconButton, RIcon, SectionTitle } from "./parts";
import { type LeftTab, useWorkspace } from "./store";

const TABS: { key: LeftTab; label: string; icon: typeof Folder }[] = [
  { key: "flows", label: "Flows", icon: Folder },
  { key: "pages", label: "Pages", icon: FileText },
  { key: "components", label: "Components", icon: LayoutGrid },
  { key: "layers", label: "Layers", icon: Layers },
];

/** The width eases between the icon rail and the full panel; each keeps its own fixed width, so nothing reflows on the way. */
export function LeftPanel() {
  const { ui } = useWorkspace();
  return (
    <div className={cn("shrink-0 overflow-hidden border-r border-line bg-canvas transition-[width] duration-[240ms] ease-soft", ui.leftOpen ? "w-[248px]" : "w-16")}>
      <LeftPanelContent key={ui.leftOpen ? "panel" : "rail"} />
    </div>
  );
}

function LeftPanelContent() {
  const { ui, setUI } = useWorkspace();
  if (!ui.leftOpen) {
    return (
      <nav aria-label="Side panel" className="flex h-full w-[63px] animate-fade-in flex-col items-center gap-1 py-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            title={t.label}
            aria-label={t.label}
            onClick={() => setUI({ leftOpen: true, leftTab: t.key })}
            className={cn("grid size-11 place-items-center rounded-ctl text-fg-2 outline-none transition-colors hover:bg-white/[0.06] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent [&_svg]:size-[18px]", ui.leftTab === t.key && "bg-s3 text-fg")}
          >
            <t.icon />
          </button>
        ))}
      </nav>
    );
  }
  return (
    <aside aria-label="Side panel" className="flex h-full w-[247px] animate-fade-in flex-col">
      <nav className="space-y-0.5 p-4 pb-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setUI({ leftTab: t.key })}
            aria-current={ui.leftTab === t.key ? "page" : undefined}
            className={cn("flex h-9 w-full items-center gap-3 rounded-ctl px-2.5 text-sm text-fg-2 outline-none transition-colors hover:bg-white/[0.05] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent [&_svg]:size-[18px]", ui.leftTab === t.key && "bg-s3 font-medium text-fg")}
          >
            <t.icon /> {t.label}
          </button>
        ))}
      </nav>
      <div className="mx-4 h-px bg-line" />
      <div key={ui.leftTab} className="min-h-0 flex-1 animate-fade-in overflow-y-auto px-2 pb-6 pt-3">
        {ui.leftTab === "flows" && <FlowsTab />}
        {ui.leftTab === "pages" && <PagesTab />}
        {ui.leftTab === "components" && <ComponentsTab />}
        {ui.leftTab === "layers" && <LayersTab />}
      </div>
    </aside>
  );
}

// ------------------------------------------------------------------ new page menu (blank or a template)
export function NewPageMenu({ children, align = "start", side = "right", flowId }: { children: React.ReactNode; align?: "start" | "end" | "center"; side?: "right" | "bottom"; /** adds the page to this flow */ flowId?: string }) {
  const { K, addPage } = useWorkspace();
  const [open, setOpen] = useState(false);
  const pick = (k: string) => {
    setOpen(false);
    addPage(k, flowId);
  };
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align={align} side={side} sideOffset={12} collisionPadding={16} className="z-50 max-h-[min(640px,80vh)] w-[300px] origin-[var(--radix-popover-content-transform-origin)] overflow-y-auto data-[state=open]:animate-menu-in data-[state=closed]:animate-menu-out rounded-card border border-line-strong bg-s2 p-2 shadow-[0_16px_40px_rgb(0_0_0/0.6)]">
          <button type="button" onClick={() => pick("blank")} className="flex w-full items-center gap-3 rounded-ctl p-2.5 text-left outline-none hover:bg-white/[0.06] focus-visible:bg-white/[0.06]">
            <span className="grid size-8 place-items-center rounded-ctl border border-dashed border-line-strong text-fg-2">
              <Plus className="size-4" />
            </span>
            <span>
              <span className="block text-sm font-medium">Blank page</span>
              <span className="block text-xs text-fg-3">Start from scratch and add components</span>
            </span>
          </button>
          {K.TEMPLATE_GROUPS.map(([g, items]) => (
            <div key={g} className="mt-2">
              <div className="px-2.5 pb-1 pt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-fg-3">{g}</div>
              <div className="grid grid-cols-2 gap-1">
                {items.map(([k, l]) => (
                  <button key={k} type="button" onClick={() => pick(k)} className="flex items-center gap-2 rounded-ctl px-2.5 py-2 text-left text-[13px] text-fg-2 outline-none hover:bg-white/[0.06] hover:text-fg focus-visible:bg-white/[0.06]">
                    <RIcon name={K.PAGE_ICONS[k] || "grid"} className="text-fg-3" />
                    <span className="truncate">{l}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

// ------------------------------------------------------------------ pages, grouped by flow
function PagesTab() {
  const { doc, page, goPage, copyPage, deletePage } = useWorkspace();
  const [q, setQ] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const flows = flowsOf(doc);
  const match = (p: Page) => !q || p.name.toLowerCase().includes(q.toLowerCase());

  const dup = (p: Page) => {
    const id = copyPage(p.id);
    if (id) goPage(id);
  };

  return (
    <div>
      <SectionTitle
        action={
          <>
            <IconButton label="Search pages" onClick={() => setQ(q === null ? "" : null)} className="size-7">
              <Search />
            </IconButton>
            <NewPageMenu>
              <IconButton label="New page" className="size-7">
                <Plus />
              </IconButton>
            </NewPageMenu>
          </>
        }
      >
        Pages
      </SectionTitle>
      {q !== null && <SearchBox value={q} onChange={setQ} placeholder="Search pages" />}
      {!doc.pages.length && <p className="px-2 py-3 text-[13px] text-fg-3">No pages yet. Use + to start from a blank page or a template.</p>}
      {flows.map((f) => {
        const pages = f.pageIds.map((id) => doc.pages.find((p) => p.id === id)).filter((p): p is Page => !!p && match(p));
        if (!pages.length) return null;
        return (
          <div key={f.id} className="mb-1">
            <div className="flex h-8 items-center gap-2 px-2 text-xs text-fg-3">
              <Folder className="size-3.5" /> {f.name}
            </div>
            {pages.map((p) => (
              <PageRow key={p.id} p={p} on={p.id === page?.id} renaming={renaming === p.id} setRenaming={setRenaming} onOpen={() => goPage(p.id)} onDup={() => dup(p)} onDel={() => deletePage(p.id)} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function PageRow({ p, on, renaming, setRenaming, onOpen, onDup, onDel }: { p: Page; on: boolean; renaming: boolean; setRenaming: (id: string | null) => void; onOpen: () => void; onDup: () => void; onDel: () => void }) {
  const { doc, K, commit } = useWorkspace();
  const flows = flowsOf(doc).filter((f) => f.id !== "_loose");
  const rename = (name: string) => {
    const n = name.trim();
    setRenaming(null);
    if (n && n !== p.name) commit((d) => { const x = d.pages.find((y) => y.id === p.id); if (x) x.name = n; });
  };
  return (
    <div className={cn("group flex h-9 items-center gap-2 rounded-ctl pl-2 pr-1 text-sm transition-colors", on ? "bg-s3 text-fg" : "text-fg-2 hover:bg-white/[0.04] hover:text-fg")}>
      <RIcon name={K.PAGE_ICONS[p.kind] || "grid"} className={on ? "text-fg" : "text-fg-3"} />
      {renaming ? (
        <input
          autoFocus
          defaultValue={p.name}
          aria-label="Page name"
          onBlur={(e) => rename(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") rename(e.currentTarget.value);
            if (e.key === "Escape") setRenaming(null);
          }}
          className="h-7 min-w-0 flex-1 rounded-[6px] border border-line-strong bg-s1 px-2 text-sm text-fg outline-none"
        />
      ) : (
        <button type="button" onClick={onOpen} onDoubleClick={() => setRenaming(p.id)} className="min-w-0 flex-1 truncate text-left outline-none focus-visible:underline" title={p.name}>
          {p.name}
        </button>
      )}
      <span className="text-xs tabular-nums text-fg-3 group-hover:hidden">{p.blocks.length}</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label={`${p.name} options`} className="hidden size-7 place-items-center rounded-[6px] text-fg-3 outline-none hover:bg-white/[0.08] hover:text-fg focus-visible:grid group-hover:grid data-[state=open]:grid">
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-52">
          <DropdownMenuItem onSelect={() => setRenaming(p.id)}><Pencil /> Rename</DropdownMenuItem>
          <DropdownMenuItem onSelect={onDup}><Copy /> Duplicate</DropdownMenuItem>
          {flows.length > 0 && <DropdownMenuSeparator />}
          {flows.map((f) => (
            <DropdownMenuItem key={f.id} disabled={f.pageIds.includes(p.id)} onSelect={() => commit((d) => movePageToFlow(d, p.id, f.id))}>
              <Folder /> Move to {f.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={onDel}><Trash2 /> Delete page</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative mx-2 mb-2">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-fg-3" />
      <input autoFocus value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-8 w-full rounded-ctl border border-line bg-s1 pl-8 pr-7 text-[13px] text-fg outline-none placeholder:text-fg-3 focus:border-fg-3" />
      {value && (
        <button type="button" aria-label="Clear" onClick={() => onChange("")} className="absolute right-1.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center text-fg-3 hover:text-fg">
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ flows
function FlowsTab() {
  const { doc, page, goPage, commit, setUI } = useWorkspace();
  const flows = flowsOf(doc);
  const [renaming, setRenaming] = useState<string | null>(null);
  const saved = !!doc.flows?.length;
  const rename = (id: string, name: string) => {
    setRenaming(null);
    const n = name.trim();
    if (!n) return;
    commit((d) => { const f = ensureFlows(d).find((x) => x.id === id); if (f) f.name = n; });
  };
  return (
    <div>
      <SectionTitle
        action={
          <IconButton
            label="New flow"
            className="size-7"
            onClick={() => {
              const id = "f" + uid();
              commit((d) => { ensureFlows(d).push({ id, name: "New flow", pageIds: [] }); });
              setRenaming(id);
            }}
          >
            <FolderPlus />
          </IconButton>
        }
      >
        Flows
      </SectionTitle>
      <p className="px-2 pb-2 text-xs text-fg-3">{saved ? "Each flow groups the pages of one journey." : "Suggested from your page types. Rename, add or move pages to make them yours."}</p>
      {flows.map((f) => (
        <div key={f.id} className="mb-2 rounded-card border border-line bg-s1/60 p-1">
          <div className="group flex h-8 items-center gap-2 px-2 text-sm">
            <Folder className="size-4 text-fg-3" />
            {renaming === f.id ? (
              <input
                autoFocus
                defaultValue={f.name}
                aria-label="Flow name"
                onBlur={(e) => rename(f.id, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") rename(f.id, e.currentTarget.value);
                  if (e.key === "Escape") setRenaming(null);
                }}
                className="h-7 min-w-0 flex-1 rounded-[6px] border border-line-strong bg-s1 px-2 text-sm text-fg outline-none"
              />
            ) : (
              <span className="min-w-0 flex-1 truncate font-medium" onDoubleClick={() => f.id !== "_loose" && setRenaming(f.id)}>{f.name}</span>
            )}
            <span className="text-xs text-fg-3">{f.pageIds.length}</span>
            {f.id !== "_loose" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" aria-label={`${f.name} options`} className="grid size-6 place-items-center rounded-[6px] text-fg-3 opacity-0 outline-none transition-[opacity,color,background-color] hover:bg-white/[0.08] hover:text-fg focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100">
                    <MoreHorizontal className="size-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onSelect={() => setRenaming(f.id)}><Pencil /> Rename</DropdownMenuItem>
                  <DropdownMenuItem tone="danger" onSelect={() => commit((d) => { d.flows = ensureFlows(d).filter((x) => x.id !== f.id); })}>
                    <Trash2 /> Delete flow
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          {f.pageIds.map((id) => {
            const p = doc.pages.find((x) => x.id === id);
            if (!p) return null;
            return (
              <button key={id} type="button" onClick={() => { goPage(id); setUI({ leftTab: "layers" }); }} className={cn("flex h-8 w-full items-center gap-2 rounded-[6px] pl-8 pr-2 text-left text-[13px] outline-none hover:bg-white/[0.05] focus-visible:bg-white/[0.05]", p.id === page?.id ? "text-fg" : "text-fg-2")}>
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                <span className="text-xs text-fg-3">{p.blocks.length}</span>
              </button>
            );
          })}
          {!f.pageIds.length && <p className="px-8 py-1.5 text-xs text-fg-3">Move pages here from their menu in Pages.</p>}
        </div>
      ))}
      {!doc.pages.length && <p className="px-2 text-[13px] text-fg-3">Add a page first.</p>}
    </div>
  );
}

// ------------------------------------------------------------------ components library
function ComponentsTab() {
  const { K, addBlock } = useWorkspace();
  const [q, setQ] = useState("");
  const groups = useMemo(
    () =>
      K.GROUPS.map(([g, keys]) => [g, keys.filter((k) => K.COMPONENTS[k] && (!q || `${K.COMPONENTS[k].label} ${K.COMPONENTS[k].hint}`.toLowerCase().includes(q.toLowerCase())))] as const).filter(([, keys]) => keys.length),
    [K, q],
  );
  return (
    <div>
      <SectionTitle>Components</SectionTitle>
      <SearchBox value={q} onChange={setQ} placeholder="Search components" />
      {groups.map(([g, keys]) => (
        <div key={g} className="mb-2">
          <div className="px-2 pb-1 pt-2 text-xs text-fg-3">{g}</div>
          {keys.map((k) => {
            const d = K.COMPONENTS[k];
            return (
              <button key={k} type="button" onClick={() => addBlock(k)} title={`Add ${d.label} · ${d.hint}`} className="group flex w-full items-center gap-2.5 rounded-ctl px-2 py-1.5 text-left outline-none hover:bg-white/[0.05] focus-visible:bg-white/[0.05]">
                <span className="grid size-8 shrink-0 place-items-center rounded-ctl border border-line bg-s2 text-fg-2 group-hover:text-fg">
                  <RIcon name={d.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] text-fg">{d.label}</span>
                  <span className="block truncate text-xs text-fg-3">{d.hint}</span>
                </span>
                <Plus className="size-4 text-fg-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            );
          })}
        </div>
      ))}
      {!groups.length && <p className="px-2 text-[13px] text-fg-3">No components match.</p>}
    </div>
  );
}

// ------------------------------------------------------------------ layers of the open page
function LayersTab() {
  const { doc, K, page, ui, setUI, select, commit } = useWorkspace();
  const drag = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  if (!page) return <p className="px-2 py-3 text-[13px] text-fg-3">No page yet.</p>;
  const c = chromeOf(K, doc);
  const bars = page.chrome !== "none";
  const move = (from: number, to: number) => {
    if (from === to || from + 1 === to) return;
    commit((d) => {
      const p = d.pages.find((x) => x.id === page.id);
      if (!p) return;
      const [b] = p.blocks.splice(from, 1);
      p.blocks.splice(to > from ? to - 1 : to, 0, b);
    });
  };
  const row = (b: Block, i: number | null) => {
    const d = K.COMPONENTS[b.kind];
    if (!d) return null;
    const st = styleFor(K, b.kind, b.styles, ui.device);
    const hidden = !!eff(K, b, ui.device).hidden;
    const notes = (b.notes ?? []).filter((n) => !n.done).length;
    const on = ui.selected === b.id;
    return (
      <div
        key={b.id}
        draggable={i !== null}
        onDragStart={(e) => { if (i === null) return; drag.current = i; e.dataTransfer.effectAllowed = "move"; }}
        onDragOver={(e) => { if (i === null || drag.current === null) return; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setOver(e.clientY < r.top + r.height / 2 ? i : i + 1); }}
        onDragEnd={() => { drag.current = null; setOver(null); }}
        onDrop={(e) => { e.preventDefault(); if (drag.current !== null && over !== null) move(drag.current, over); drag.current = null; setOver(null); }}
        className={cn("relative", i !== null && over === i && "before:absolute before:inset-x-2 before:-top-px before:h-0.5 before:rounded before:bg-fg", i !== null && over === i + 1 && i === page.blocks.length - 1 && "after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded after:bg-fg")}
      >
        <button
          type="button"
          onClick={() => select(b.id, { scroll: true })}
          className={cn("flex h-9 w-full items-center gap-2 rounded-ctl px-2 text-left text-sm outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent", on ? "bg-s3 text-fg" : "text-fg-2 hover:bg-white/[0.04] hover:text-fg", hidden && "opacity-50")}
        >
          <RIcon name={d.icon} className={on ? "text-fg" : "text-fg-3"} />
          <span className="min-w-0 flex-1 truncate">{blockLabel(K, b)}</span>
          {notes > 0 && <span className="rounded-full bg-[#f5b942] px-1.5 text-[11px] font-semibold text-black" title={`${notes} open notes`}>{notes}</span>}
          <span className="max-w-[84px] truncate text-xs text-fg-3" title={hidden ? `Hidden on this device` : st.note || st.name}>{hidden ? "Hidden" : st.note || st.name}</span>
        </button>
      </div>
    );
  };
  return (
    <div>
      <SectionTitle
        action={
          <IconButton label="Add block" className="size-7" onClick={() => setUI({ leftTab: "components" })}>
            <Plus />
          </IconButton>
        }
      >
        <span className="normal-case tracking-normal">
          <span className="uppercase tracking-[0.06em]">Layers</span> · {page.name}
        </span>
      </SectionTitle>
      {bars && row(c.topbar, null)}
      {bars && <div className="mx-2 my-1 h-px bg-line" />}
      {page.blocks.map((b, i) => row(b, i))}
      {bars && <div className="mx-2 my-1 h-px bg-line" />}
      {bars && row(c.nav, null)}
      <button type="button" onClick={() => setUI({ leftTab: "components" })} className="mt-2 flex h-9 w-full items-center gap-2 rounded-ctl border border-dashed border-line-strong px-3 text-sm text-fg-2 outline-none hover:bg-white/[0.04] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
        <Plus className="size-4" /> Add block
      </button>
      {bars && <p className="px-2 pt-3 text-xs text-fg-3"><Boxes className="mr-1 inline size-3.5" />The top bar and navigation are shared by every page.</p>}
    </div>
  );
}
