"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { BTN, RADIUS, famCss, hexRgb, loadFonts, mix, rgba, type Brand } from "../../lib/brand";

/* The hand-off between brand setup and the builder: the client's own choices are read back, laid out
   on a board piece by piece, and turned into a design system, so the wait shows real work. */

const EASE = [0.25, 0.46, 0.45, 0.94] as const;
const STEP_MS = 1150;

const spring = { type: "spring", stiffness: 380, damping: 26, mass: 0.7 } as const;

export function BuildingScreen({ name, brand, onDone }: { name: string; brand: Brand; onDone: () => void }) {
  const [phase, setPhase] = useState(0);

  const d = useMemo(() => {
    const c = brand.colors;
    const primary = hexRgb(c.primary) ? c.primary : "#5b5bf6";
    const secondary = hexRgb(c.secondary) ? c.secondary : "#ff6b35";
    const swatches = [c.primary, c.secondary, c.bgDark, c.bgLight, c.gradientStart, c.gradientEnd, ...brand.palette.map((p) => p.value)]
      .filter((v): v is string => !!v && !!hexRgb(v))
      .filter((v, i, a) => a.findIndex((o) => o.toLowerCase() === v.toLowerCase()) === i)
      .slice(0, 8);
    const r = brand.radius === "Custom"
      ? [brand.radii?.card ?? 8, brand.radii?.hero ?? 12, brand.radii?.thumb ?? 6, brand.radii?.input ?? 8, brand.radii?.badge ?? 4]
      : RADIUS[brand.radius] ?? RADIUS.Soft;
    const b = brand.buttons === "Custom" ? [brand.btn?.button ?? 10, brand.btn?.chip ?? 8] : BTN[brand.buttons] ?? BTN.Rounded;
    const fin = { angle: 135, glass: 50, blur: 16, ...(brand.treatment === "custom" ? brand.finish ?? {} : {}) };
    const base = brand.treatment === "custom" ? brand.finish?.base ?? "gradient" : brand.treatment;
    const gS = hexRgb(c.gradientStart) ? c.gradientStart : mix(primary, "#ffffff", 0.12);
    const gE = hexRgb(c.gradientEnd) ? c.gradientEnd : secondary;
    const cta = base === "gradient" ? `linear-gradient(${fin.angle}deg, ${gS}, ${gE})` : base === "frost" ? rgba(primary, fin.glass / 100) : primary;
    const heading = brand.fonts.heading.family || brand.fonts.heading.fileName || "Your heading font";
    const body = brand.fonts.body.family || brand.fonts.body.fileName || "Your body font";
    const tokens = Object.values(c).filter(Boolean).length + brand.palette.length + 5 + 3 + 2 + 4;
    return { primary, secondary, swatches, r, b, cta, base, fin, heading, body, tokens };
  }, [brand]);

  const phases = useMemo(
    () => [
      { title: "Reading your choices", sub: `${name || "Your client"}, logo and brand details`, short: "Reading your choices" },
      { title: "Curating your colours", sub: `${d.swatches.length} colours, ${brand.modes === "both" ? "dark and light" : brand.modes + " only"}`, short: "Curating colours" },
      { title: "Pairing your typography", sub: `${d.heading} with ${d.body}`, short: "Pairing typography" },
      { title: "Shaping corners and buttons", sub: `${brand.radius} corners, ${String(brand.buttons).toLowerCase()} buttons`, short: "Shaping corners and buttons" },
      { title: "Generating the design system", sub: `${d.tokens} tokens, components and screens`, short: "Generating the design system" },
      { title: "Opening your workspace", sub: "Everything is ready", short: "Opening your workspace" },
    ],
    [name, brand.modes, brand.radius, brand.buttons, d],
  );
  const last = phases.length - 1;

  useEffect(() => {
    loadFonts(brand);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase < last) {
      const t = setTimeout(() => setPhase((p) => p + 1), STEP_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(onDone, 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const [counter, setCounter] = useState(0);
  const generating = phase >= 4;
  useEffect(() => {
    if (!generating) return setCounter(0);
    let n = 0;
    const id = setInterval(() => {
      n += Math.max(1, Math.round(d.tokens / 14));
      setCounter(Math.min(d.tokens, n));
      if (n >= d.tokens) clearInterval(id);
    }, 70);
    return () => clearInterval(id);
  }, [generating, d.tokens]);

  const logo = brand.logoDark || brand.logoLight;
  const btnR = d.b[0] >= 999 ? 999 : d.b[0];
  const chipR = d.b[1] >= 999 ? 999 : d.b[1];
  const frost = d.base === "frost" ? { backdropFilter: `blur(${d.fin.blur}px)`, border: `1px solid ${rgba("#ffffff", 0.25)}` } : {};
  const shown = phases[phase];

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={shown.title}
      className="fixed inset-0 z-50 overflow-hidden bg-canvas"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {/* the brand's own colours, drifting slowly behind everything */}
      <motion.div
        aria-hidden
        className="absolute -left-[10%] top-[8%] size-[55vmax] rounded-full blur-[120px]"
        style={{ background: d.primary }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase >= 1 ? 0.22 : 0.06, x: [0, 60, -20, 0], y: [0, -40, 30, 0] }}
        transition={{ opacity: { duration: 1.2 }, x: { duration: 14, repeat: Infinity, ease: "easeInOut" }, y: { duration: 14, repeat: Infinity, ease: "easeInOut" } }}
      />
      <motion.div
        aria-hidden
        className="absolute -right-[12%] bottom-[-10%] size-[50vmax] rounded-full blur-[120px]"
        style={{ background: d.secondary }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase >= 1 ? 0.16 : 0, x: [0, -50, 30, 0], y: [0, 40, -30, 0] }}
        transition={{ opacity: { duration: 1.4 }, x: { duration: 17, repeat: Infinity, ease: "easeInOut" }, y: { duration: 17, repeat: Infinity, ease: "easeInOut" } }}
      />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#000_85%)]" />

      <div className="relative mx-auto grid h-full max-w-[1280px] items-center gap-10 px-6 sm:px-12 lg:grid-cols-[1fr_440px] lg:gap-24">
        {/* left: what is happening */}
        <div className="flex max-w-lg flex-col">
          <span className="mb-6 text-sm text-fg-3">Setting up {name || "your client"}</span>

          <div className="relative h-[152px]">
            <AnimatePresence mode="wait">
              <motion.div key={phase} initial="in" animate="in" exit="out" className="absolute inset-x-0 top-0">
                <h1 className="text-balance text-[44px] font-medium leading-[1.08] tracking-[-0.02em]">
                  {shown.title.split(" ").map((w, i) => (
                    <motion.span
                      key={i}
                      className="mr-[0.25em] inline-block"
                      variants={{
                        in: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, delay: i * 0.06, ease: EASE } },
                        out: { opacity: 0, y: -10, filter: "blur(6px)", transition: { duration: 0.22 } },
                      }}
                      initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                    >
                      {w}
                    </motion.span>
                  ))}
                </h1>
                <motion.p
                  className="mt-3 text-base text-fg-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.35, duration: 0.4 } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                >
                  {shown.sub}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>

          <ul className="mt-8 flex flex-col gap-3">
            {phases.map((p, i) => {
              const done = i < phase || (i === last && phase === last);
              const active = i === phase && !done;
              return (
                <li key={p.short} className={`flex items-center gap-3 text-sm transition-colors duration-300 ${done ? "text-fg-2" : active ? "text-fg" : "text-fg-3/60"}`}>
                  <span className="grid size-5 place-items-center">
                    {done ? (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} className="grid size-5 place-items-center rounded-full bg-fg text-canvas">
                        <Check className="size-3" strokeWidth={3} />
                      </motion.span>
                    ) : active ? (
                      <motion.span className="size-4 rounded-full border-2 border-fg/25 border-t-fg" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                    ) : (
                      <span className="size-1.5 rounded-full bg-current" />
                    )}
                  </span>
                  {p.short}
                </li>
              );
            })}
          </ul>

          <div className="mt-9 h-px w-full max-w-sm overflow-hidden bg-white/10">
            <motion.div className="h-full origin-left bg-fg" initial={{ scaleX: 0 }} animate={{ scaleX: (phase + 1) / phases.length }} transition={{ duration: STEP_MS / 1000, ease: "linear" }} />
          </div>
        </div>

        {/* right: the board that fills in */}
        <motion.div
          className="relative hidden h-[540px] w-[440px] overflow-hidden rounded-[24px] border bg-s2/80 p-6 backdrop-blur-xl lg:block"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: phase === last ? 1.025 : 1, borderColor: phase === last ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.12)" }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          {/* identity */}
          <Slot show={phase >= 0} className="h-14">
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line-strong" style={{ background: logo ? "#101114" : d.primary }}>
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" className="max-h-8 max-w-[70%] object-contain" />
                ) : (
                  <span className="text-lg font-medium text-white">{(name || "Q").trim().charAt(0).toUpperCase()}</span>
                )}
              </span>
              <div className="min-w-0">
                <div className="truncate text-base font-medium">{name || "Your client"}</div>
                <div className="text-xs text-fg-3">Design system</div>
              </div>
            </div>
          </Slot>

          {/* colours */}
          <Section label="Colour" show={phase >= 1}>
            <div className="grid grid-cols-4 gap-2.5">
              {d.swatches.map((v, i) => (
                <motion.div key={v} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: i * 0.07 }} className="flex flex-col gap-1.5">
                  <span className="h-11 rounded-lg border border-white/10" style={{ background: v }} />
                  <span className="font-mono text-[10px] uppercase text-fg-3">{v}</span>
                </motion.div>
              ))}
            </div>
          </Section>

          {/* type */}
          <Section label="Type" show={phase >= 2}>
            <div className="flex items-end gap-6">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                <div className="text-[44px] leading-none" style={{ fontFamily: famCss(brand.fonts.heading, "sans-serif"), fontWeight: 600 }}>Aa</div>
                <div className="mt-1.5 max-w-[150px] truncate text-[11px] text-fg-3">{d.heading}</div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12, ease: EASE }}>
                <div className="text-[30px] leading-none text-fg-2" style={{ fontFamily: famCss(brand.fonts.body, "sans-serif") }}>Aa</div>
                <div className="mt-1.5 max-w-[150px] truncate text-[11px] text-fg-3">{d.body}</div>
              </motion.div>
            </div>
          </Section>

          {/* shape */}
          <Section label="Shape" show={phase >= 3}>
            <div className="flex items-center gap-3">
              <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="h-10 w-28 shrink-0" style={{ background: d.cta, borderRadius: btnR, ...frost }} />
              <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring, delay: 0.1 }} className="h-8 w-16 shrink-0 border border-line-strong bg-white/[0.06]" style={{ borderRadius: chipR }} />
              <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring, delay: 0.2 }} className="h-14 flex-1 border border-line-strong bg-white/[0.06]" style={{ borderRadius: d.r[0] }} />
            </div>
          </Section>

          {/* the system being generated */}
          <div className="absolute inset-x-6 bottom-6 flex items-center justify-between border-t border-line pt-4">
            <span className="text-xs text-fg-3">{phase >= 5 ? "Design system ready" : phase >= 4 ? "Generating" : "Waiting"}</span>
            <span className="font-mono text-sm tabular-nums text-fg">{counter} <span className="text-fg-3">tokens</span></span>
          </div>

          {/* a single sweep as the system is generated */}
          {phase === 4 && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.09] to-transparent"
              initial={{ x: "-60%" }}
              animate={{ x: "260%" }}
              transition={{ duration: 1.05, ease: EASE }}
            />
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

function Slot({ show, className, children }: { show: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 12 }} transition={{ duration: 0.5, ease: EASE }}>
        {children}
      </motion.div>
    </div>
  );
}

/* a section that waits as a faint outline, then fills in */
function Section({ label, show, children }: { label: string; show: boolean; children: React.ReactNode }) {
  return (
    <div className="mt-6 min-h-[96px]">
      <div className="mb-3 text-xs text-fg-3">{label}</div>
      <div className="relative">
        {!show && <div aria-hidden className="absolute inset-x-0 top-0 h-14 rounded-xl border border-dashed border-white/10" />}
        {show && children}
      </div>
    </div>
  );
}
