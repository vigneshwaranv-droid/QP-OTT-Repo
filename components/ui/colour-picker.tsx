"use client";

import * as React from "react";
import { ChevronDown, Pipette } from "lucide-react";
import { Popover, PopoverContent, PopoverPanel, PopoverTrigger } from "./popover";
import { hexRgb, toHex } from "../../lib/brand";
import { cn } from "../../lib/utils";

/* A Figma-style colour popover: saturation square, eyedropper + hue strip, a format-switching value
   row (Hex / RGB / HSL) and a swatch grid made from the brand's own colours. */

type Hsv = { h: number; s: number; v: number };
type Rgb = [number, number, number];
type Format = "hex" | "rgb" | "hsl";

const GREY: Rgb = [136, 136, 136];
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

function rgbToHsv(r: number, g: number, b: number): Hsv {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

function hsvToHex({ h, s, v }: Hsv) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return toHex(f(5) * 255, f(3) * 255, f(1) * 255);
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const { h, s, v } = rgbToHsv(r, g, b);
  const l = v * (1 - s / 2);
  const sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return [Math.round(h), Math.round(sl * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return toHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

/* Pointer drag over an element, reported as 0–1 fractions. Also gives arrow-key nudging. */
function useDrag(onMove: (x: number, y: number) => void) {
  const ref = React.useRef<HTMLDivElement>(null);
  const handle = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
  };
  return {
    ref,
    onPointerDown: (e: React.PointerEvent) => {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      handle(e);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) handle(e);
    },
  };
}

const thumb =
  "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_2px_6px_rgb(0_0_0/0.45)]";
const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-s3";
const field =
  "h-9 min-w-0 bg-transparent px-2 text-center font-mono text-[13px] text-fg outline-none placeholder:text-fg-3 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

/* One numeric channel (R, G, B / H, S, L). Keeps its own text while typing, commits valid numbers. */
function Channel({ label, value, max, onCommit }: { label: string; value: number; max: number; onCommit: (n: number) => void }) {
  const [draft, setDraft] = React.useState<string | null>(null);
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      className={cn(field, "w-full")}
      value={draft ?? String(value)}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const t = e.target.value.replace(/\D/g, "").slice(0, 3);
        setDraft(t);
        if (t !== "") onCommit(Math.min(max, Number(t)));
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          setDraft(null);
          onCommit(clamp(value + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1), 0, max));
        }
      }}
    />
  );
}

