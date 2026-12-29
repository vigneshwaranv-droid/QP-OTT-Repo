"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ArrowDown, ArrowUp, ChevronDown, Copy, EyeOff, Eye, GripVertical, Moon, MoreHorizontal, Plus, RotateCw, Sun, Trash2 } from "lucide-react";
import {
  type Block,
  type Device,
  DEVICES,
  DEVICE_KEYS,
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
import { ActivePill, RIcon } from "./parts";
import { ScreenFrame, type HostEvent, type PaintOptions, type ScreenHost } from "./screen-frame";
import { NewPageMenu } from "./left-panel";
import { useWorkspace } from "./store";

const ZOOMS = [0.25, 0.5, 0.6, 0.75, 1, 1.25, 1.5];
const ALL_ZOOMS = [1, 1.5, 2, 3];
const GAP = 24, SIDE = 32; // between and beside the side-by-side screens

export function Canvas() {
  const { page, ui, select, setHost } = useWorkspace();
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
  useEffect(() => () => setHost(null), [setHost]);

  // the device that was just clicked keeps its scroll position; the others move to the same block
  const clicked = useRef<Device | null>(null);
  useEffect(() => { clicked.current = null; }, [ui.selected]);

  if (!page) return <StartApp />;

  const all = ui.allDevices;
  const [W, H] = sizeOf(ui.device, orientationOf(ui.device, ui.orientation));
  const fit = Math.min(1, (box[0] - 160) / W, (box[1] - 150) / H);
  // side by side: wide screens share one height, upright ones are taller so they stay readable
  const row = DEVICE_KEYS.map((device) => {
    const [w, h] = sizeOf(device, orientationOf(device, ui.orientation));
    return { device, w, h, tall: h > w ? 1.5 : 1 };
  });
  const unit = Math.min(
    (box[0] - 2 * SIDE - GAP * (row.length - 1)) / row.reduce((n, r) => n + (r.w / r.h) * r.tall, 0),
    (box[1] - 220) / Math.max(...row.map((r) => r.tall)),
  );
  const screens = all
    ? row.map((r) => ({ device: r.device, scale: Math.max(0.04, Math.min(1, ((unit * r.tall) / r.h) * ui.allZoom)) }))
    : [{ device: ui.device, scale: Math.max(0.1, ui.zoom === "fit" ? fit : ui.zoom) }];
  const scale = screens.find((x) => x.device === ui.device)!.scale;
  const clear = (e: React.MouseEvent) => e.target === e.currentTarget && select(null);

  return (
    <div ref={stage} className="relative h-full overflow-auto bg-canvas" onMouseDown={clear}>
      <div
        className={cn("flex min-h-full items-start pb-24", all ? "w-max min-w-full pt-[72px]" : "min-w-full justify-center px-20 pt-[92px]")}
        style={all ? { gap: GAP, paddingInline: SIDE, justifyContent: "safe center" } : undefined}
        onMouseDown={clear}
      >
        {screens.map((x) => (
          <DeviceScreen key={all ? x.device : "one"} device={x.device} scale={x.scale} clicked={clicked} />
        ))}
      </div>
      <ViewControls fit={fit} scale={scale} />
    </div>
  );
}

/** The page on one device, with the selection drawn over it. The device being edited also gets the block tools. */
function DeviceScreen({ device, scale, clicked }: { device: Device; scale: number; clicked: React.RefObject<Device | null> }) {
  const { doc, K, page, ui, setUI, select, addBlock, setHost, selected, isChrome } = useWorkspace();
  const all = ui.allDevices;
  const active = device === ui.device;
  const ori = orientationOf(device, ui.orientation);
  const [W, H] = sizeOf(device, ori);
  const [host, setOwnHost] = useState<ScreenHost | null>(null);
  useEffect(() => { if (active) setHost(host); }, [active, host, setHost]);

  const opts = useMemo<PaintOptions>(
    () => ({ doc, pageId: page?.id ?? null, device, orientation: ori, mode: ui.mode, selectable: true, showNotes: ui.rightTab === "notes" }),
    [doc, page?.id, device, ori, ui.mode, ui.rightTab],
  );

  const at = page?.blocks.findIndex((b) => b.id === ui.selected);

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
  useEffect(() => {
    if (all && host && ui.selected && clicked.current !== device) host.scrollToBlock(ui.selected);
  }, [all, host, ui.selected, device, clicked, ori, at]); // also after the block moves or the screen turns
  const onEvent = useCallback(
    (e: HostEvent) => {
      if (e.type === "select" || e.type === "add") {
        clicked.current = device;
        setUI({ device });
      }
      if (e.type === "select") select(e.id);
      else if (e.type === "add") addBlock(e.kind);
      else if (e.type === "scroll" || e.type === "painted") measure();
    },
    [select, addBlock, measure, setUI, device, clicked],
  );

  if (!page) return null;
  const upright = device === "mobile" || device === "tablet";
  const radius = device === "mobile" ? 44 : device === "tablet" ? 28 : device === "web" ? 10 : 6;
  const visible = rect && rect.y + rect.h > rect.clipTop + 4 && rect.y < rect.clipBottom - 4;
  const top = rect ? Math.max(rect.y, isChrome ? rect.y : rect.clipTop) : 0;
  const bottom = rect ? Math.min(rect.y + rect.h, isChrome ? rect.y + rect.h : rect.clipBottom) : 0;
  const st = selected ? styleFor(K, selected.kind, selected.styles, device) : null;
  const label = selected ? `${isChrome ? K.COMPONENTS[selected.kind]?.label : blockLabel(K, selected)}${all ? "" : st?.note ? " · " + st.note : st && st.id !== "s1" ? " · " + st.name : ""}` : "";

  return (
    <section aria-label={DEVICES[device].label} className={cn("relative shrink-0", active && "z-10")} style={{ width: W * scale, height: H * scale }}>
      {all ? (
        <button
          type="button"
          onClick={() => setUI({ allDevices: false, device, zoom: "fit" })}
          title={`Open ${DEVICES[device].label} on its own`}
          className={cn("absolute -top-9 left-0 h-6 max-w-full truncate rounded-[6px] text-[13px] outline-none transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-accent", active ? "font-medium text-fg" : "text-fg-3")}
        >
          {DEVICES[device].label}
        </button>
      ) : (
        <p className="absolute -top-[60px] left-0 right-0 truncate text-center text-[13px] text-fg-3">
          <span className="font-medium text-fg">{page.name}</span> {DEVICES[device].label} · {W} wide{scale < 0.999 || scale > 1.001 ? ` · shown at ${Math.round(scale * 100)}%` : ""}
        </p>
      )}
      <div
        className={cn("absolute inset-0 overflow-hidden bg-black", all ? (active ? "shadow-[0_0_0_1.5px_rgb(255_255_255/0.72)]" : "shadow-[0_0_0_1px_rgb(255_255_255/0.18)]") : upright ? "shadow-[0_0_0_2px_rgb(255_255_255/0.72),0_30px_80px_rgb(0_0_0/0.6)]" : "shadow-[0_0_0_1px_rgb(255_255_255/0.14),0_30px_80px_rgb(0_0_0/0.6)]")}
        style={{ borderRadius: radius * scale }}
      >
        <ScreenFrame opts={opts} scale={scale} onHost={setOwnHost} onEvent={onEvent} title={`${page.name} on ${DEVICES[device].label}`} />
      </div>

      {selected && rect && visible && (
        <>
          <div className={cn("pointer-events-none absolute z-10 outline outline-white", active ? "outline-2" : "outline-1 opacity-70")} style={{ left: rect.x * scale, top: top * scale, width: rect.w * scale, height: Math.max(0, bottom - top) * scale }} />
          {active && (
            <div className="pointer-events-none absolute z-20 flex h-6 max-w-[280px] -translate-y-full items-center gap-1.5 truncate rounded-[6px] bg-fg px-2 text-xs font-medium text-canvas" style={{ left: Math.max(rect.x * scale, -60), top: top * scale - 6, maxWidth: all ? Math.max(96, W * scale) : undefined }}>
              <GripVertical className="size-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </div>
          )}
          {active && !isChrome && (
            <InsertButton at={page.blocks.findIndex((b) => b.id === selected.id) + 1} style={{ left: (rect.x + rect.w / 2) * scale - 11, top: bottom * scale - 11 }} />
          )}
        </>
      )}
      {active && selected && !isChrome && <BlockToolbar top={rect && visible ? Math.max(0, top * scale) : 0} />}
    </section>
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
        <Popover.Content side={side} sideOffset={10} collisionPadding={16} className="z-50 max-h-[min(560px,75vh)] w-[280px] origin-[var(--radix-popover-content-transform-origin)] overflow-y-auto data-[state=open]:animate-menu-in data-[state=closed]:animate-menu-out rounded-card border border-line-strong bg-s2 p-1.5 shadow-[0_16px_40px_rgb(0_0_0/0.6)]">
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
  const row = ui.allDevices; // side by side there's no room beside a screen, so the toolbar sits below it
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
    <div role="group" aria-label="Block actions" className={cn("absolute z-20 flex gap-0.5 rounded-card border border-line-strong bg-s2 p-1 shadow-xl", row ? "left-1/2 top-[calc(100%+16px)] -translate-x-1/2" : "left-[calc(100%+14px)] flex-col")} style={row ? undefined : { top }}>
      <button type="button" className={btn} aria-label="Move up" title="Move up" disabled={i <= 0} onClick={() => mutate((b) => { [b[i - 1], b[i]] = [b[i], b[i - 1]]; })}>
        <ArrowUp />
      </button>
      <button type="button" className={btn} aria-label="Move down" title="Move down" disabled={i >= page.blocks.length - 1} onClick={() => mutate((b) => { [b[i + 1], b[i]] = [b[i], b[i + 1]]; })}>
        <ArrowDown />
      </button>
      <ComponentMenu at={i + 1} side={row ? "bottom" : "right"}>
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
        <DropdownMenuContent side={row ? "bottom" : "right"} align="start" className="w-56">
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
  const pill = useId();
  return (
    <div className="pointer-events-none sticky bottom-6 left-6 z-20 flex w-max items-center gap-2 pl-6">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-ctl border border-line-strong bg-s2 px-3 text-[13px] tabular-nums text-fg outline-none hover:bg-s3 focus-visible:outline-2 focus-visible:outline-accent" aria-label="Zoom">
            {!ui.allDevices ? `${Math.round(scale * 100)}%` : ui.allZoom === 1 ? "Fit" : `${ui.allZoom}×`} <ChevronDown className="size-4 text-fg-3" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" className="w-40">
          {ui.allDevices ? (
            ALL_ZOOMS.map((z) => (
              <DropdownMenuItem key={z} onSelect={() => setUI({ allZoom: z })}>{z === 1 ? "Fit all devices" : `${z}× larger`}</DropdownMenuItem>
            ))
          ) : (
            <>
              <DropdownMenuItem onSelect={() => setUI({ zoom: "fit" })}>Fit ({Math.round(fit * 100)}%)</DropdownMenuItem>
              <DropdownMenuSeparator />
              {ZOOMS.map((z) => (
                <DropdownMenuItem key={z} onSelect={() => setUI({ zoom: z })}>{Math.round(z * 100)}%</DropdownMenuItem>
              ))}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {(ui.allDevices || canRotate(ui.device)) && (
        <button type="button" onClick={() => setUI((u) => ({ orientation: u.orientation === "portrait" ? "landscape" : "portrait", zoom: "fit" }))} className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-ctl border border-line-strong bg-s2 px-3 text-[13px] text-fg-2 outline-none hover:bg-s3 hover:text-fg focus-visible:outline-2 focus-visible:outline-accent" title={ui.allDevices ? "Rotate the mobile and tablet screens" : "Rotate the screen"}>
          <RotateCw className="size-4" /> {ui.orientation === "portrait" ? "Portrait" : "Landscape"}
        </button>
      )}
      {modes.length > 1 && (
        <div role="radiogroup" aria-label="Appearance" className="pointer-events-auto flex h-9 rounded-ctl border border-line-strong bg-s2 p-0.5">
          {modes.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={ui.mode === m} aria-label={m === "dark" ? "Dark" : "Light"} title={m === "dark" ? "Dark" : "Light"} onClick={() => setUI({ mode: m })} className={cn("relative grid w-8 place-items-center rounded-[6px] outline-none [&_svg]:size-4", ui.mode === m ? "text-fg" : "text-fg-3 hover:text-fg")}>
              {ui.mode === m && <ActivePill id={pill} />}
              {m === "dark" ? <Moon className="relative" /> : <Sun className="relative" />}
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
              <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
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
