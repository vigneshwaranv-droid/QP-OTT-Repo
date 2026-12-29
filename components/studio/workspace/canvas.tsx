"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ArrowDown, ArrowUp, ChevronDown, Copy, EyeOff, Eye, GripVertical, Moon, MoreHorizontal, Plus, RotateCw, Sun, Trash2 } from "lucide-react";
import {
  type Block,
  DEVICES,
  blockLabel,
  canRotate,
  clone,
  eff,
  modesAllowed,
  orientationOf,
  setVal,
  sizeOf,
  styleFor,
  uid,
} from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { RIcon } from "./parts";
import { ScreenFrame, type HostEvent, type PaintOptions } from "./screen-frame";
import { NewPageMenu } from "./left-panel";
import { useWorkspace } from "./store";

const ZOOMS = [0.25, 0.5, 0.6, 0.75, 1, 1.25, 1.5];

export function Canvas() {
  const ws = useWorkspace();
  const { doc, K, page, ui, setUI, select, addBlock, setHost, host, selected, isChrome } = ws;
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<[number, number]>([800, 700]);
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    setBox([el.clientWidth, el.clientHeight]);
    return () => ro.disconnect();
  }, [!!page]); // the stage only exists once there's a page

  const ori = orientationOf(ui.device, ui.orientation);
  const [W, H] = sizeOf(ui.device, ori);
  const fit = Math.min(1, (box[0] - 160) / W, (box[1] - 150) / H);
  const scale = Math.max(0.1, ui.zoom === "fit" ? fit : ui.zoom);

  const opts = useMemo<PaintOptions>(
    () => ({ doc, pageId: page?.id ?? null, device: ui.device, orientation: ori, mode: ui.mode, selectable: true, showNotes: ui.rightTab === "notes" }),
    [doc, page?.id, ui.device, ori, ui.mode, ui.rightTab],
  );

  // ---- the selection box follows the block as the screen scrolls or repaints
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number; clipTop: number; clipBottom: number } | null>(null);
  const measure = useCallback(() => {
    if (!host || !ui.selected) return setRect(null);
    setRect(host.rectOf(ui.selected));
  }, [host, ui.selected]);
  useEffect(() => {
    measure();
    const t = setTimeout(measure, 380); // after fonts and images settle
    return () => clearTimeout(t);
  }, [measure, opts, scale]);
  const onEvent = useCallback(
    (e: HostEvent) => {
      if (e.type === "select") select(e.id);
      else if (e.type === "add") addBlock(e.kind);
      else if (e.type === "scroll" || e.type === "painted") measure();
    },
    [select, addBlock, measure],
  );
  useEffect(() => () => setHost(null), [setHost]);

  if (!page) return <StartApp />;

  const radius = ui.device === "mobile" ? 44 : ui.device === "tablet" ? 28 : ui.device === "web" ? 10 : 6;
  const visible = rect && rect.y + rect.h > rect.clipTop + 4 && rect.y < rect.clipBottom - 4;
  const top = rect ? Math.max(rect.y, isChrome ? rect.y : rect.clipTop) : 0;
  const bottom = rect ? Math.min(rect.y + rect.h, isChrome ? rect.y + rect.h : rect.clipBottom) : 0;
  const st = selected ? styleFor(K, selected.kind, selected.styles, ui.device) : null;
  const label = selected ? `${isChrome ? K.COMPONENTS[selected.kind]?.label : blockLabel(K, selected)}${st?.note ? " · " + st.note : st && st.id !== "s1" ? " · " + st.name : ""}` : "";

  return (
    <div ref={stage} className="relative h-full overflow-auto bg-canvas" onMouseDown={(e) => e.target === e.currentTarget && select(null)}>
      <div className="flex min-h-full min-w-full items-start justify-center px-20 pb-24 pt-[92px]" onMouseDown={(e) => e.target === e.currentTarget && select(null)}>
        <div className="relative" style={{ width: W * scale, height: H * scale }}>
          <p className="absolute -top-[60px] left-0 right-0 truncate text-center text-[13px] text-fg-3">
            <span className="font-medium text-fg">{page.name}</span> {DEVICES[ui.device].label} · {W} wide{scale < 0.999 || scale > 1.001 ? ` · shown at ${Math.round(scale * 100)}%` : ""}
          </p>
          <div
            className={cn("absolute inset-0 overflow-hidden bg-black", ui.device === "mobile" || ui.device === "tablet" ? "shadow-[0_0_0_2px_rgb(255_255_255/0.72),0_30px_80px_rgb(0_0_0/0.6)]" : "shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_30px_80px_rgb(0_0_0/0.6)]")}
            style={{ borderRadius: radius * scale }}
          >
            <ScreenFrame opts={opts} scale={scale} onHost={setHost} onEvent={onEvent} title={`${page.name} on ${DEVICES[ui.device].label}`} />
          </div>

          {selected && rect && visible && (
            <>
              <div className="pointer-events-none absolute z-10 outline outline-2 outline-white" style={{ left: rect.x * scale, top: top * scale, width: rect.w * scale, height: Math.max(0, bottom - top) * scale }} />
              <div className="pointer-events-none absolute z-20 flex h-6 max-w-[280px] -translate-y-full items-center gap-1.5 truncate rounded-[6px] bg-fg px-2 text-xs font-medium text-canvas" style={{ left: Math.max(rect.x * scale, -60), top: top * scale - 6 }}>
                <GripVertical className="size-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </div>
              {!isChrome && (
                <InsertButton at={page.blocks.findIndex((b) => b.id === selected.id) + 1} style={{ left: (rect.x + rect.w / 2) * scale - 11, top: bottom * scale - 11 }} />
              )}
            </>
          )}
          {selected && !isChrome && <BlockToolbar top={rect && visible ? Math.max(0, top * scale) : 0} />}
        </div>
      </div>
      <ViewControls fit={fit} scale={scale} />
    </div>
  );
}