export function ColourPicker({
  value,
  fallback = "#888888",
  onChange,
  swatches = [],
  title,
  children,
  align = "start",
}: {
  value: string;
  fallback?: string;
  onChange: (hex: string) => void;
  swatches?: { name?: string; value: string }[];
  title: string;
  children: React.ReactNode; // the trigger button
  align?: "start" | "center" | "end";
}) {
  const rgb: Rgb = hexRgb(value) ?? hexRgb(fallback) ?? GREY;
  const current = toHex(...rgb);
  const [hsv, setHsv] = React.useState<Hsv>(() => rgbToHsv(...rgb));
  const [format, setFormat] = React.useState<Format>("hex");
  const [hexDraft, setHexDraft] = React.useState<string | null>(null);
  const mine = React.useRef(false);
  const canPick = typeof window !== "undefined" && "EyeDropper" in window;

  // follow outside changes (palette pick, import) but not our own drags, so the hue never jumps on greys
  React.useEffect(() => {
    if (mine.current) {
      mine.current = false;
      return;
    }
    setHsv((p) => {
      const n = rgbToHsv(...(hexRgb(current) ?? GREY));
      return n.s === 0 || n.v === 0 ? { ...n, h: p.h } : n;
    });
  }, [current]);

  const push = (n: Hsv) => {
    setHsv(n);
    setHexDraft(null);
    mine.current = true;
    onChange(hsvToHex(n));
  };
  // a colour that arrived as hex: keep the hue when it has none of its own
  const pushHex = (h: string) => {
    const n = rgbToHsv(...(hexRgb(h) as Rgb));
    push(n.s === 0 || n.v === 0 ? { ...n, h: hsv.h } : n);
  };

  const sv = useDrag((x, y) => push({ ...hsv, s: x, v: 1 - y }));
  const hue = useDrag((x) => push({ ...hsv, h: x * 360 }));
  const pure = hsvToHex({ h: hsv.h, s: 1, v: 1 });
  const shown = hsvToHex(hsv);
  const uniq = swatches
    .filter((s, i, a) => hexRgb(s.value) && a.findIndex((o) => o.value.toLowerCase() === s.value.toLowerCase()) === i)
    .slice(0, 24);

  const hsl = rgbToHsl(...rgb);
  const rgbField = (i: 0 | 1 | 2) => (n: number) => {
    const next = [...rgb] as Rgb;
    next[i] = n;
    pushHex(toHex(...next));
  };
  const hslField = (i: 0 | 1 | 2) => (n: number) => {
    const next = [...hsl] as [number, number, number];
    next[i] = n;
    pushHex(hslToHex(...next));
  };

  const nudgeSv = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (!d[e.key]) return;
    e.preventDefault();
    push({ ...hsv, s: clamp(hsv.s + d[e.key][0]), v: clamp(hsv.v + d[e.key][1]) });
  };
  const nudgeHue = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 1;
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0;
    if (!d) return;
    e.preventDefault();
    push({ ...hsv, h: clamp(hsv.h + d, 0, 360) });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align={align} className="w-[288px]">
        <PopoverPanel title={title} className="gap-4 p-3">
          {/* saturation / value */}
          <div
            {...sv}
            role="slider"
            tabIndex={0}
            aria-label={`${title} saturation and brightness`}
            aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
            onKeyDown={nudgeSv}
            className={cn("relative h-[168px] w-full cursor-crosshair touch-none rounded-lg", focusRing)}
            style={{ background: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,${pure})` }}
          >
            <span className={thumb} style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: shown }} />
          </div>

          {/* eyedropper + hue */}
          <div className="flex items-center gap-2.5">
            {canPick && (
              <button
                type="button"
                aria-label="Pick a colour from the screen"
                title="Pick from screen"
                onClick={async () => {
                  try {
                    const r = await new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper().open();
                    if (hexRgb(r.sRGBHex)) pushHex(r.sRGBHex.toLowerCase());
                  } catch {
                    /* cancelled */
                  }
                }}
                className={cn("grid size-8 shrink-0 place-items-center rounded-lg text-fg-2 transition-colors duration-150 hover:bg-white/[0.07] hover:text-fg", focusRing)}
              >
                <Pipette className="size-[18px]" />
              </button>
            )}
            <div
              {...hue}
              role="slider"
              tabIndex={0}
              aria-label={`${title} hue`}
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsv.h)}
              onKeyDown={nudgeHue}
              className={cn("relative h-3 min-w-0 flex-1 cursor-pointer touch-none rounded-full", focusRing)}
              style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
            >
              <span className={cn(thumb, "top-1/2")} style={{ left: `${(hsv.h / 360) * 100}%`, background: pure }} />
            </div>
          </div>

          {/* format + value */}
          <div className="flex items-center rounded-lg border border-line-strong bg-s2 transition-[border-color,box-shadow] duration-150 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15">
            <div className="relative shrink-0 border-r border-line">
              <select
                aria-label="Colour format"
                value={format}
                onChange={(e) => setFormat(e.target.value as Format)}
                className="h-9 cursor-pointer appearance-none rounded-l-lg bg-transparent pl-3 pr-7 text-[13px] text-fg outline-none hover:bg-white/[0.04]"
              >
                <option value="hex">Hex</option>
                <option value="rgb">RGB</option>
                <option value="hsl">HSL</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-fg-3" />
            </div>
            {format === "hex" && (
              <input
                aria-label={`${title} hex`}
                className={cn(field, "w-full text-left uppercase")}
                maxLength={6}
                spellCheck={false}
                value={hexDraft ?? current.slice(1)}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const t = e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 6);
                  setHexDraft(t);
                  if (t.length === 6) pushHex(`#${t.toLowerCase()}`);
                }}
                onBlur={() => setHexDraft(null)}
              />
            )}
            {format === "rgb" &&
              (["R", "G", "B"] as const).map((l, i) => (
                <Channel key={l} label={l} value={rgb[i]} max={255} onCommit={rgbField(i as 0 | 1 | 2)} />
              ))}
            {format === "hsl" &&
              (["H", "S", "L"] as const).map((l, i) => (
                <Channel key={l} label={l} value={hsl[i]} max={i === 0 ? 360 : 100} onCommit={hslField(i as 0 | 1 | 2)} />
              ))}
          </div>

          {/* brand swatches */}
          {uniq.length > 0 && (
            <div className="flex flex-col gap-2.5 border-t border-line pt-3">
              <span className="text-xs font-medium text-fg-2">In this brand</span>
              <div className="grid grid-cols-8 gap-1.5">
                {uniq.map((s) => {
                  const on = s.value.toLowerCase() === current;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      title={s.name ? `${s.name} ${s.value}` : s.value}
                      aria-label={s.name ? `${s.name} ${s.value}` : s.value}
                      aria-pressed={on}
                      onClick={() => pushHex(s.value.toLowerCase())}
                      className={cn(
                        "aspect-square rounded-md border transition-transform duration-150 hover:scale-110",
                        focusRing,
                        on ? "border-white shadow-[0_0_0_2px_var(--color-s3),0_0_0_3.5px_#fff]" : "border-white/15",
                      )}
                      style={{ background: s.value }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </PopoverPanel>
      </PopoverContent>
    </Popover>
  );
}
