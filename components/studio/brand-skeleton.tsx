"use client";

import { useEffect, useMemo, useState } from "react";
import { ThemeSwitch } from "../ui/theme-switch";
import { BTN, RADIUS, hexRgb, mix, rgba, type Brand } from "../../lib/brand";

/* A loader-shaped screen: no text, no images, nothing moving. It only carries the client's choices
   (corner radii, button shape and finish, colours) so the last step shows what they add up to. */

export function BrandSkeleton({ brand }: { brand: Brand }) {
  const [picked, setPicked] = useState<"dark" | "light">(brand.defaultMode);
  useEffect(() => setPicked(brand.defaultMode), [brand.defaultMode]);
  const mode = brand.modes === "dark" ? "dark" : brand.modes === "light" ? "light" : picked;

  const a = useMemo(() => {
    const c = brand.colors;
    const dark = mode === "dark";
    const primary = hexRgb(c.primary) ? c.primary : "#5b5bf6";
    const secondary = hexRgb(c.secondary) ? c.secondary : "#ff6b35";
    const bg = (dark ? c.bgDark : c.bgLight) || (dark ? "#0b0c10" : "#f5f6f8");
    const ink = dark ? "#ffffff" : "#000000";
    const r =
      brand.radius === "Custom"
        ? [brand.radii?.card ?? 8, brand.radii?.hero ?? 12, brand.radii?.thumb ?? 6, brand.radii?.input ?? 8, brand.radii?.badge ?? 4]
        : RADIUS[brand.radius] ?? RADIUS.Soft;
    const b = brand.buttons === "Custom" ? [brand.btn?.button ?? 10, brand.btn?.chip ?? 8] : BTN[brand.buttons] ?? BTN.Rounded;
    const k = 0.85; // the preview is a little smaller than the real screen
    const btnH = Math.round((brand.buttons === "Custom" && brand.btn?.height ? brand.btn.height : 44) * k);
    const fin = brand.treatment === "custom" ? { angle: 135, glass: 50, blur: 16, ...(brand.finish ?? {}) } : { angle: 135, glass: 50, blur: 16 };
    const base = brand.treatment === "custom" ? brand.finish?.base ?? "gradient" : brand.treatment;
    const gS = hexRgb(c.gradientStart) ? c.gradientStart : mix(primary, "#ffffff", 0.12);
    const gE = hexRgb(c.gradientEnd) ? c.gradientEnd : secondary;
    const cta =
      base === "gradient"
        ? `linear-gradient(${fin.angle}deg, ${gS}, ${gE})`
        : base === "frost"
          ? rgba(primary, fin.glass / 100)
          : primary;
    return {
      bg,
      ink,
      block: rgba(ink, dark ? 0.09 : 0.08),
      soft: rgba(ink, dark ? 0.055 : 0.05),
      faint: rgba(ink, 0.035),
      line: rgba(ink, 0.08),
      cardR: r[0] * k,
      heroR: r[1] * k,
      thumbR: r[2] * k,
      inputR: r[3] * k,
      badgeR: r[4] * k,
      btnR: b[0] >= 999 ? 999 : b[0] * k,
      chipR: b[1] >= 999 ? 999 : b[1] * k,
      btnH,
      cta,
      frost: base === "frost" ? { backdropFilter: `blur(${fin.blur}px)`, border: `1px solid ${rgba("#ffffff", 0.22)}` } : {},
      tint: `linear-gradient(165deg, ${rgba(primary, dark ? 0.3 : 0.22)}, ${rgba(secondary, dark ? 0.08 : 0.06)} 55%, transparent)`,
    };
  }, [brand, mode]);

  const t = { transition: "background 260ms var(--ease-qp), border-radius 260ms var(--ease-qp), height 260ms var(--ease-qp), width 260ms var(--ease-qp)" };
  const bar = (w: string | number, h = 8, soft = false) => (
    <span className="block rounded-full" style={{ width: w, height: h, background: soft ? a.soft : a.block }} />
  );

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        role="img"
        aria-label="Preview of the app with the corner, button and finish choices applied"
        className="relative aspect-[412/860] h-[min(74dvh,700px)] overflow-hidden rounded-[34px] border-[6px] border-[#1c1c1c] shadow-[0_32px_80px_rgb(0_0_0/0.7)]"
        style={{ background: a.bg, transition: "background 260ms var(--ease-qp)" }}
      >
        {/* status bar */}
        <div className="flex items-center justify-between px-5 pt-3.5">
          {bar(26, 7)}
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-3 rounded-[2px]" style={{ background: a.block }} />
            <span className="h-2 w-3 rounded-[2px]" style={{ background: a.block }} />
            <span className="h-2.5 w-1.5 rounded-[2px]" style={{ background: a.block }} />
          </span>
        </div>

        {/* logo row */}
        <div className="mt-3 flex items-center gap-2.5 px-4">
          <span className="h-5 w-9" style={{ background: a.cta, borderRadius: a.badgeR + 2, ...t }} />
          <span className="h-5 w-16" style={{ background: a.block, borderRadius: a.chipR, ...t }} />
        </div>

        {/* chip row */}
        <div className="mt-3 flex gap-1.5 overflow-hidden px-4">
          {[44, 56, 40, 52, 36].map((w, i) => (
            <span key={i} className="h-7 shrink-0" style={{ width: w, background: i === 0 ? a.block : a.soft, border: `1px solid ${a.line}`, borderRadius: a.chipR, ...t }} />
          ))}
        </div>

        {/* hero carousel, neighbours peeking */}
        <div className="relative mt-3 flex gap-2">
          <span className="mt-6 h-[170px] w-3 shrink-0 -translate-x-1.5" style={{ background: a.soft, borderRadius: a.heroR, ...t }} />
          <div className="relative -ml-1 h-[212px] min-w-0 flex-1" style={{ background: `${a.tint}, ${a.soft}`, border: `1px solid ${a.line}`, borderRadius: a.heroR, ...t }}>
            <span className="absolute left-3 top-3 h-5 w-20" style={{ background: a.soft, border: `1px solid ${a.line}`, borderRadius: a.badgeR, ...t }} />
            <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="block h-10 w-full" style={{ background: a.block, borderRadius: a.inputR, ...t }} />
                {bar("70%", 6, true)}
                <span className="mt-0.5 block w-full" style={{ height: a.btnH, background: a.cta, borderRadius: a.btnR, ...a.frost, ...t }} />
              </div>
              <div className="flex shrink-0 flex-col items-center gap-2">
                <span className="size-8 rounded-full" style={{ background: a.soft, border: `1px solid ${a.line}` }} />
                <span className="grid size-11 place-items-center rounded-full" style={{ background: a.block, border: `1px solid ${a.line}` }}>
                  <span className="ml-0.5 size-0 border-y-[6px] border-l-[10px] border-y-transparent" style={{ borderLeftColor: a.ink, opacity: 0.55 }} />
                </span>
              </div>
            </div>
          </div>
          <span className="mt-6 h-[170px] w-3 shrink-0 translate-x-1.5" style={{ background: a.soft, borderRadius: a.heroR, ...t }} />
        </div>

        {/* continue watching */}
        <div className="mt-4 flex items-center justify-between px-4">
          {bar(120, 9)}
          {bar(8, 8, true)}
        </div>
        <div className="mt-2.5 flex gap-2 overflow-hidden pl-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="shrink-0" style={{ width: 118 }}>
              <div className="relative h-[66px]" style={{ background: a.block, borderRadius: a.cardR, ...t }}>
                <span className="absolute left-1/2 top-1/2 size-0 -translate-x-1/2 -translate-y-1/2 border-y-[5px] border-l-[8px] border-y-transparent" style={{ borderLeftColor: a.ink, opacity: 0.5 }} />
                <span className="absolute inset-x-2.5 bottom-2 h-1 rounded-full" style={{ background: a.faint }}>
                  <span className="block h-full rounded-full" style={{ width: i === 1 ? "22%" : i === 2 ? "40%" : "60%", background: a.cta, ...a.frost, border: 0 }} />
                </span>
              </div>
              <div className="mt-1.5 flex flex-col gap-1">
                {bar(34, 5)}
                {bar(50, 4, true)}
              </div>
            </div>
          ))}
        </div>

        {/* must watch */}
        <div className="mt-3.5 px-4">{bar(84, 9)}</div>
        <div className="mt-2.5 flex gap-2 overflow-hidden pl-4">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="aspect-[2/3] w-[86px] shrink-0" style={{ background: a.block, borderRadius: a.thumbR, ...t }} />
          ))}
        </div>

        {/* bottom navigation */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-around border-t px-2 py-3" style={{ borderColor: a.line, background: a.bg }}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="flex flex-col items-center gap-1">
              <span className="size-5" style={{ background: i === 0 ? a.cta : a.block, borderRadius: a.badgeR + 4, ...(i === 0 ? a.frost : {}), ...t }} />
              <span className="h-1 w-6 rounded-full" style={{ background: i === 0 ? a.block : a.faint }} />
            </span>
          ))}
        </div>
      </div>

      {brand.modes === "both" && <ThemeSwitch value={picked} onChange={setPicked} label="Preview appearance" />}
    </div>
  );
}