function InsertButton({ at, style }: { at: number; style: React.CSSProperties }) {
  return (
    <ComponentMenu at={at} side="bottom">
      <button type="button" aria-label="Add a block below" title="Add a block below" className="absolute z-20 grid size-[22px] place-items-center rounded-full bg-fg text-canvas shadow-lg outline-none transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" style={style}>
        <Plus className="size-3.5" strokeWidth={2.5} />
      </button>
    </ComponentMenu>
  );
}

/** A compact component picker, used by the canvas + buttons. */
export function ComponentMenu({ at, children, side = "right" }: { at?: number; children: React.ReactNode; side?: "right" | "bottom" | "left" }) {
  const { K, addBlock } = useWorkspace();
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content side={side} sideOffset={10} collisionPadding={16} className="z-50 max-h-[min(560px,75vh)] w-[280px] animate-menu-in overflow-y-auto rounded-card border border-line-strong bg-s2 p-1.5 shadow-[0_16px_40px_rgb(0_0_0/0.6)]">
          {K.GROUPS.map(([g, keys]) => (
            <div key={g}>
              <div className="px-2.5 pb-1 pt-2 text-[11px] font-medium uppercase tracking-[0.06em] text-fg-3">{g}</div>
              {keys.filter((k) => K.COMPONENTS[k]).map((k) => (
                <button key={k} type="button" onClick={() => { setOpen(false); addBlock(k, at); }} className="flex w-full items-center gap-2.5 rounded-ctl px-2.5 py-1.5 text-left text-[13px] text-fg-2 outline-none hover:bg-white/[0.06] hover:text-fg focus-visible:bg-white/[0.06]">
                  <RIcon name={K.COMPONENTS[k].icon} className="text-fg-3" />
                  {K.COMPONENTS[k].label}
                </button>
              ))}
            </div>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function BlockToolbar({ top }: { top: number }) {
  const { K, page, selected, commit, select, ui } = useWorkspace();
  if (!page || !selected) return null;
  const i = page.blocks.findIndex((b) => b.id === selected.id);
  const hidden = !!eff(K, selected, ui.device).hidden;
  const pid = page.id;
  const mutate = (fn: (blocks: Block[]) => void) =>
    commit((d) => {
      const p = d.pages.find((x) => x.id === pid);
      if (p) fn(p.blocks);
    });
  const btn = "grid size-9 place-items-center rounded-ctl text-fg-2 outline-none transition-colors hover:bg-white/[0.08] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-4";
  return (
    <div className="absolute z-20 flex flex-col gap-0.5 rounded-card border border-line-strong bg-s2 p-1 shadow-xl" style={{ left: "calc(100% + 14px)", top }}>
      <button type="button" className={btn} aria-label="Move up" title="Move up" disabled={i <= 0} onClick={() => mutate((b) => { [b[i - 1], b[i]] = [b[i], b[i - 1]]; })}>
        <ArrowUp />
      </button>
      <button type="button" className={btn} aria-label="Move down" title="Move down" disabled={i >= page.blocks.length - 1} onClick={() => mutate((b) => { [b[i + 1], b[i]] = [b[i], b[i + 1]]; })}>
        <ArrowDown />
      </button>
      <ComponentMenu at={i + 1}>
        <button type="button" className={btn} aria-label="Add a block below" title="Add a block below">
          <Plus />
        </button>
      </ComponentMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className={btn} aria-label="More actions" title="More actions">
            <MoreHorizontal />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" className="w-56">
          <DropdownMenuItem
            onSelect={() => {
              const id = uid();
              mutate((b) => { b.splice(i + 1, 0, { ...clone(b[i]), id, notes: [] }); });
              select(id);
            }}
          >
            <Copy /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => mutate((b) => setVal(b[i], "hidden", !hidden, ui.device, "device"))}>
            {hidden ? <Eye /> : <EyeOff />} {hidden ? "Show" : "Hide"} on {DEVICES[ui.device].label}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={() => { mutate((b) => { b.splice(i, 1); }); select(null); }}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function ViewControls({ fit, scale }: { fit: number; scale: number }) {
  const { doc, ui, setUI } = useWorkspace();
  const modes = modesAllowed(doc);
  return (
    <div className="pointer-events-none sticky bottom-6 left-6 z-20 flex w-max items-center gap-2 pl-6">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-ctl border border-line-strong bg-s2 px-3 text-[13px] tabular-nums text-fg outline-none hover:bg-s3 focus-visible:outline-2 focus-visible:outline-accent" aria-label="Zoom">
            {Math.round(scale * 100)}% <ChevronDown className="size-4 text-fg-3" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-40">
          <DropdownMenuItem onSelect={() => setUI({ zoom: "fit" })}>Fit ({Math.round(fit * 100)}%)</DropdownMenuItem>
          <DropdownMenuSeparator />
          {ZOOMS.map((z) => (
            <DropdownMenuItem key={z} onSelect={() => setUI({ zoom: z })}>{Math.round(z * 100)}%</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {canRotate(ui.device) && (
        <button type="button" onClick={() => setUI((u) => ({ orientation: u.orientation === "portrait" ? "landscape" : "portrait", zoom: "fit" }))} className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-ctl border border-line-strong bg-s2 px-3 text-[13px] text-fg-2 outline-none hover:bg-s3 hover:text-fg focus-visible:outline-2 focus-visible:outline-accent" title="Rotate the screen">
          <RotateCw className="size-4" /> {ui.orientation === "portrait" ? "Portrait" : "Landscape"}
        </button>
      )}
      {modes.length > 1 && (
        <div role="radiogroup" aria-label="Appearance" className="pointer-events-auto flex h-9 rounded-ctl border border-line-strong bg-s2 p-0.5">
          {modes.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={ui.mode === m} aria-label={m === "dark" ? "Dark" : "Light"} title={m === "dark" ? "Dark" : "Light"} onClick={() => setUI({ mode: m })} className={cn("grid w-8 place-items-center rounded-[6px] outline-none [&_svg]:size-4", ui.mode === m ? "bg-s5 text-fg" : "text-fg-3 hover:text-fg")}>
              {m === "dark" ? <Moon /> : <Sun />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** No pages yet: pick a starting point. */
function StartApp() {
  const { doc, K, addPage } = useWorkspace();
  return (
    <div className="grid h-full place-items-center overflow-auto p-10">
      <div className="w-full max-w-2xl">
        <h1 className="text-xl font-semibold">Build {doc.name}&apos;s app</h1>
        <p className="mt-1 text-sm text-fg-2">Pick a starting point. Every component starts on Style 1 for each device, and you can change it later.</p>
        <div className="mt-6 space-y-5">
          {K.TEMPLATE_GROUPS.map(([g, items]) => (
            <div key={g}>
              <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.06em] text-fg-3">{g}</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {items.map(([k, l]) => (
                  <button key={k} type="button" onClick={() => addPage(k)} className="flex items-center gap-2.5 rounded-card border border-line bg-s1 px-3 py-3 text-left text-sm text-fg-2 outline-none transition-colors hover:border-line-strong hover:bg-s2 hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
                    <RIcon name={K.PAGE_ICONS[k] || "grid"} className="text-fg-3" />
                    {l}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <NewPageMenu align="center">
            <button type="button" className="flex h-10 items-center gap-2 rounded-ctl border border-dashed border-line-strong px-4 text-sm text-fg-2 hover:text-fg">
              <Plus className="size-4" /> Blank page or more templates
            </button>
          </NewPageMenu>
        </div>
      </div>
    </div>
  );
}
