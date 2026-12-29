"use client";

import { useState } from "react";
import { ArrowUp, EyeOff } from "lucide-react";
import { type Block, type Note, DEVICES, DEVICE_KEYS, NOTE_TYPES, ago, blockLabel, chromeOf, uid } from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { selectCls } from "./parts";
import { useWorkspace } from "./store";

const initials = (n?: string) =>
  (n || "?")
    .split(/\s+/)
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Customisation notes on blocks: for the team only, never shown on client links. */
export function NotesPanel() {
  const { K, doc, page, selected, isChrome, ui, me, commit, select } = useWorkspace();
  const [text, setText] = useState("");
  const [type, setType] = useState("design");
  const [device, setDevice] = useState<string>("all");
  if (!page) return <p className="text-[13px] text-fg-3">Add a page first.</p>;
  const c = chromeOf(K, doc);
  const targets: Block[] = [...page.blocks, c.topbar, c.nav];
  const label = (b: Block) => (b.id.startsWith("chrome:") ? K.COMPONENTS[b.kind]?.label ?? b.kind : blockLabel(K, b));
  const items = targets.flatMap((b) => (b.notes ?? []).map((n) => ({ b, n })));
  const ordered = [...items.filter((x) => x.b.id === selected?.id), ...items.filter((x) => x.b.id !== selected?.id)].sort((a, z) => Number(!!a.n.done) - Number(!!z.n.done));
  const open = items.filter((x) => !x.n.done).length;

  const edit = (b: Block, fn: (notes: Note[]) => Note[]) =>
    commit((d) => {
      const x = b.id.startsWith("chrome:") ? (b.kind === "topbar" ? d.chrome!.topbar! : d.chrome!.nav!) : d.pages.find((p) => p.id === page.id)?.blocks.find((y) => y.id === b.id);
      if (x) x.notes = fn(x.notes ?? []);
    });
  const post = () => {
    const t = text.trim();
    if (!t || !selected) return;
    edit(selected, (ns) => [...ns, { id: uid(), text: t, type, device, by: me, at: Date.now() }]);
    setText("");
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold">Customisation notes</h2>
        <span className="text-xs text-fg-3">{open} open</span>
      </div>
      <p className="mb-3 flex gap-2 rounded-card border border-line bg-s1 px-3 py-2.5 text-xs text-fg-2">
        <EyeOff className="mt-0.5 size-3.5 shrink-0" />
        Only your team sees notes. Client links never show them.
      </p>
      <div className="space-y-2">
        {ordered.map(({ b, n }) => (
          <article key={n.id} className={cn("rounded-card border border-line bg-s1 p-3", n.done && "opacity-70")}>
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-s4 text-[11px] font-semibold text-fg">{initials(n.by)}</span>
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{n.by || "Someone"}</span>
              <span className="text-xs text-fg-3">{ago(n.at)}</span>
            </div>
            <button type="button" onClick={() => select(b.id, { scroll: true })} className="mt-2 inline-flex max-w-full rounded-[5px] bg-s3 px-1.5 py-0.5 text-xs text-fg-2 outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
              <span className="truncate">
                {label(b)} · {n.device && n.device !== "all" ? DEVICES[n.device as keyof typeof DEVICES]?.label ?? n.device : "All devices"} · {(NOTE_TYPES.find(([k]) => k === n.type) ?? [0, "Note"])[1]}
              </span>
            </button>
            <p className="mt-2 whitespace-pre-wrap text-[13px] leading-5 text-fg">{n.text}</p>
            <div className="mt-2 flex items-center gap-3 text-xs">
              {n.done ? <span className="text-ok">Resolved{n.doneBy ? ` by ${String(n.doneBy)}` : ""}</span> : null}
              <span className="flex-1" />
              <button type="button" className="text-fg-3 hover:text-fg" onClick={() => edit(b, (ns) => ns.map((x) => (x.id === n.id ? { ...x, done: !x.done, doneBy: !x.done ? me : undefined } : x)))}>
                {n.done ? "Reopen" : "Resolve"}
              </button>
              <button type="button" className="text-fg-3 hover:text-danger" onClick={() => edit(b, (ns) => ns.filter((x) => x.id !== n.id))}>
                Delete
              </button>
            </div>
          </article>
        ))}
        {!items.length && <p className="py-4 text-center text-[13px] text-fg-3">No notes on {page.name} yet.</p>}
      </div>
      <div className="flex-1" />
      <div className="sticky bottom-0 mt-4 space-y-2 bg-canvas pt-2">
        {selected ? (
          <>
            <div className="flex gap-2">
              <select aria-label="Note type" value={type} onChange={(e) => setType(e.target.value)} className={selectCls}>
                {NOTE_TYPES.map(([k, l]) => (
                  <option key={k} value={k}>{l}</option>
                ))}
              </select>
              <select aria-label="Device" value={device} onChange={(e) => setDevice(e.target.value)} className={selectCls}>
                <option value="all">All devices</option>
                {DEVICE_KEYS.map((d) => (
                  <option key={d} value={d}>{DEVICES[d].label}{d === ui.device ? " (this one)" : ""}</option>
                ))}
              </select>
            </div>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    post();
                  }
                }}
                rows={2}
                placeholder={`Add a note to ${isChrome ? K.COMPONENTS[selected.kind]?.label : blockLabel(K, selected)}…`}
                aria-label="New note"
                className="block w-full resize-none rounded-card border border-line bg-s1 py-2.5 pl-3 pr-11 text-[13px] text-fg outline-none placeholder:text-fg-3 focus:border-fg-3"
              />
              <button type="button" onClick={post} disabled={!text.trim()} aria-label="Post note" className="absolute bottom-2 right-2 grid size-7 place-items-center rounded-full bg-fg text-canvas disabled:opacity-30">
                <ArrowUp className="size-4" />
              </button>
            </div>
          </>
        ) : (
          <p className="rounded-card border border-dashed border-line-strong px-3 py-3 text-center text-xs text-fg-3">Select a block on the screen to add a note to it.</p>
        )}
      </div>
    </div>
  );
}
