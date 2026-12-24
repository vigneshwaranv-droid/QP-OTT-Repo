"use client";

import { useState } from "react";
import { Autocomplete, Collapse, Slider } from "@mui/material";
import { ChevronDown, Plus, SlidersHorizontal, Upload, X } from "lucide-react";
import { Button } from "../ui/button";
import { ChipGroup } from "../ui/chip";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { ColourPicker } from "../ui/colour-picker";
import { Popover, PopoverContent, PopoverPanel, PopoverTrigger } from "../ui/popover";
import { Slider as UiSlider } from "../ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ThemeSwitch } from "../ui/theme-switch";
import {
  BTN,
  GOOGLE_FONTS,
  RADIUS,
  RADIUS_KEYS,
  ROLES,
  ROLE_FALLBACK,
  famCss,
  hexRgb,
  loadFonts,
  type Brand,
  type ClientDoc,
  type FontChoice,
} from "../../lib/brand";
import { downscale, studio } from "../../lib/studio-api";
import { ColourImport } from "./colour-import";

export type StepProps = {
  doc: ClientDoc;
  update: (mutate: (draft: ClientDoc) => void) => void;
  toast: (message: string) => void;
};

/* ---------------------------------------------------------------- shared bits */
export function StepHead({ title, sub, compact }: { title: string; sub?: string; compact?: boolean }) {
  return (
    <div className={compact ? "mb-8" : "mb-10"}>
      <h1 className={`text-balance font-medium leading-[1.1] tracking-[-0.02em] ${compact ? "text-4xl" : "text-[40px]"}`}>{title}</h1>
      {sub && <p className={`max-w-lg text-fg-2 ${compact ? "mt-3 text-[15px] leading-normal" : "mt-4 text-base leading-relaxed"}`}>{sub}</p>}
    </div>
  );
}

function Field({ label, help, htmlFor, children }: { label: string; help?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <Label htmlFor={htmlFor}>{label}</Label>
        {help && <span className="text-[13px] text-fg-3">{help}</span>}
      </div>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- 1 · name */
export function NameStep({ value, onChange, onSubmit, error }: { value: string; onChange: (v: string) => void; onSubmit: () => void; error: string }) {
  return (
    <>
      <StepHead title="What's your client called?" sub="This is the name the team sees in the studio and on the shared preview. You can change it later." />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="flex flex-col gap-2"
      >
        <Label htmlFor="client-name" className="sr-only">Client name</Label>
        <Input
          id="client-name"
          size="lg"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={60}
          placeholder="Sony LIV, Hoichoi, Sun NXT"
          autoFocus
          aria-invalid={!!error}
          aria-describedby={error ? "client-name-error" : undefined}
        />
        <p id="client-name-error" aria-live="polite" className="min-h-5 text-[13px] text-danger">{error}</p>
      </form>
    </>
  );
}

/* ---------------------------------------------------------------- 2 · logo */
function LogoTile({ doc, keyName, label, bg, update, toast }: StepProps & { keyName: "logoDark" | "logoLight"; label: string; bg: string }) {
  const [busy, setBusy] = useState(false);
  const url = doc.brand[keyName];

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const d = await downscale(file, 900, "image/png");
      const a = await studio.upload(doc.id, d.blob, d.type);
      update((x) => {
        x.brand[keyName] = a.url;
      });
    } catch (e) {
      toast((e as Error).message || "Couldn't upload that file");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-s2 p-4">
      <div className="grid h-36 place-items-center rounded-ctl border border-line" style={{ background: bg }}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="max-h-20 max-w-[70%] object-contain" />
        ) : (
          <span className="px-6 text-center text-[13px]" style={{ color: bg === "#101114" ? "#80848b" : "#6b6e75" }}>
            The Quickplay logo is used until you add one
          </span>
        )}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium">{label}</span>
        <div className="flex items-center gap-1">
          {url && (
            <Button variant="ghost" size="sm" onClick={() => update((x) => void (x.brand[keyName] = null))}>Remove</Button>
          )}
          <Button variant="secondary" size="sm" asChild>
            <label className="cursor-pointer">
              <Upload /> {busy ? "Uploading" : url ? "Replace" : "Upload"}
              <input type="file" hidden accept="image/png,image/svg+xml,image/webp,image/jpeg" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function LogoStep(props: StepProps) {
  return (
    <>
      <StepHead title="Add the client's logo" sub="PNG with a transparent background, or SVG, works best. If there's only one logo, it's used for both." />
      <div className="grid gap-4 sm:grid-cols-2">
        <LogoTile {...props} keyName="logoDark" label="For dark backgrounds" bg="#101114" />
        <LogoTile {...props} keyName="logoLight" label="For light backgrounds" bg="#f4f5f7" />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 3 · colours */
function ColourRow({ role, brand, update, optional }: { role: string; brand: Brand; update: StepProps["update"]; optional?: boolean }) {
  const meta = ROLES.find((r) => r[0] === role)!;
  const value = brand.colors[role] ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value;
  const swatch = hexRgb(value) ? value : ROLE_FALLBACK[role] ?? "#888888";
  const set = (v: string) => update((d) => void (d.brand.colors[role] = v));

  return (
    <Field label={meta[1]} help={meta[2]} htmlFor={`col-${role}`}>
      <div className="flex items-center gap-2">
        <ColourPicker title={meta[1]} value={value} fallback={swatch} swatches={[...brand.palette, ...Object.values(brand.colors).filter(Boolean).map((v) => ({ value: v }))]} onChange={(v) => { setDraft(null); set(v); }}>
          <button
            type="button"
            aria-label={`${meta[1]} colour picker`}
            className="size-10 shrink-0 rounded-ctl border border-line-strong p-1 outline-none transition-colors duration-150 hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="block size-full rounded-[5px]" style={{ background: swatch }} />
          </button>
        </ColourPicker>
        <Input
          id={`col-${role}`}
          className="font-mono"
          value={shown}
          maxLength={7}
          placeholder={optional ? "Automatic" : "#RRGGBB"}
          onChange={(e) => {
            const v = e.target.value.startsWith("#") || !e.target.value ? e.target.value : `#${e.target.value}`;
            setDraft(v);
            if (/^#[0-9a-f]{6}$/i.test(v)) {
              set(v.toLowerCase());
              setDraft(null);
            } else if (v === "" && optional) {
              set("");
              setDraft(null);
            }
          }}
          onBlur={() => setDraft(null)}
        />
        {optional && value && (
          <Button variant="ghost" size="icon" aria-label={`Reset ${meta[1]} to automatic`} onClick={() => { setDraft(null); set(""); }}><X /></Button>
        )}
      </div>
    </Field>
  );
}

export function ColourStep({ doc, update, toast }: StepProps) {
  const b = doc.brand;
  const fresh = b.colors.primary === "#5b5bf6" && b.palette.length === 0;
  const [tab, setTab] = useState<"import" | "manual">(fresh ? "import" : "manual");
  const [more, setMore] = useState(() => ROLES.slice(4).some(([k]) => b.colors[k]));
  const extra = ROLES.slice(4).filter(([k]) => !(b.modes === "dark" && /Light$/.test(k)) && !(b.modes === "light" && /Dark$/.test(k)));
  const setCount = ROLES.slice(4).filter(([k]) => b.colors[k]).length;

  return (
    <>
      <StepHead title="Pick the brand colours" sub="Bring in the client's design system, or set the colours by hand." />
      <Tabs value={tab} onValueChange={(v) => setTab(v as "import" | "manual")} className="gap-8">
        <TabsList aria-label="How to set colours" className="w-fit">
          <TabsTrigger value="import">Import design system</TabsTrigger>
          <TabsTrigger value="manual">Manual</TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="animate-rise">
          <ColourImport update={update} toast={toast} onApplied={() => setTab("manual")} />
        </TabsContent>

        <TabsContent value="manual" className="animate-rise">
          <div className="flex flex-col gap-7">
            <ColourRow role="primary" brand={b} update={update} />
            <ColourRow role="secondary" brand={b} update={update} />

            <Field label="Appearance">
              <ChipGroup
                label="Appearance"
                value={b.modes}
                onChange={(v) =>
                  update((d) => {
                    d.brand.modes = v;
                    if (v !== "both") d.brand.defaultMode = v;
                  })
                }
                options={[
                  { value: "both", label: "Dark and light" },
                  { value: "dark", label: "Dark only" },
                  { value: "light", label: "Light only" },
                ]}
              />
            </Field>

            {b.modes !== "light" && <ColourRow role="bgDark" brand={b} update={update} optional />}
            {b.modes !== "dark" && <ColourRow role="bgLight" brand={b} update={update} optional />}

            {b.modes === "both" && (
              <Field label="Show first" help="The appearance people see when they open the app">
                <ThemeSwitch label="Show first" value={b.defaultMode} onChange={(v) => update((d) => void (d.brand.defaultMode = v))} />
              </Field>
            )}

            <div className="border-t border-line pt-5">
              <button
                type="button"
                aria-expanded={more}
                onClick={() => setMore((m) => !m)}
                className="flex w-full items-center justify-between rounded-ctl py-1 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>More colour roles <span className="ml-2 font-normal text-fg-3">{setCount} set</span></span>
                <ChevronDown className={`size-4 text-fg-2 transition-transform duration-200 ${more ? "rotate-180" : ""}`} />
              </button>
              <Collapse in={more} unmountOnExit>
                <p className="pb-5 pt-2 text-[13px] text-fg-3">Optional. Anything left empty is worked out from the colours above.</p>
                <div className="flex flex-col gap-6 pb-2">
                  {extra.map(([k]) => <ColourRow key={k} role={k} brand={b} update={update} optional />)}
                </div>
              </Collapse>
            </div>

            <PaletteEditor brand={b} update={update} />
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

function PaletteEditor({ brand, update }: { brand: Brand; update: StepProps["update"] }) {
  return (
    <div className="border-t border-line pt-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-sm font-medium">Brand palette</span>
          <span className="ml-2 text-[13px] text-fg-3">{brand.palette.length} {brand.palette.length === 1 ? "colour" : "colours"}</span>
        </div>
        <Button variant="secondary" size="sm" onClick={() => update((d) => void d.brand.palette.push({ name: `Colour ${d.brand.palette.length + 1}`, value: "#888888" }))}>
          <Plus /> Add colour
        </Button>
      </div>
      {brand.palette.length === 0 ? (
        <p className="text-[13px] text-fg-3">Keep the client&apos;s extra colours here. Any colour picker offers them as swatches.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {brand.palette.map((p, i) => (
            <li key={i} className="flex items-center gap-2">
              <ColourPicker title={p.name} value={p.value} onChange={(v) => update((d) => void (d.brand.palette[i].value = v))} swatches={brand.palette}>
                <button
                  type="button"
                  aria-label={`${p.name} colour`}
                  className="size-10 shrink-0 rounded-ctl border border-line-strong p-1 outline-none transition-colors duration-150 hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="block size-full rounded-[5px]" style={{ background: p.value }} />
                </button>
              </ColourPicker>
              <Input aria-label={`Name for ${p.value}`} value={p.name} maxLength={40} onChange={(e) => update((d) => void (d.brand.palette[i].name = e.target.value))} />
              <span className="w-20 shrink-0 font-mono text-xs text-fg-3">{p.value}</span>
              <Button variant="ghost" size="icon" aria-label={`Remove ${p.name}`} onClick={() => update((d) => void d.brand.palette.splice(i, 1))}><X /></Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 4 · typography */
function FontPick({ role, label, sample, doc, update, toast }: StepProps & { role: "heading" | "body"; label: string; sample: string }) {
  const f: FontChoice = doc.brand.fonts[role];
  const [busy, setBusy] = useState(false);
  const patch = (next: FontChoice) =>
    update((d) => {
      d.brand.fonts[role] = next;
      loadFonts(d.brand);
    });

  async function onFile(file: File | undefined) {
    if (!file) return;
    const ext = (file.name.split(".").pop() ?? "").toLowerCase();
    const type = ({ woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" } as Record<string, string>)[ext];
    if (!type) return toast("Choose a WOFF2, WOFF, TTF or OTF file");
    setBusy(true);
    try {
      const a = await studio.upload(doc.id, file, type);
      patch({ source: "upload", asset: a.id, fileName: file.name, family: file.name.replace(/\.[^.]+$/, "") });
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-s2 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium">{label}</h2>
        <Tabs
          value={f.source}
          onValueChange={(v) =>
            patch(v === "google" ? { source: "google", family: f.source === "google" && f.family ? f.family : role === "heading" ? "Manrope" : "Inter" } : { ...f, source: "upload" })
          }
        >
          <TabsList aria-label={`${label} source`} className="w-fit">
            <TabsTrigger value="google">Google Fonts</TabsTrigger>
            <TabsTrigger value="upload">Upload file</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {f.source === "upload" ? (
        <div className="flex items-center gap-3">
          <Button variant="secondary" asChild>
            <label className="cursor-pointer">
              <Upload /> {busy ? "Uploading" : f.asset ? "Replace font file" : "Choose font file"}
              <input type="file" hidden accept=".woff2,.woff,.ttf,.otf" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
          </Button>
          <span className="truncate text-[13px] text-fg-3">{f.fileName ?? "WOFF2, WOFF, TTF or OTF"}</span>
        </div>
      ) : (
        <Autocomplete
          freeSolo
          disableClearable
          options={GOOGLE_FONTS}
          value={f.family ?? ""}
          onChange={(_, v) => v && patch({ source: "google", family: String(v) })}
          renderInput={(params) => {
            const { slotProps } = params;
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { size: _size, ...html } = slotProps.htmlInput as React.ComponentProps<"input">;
            return (
              <div ref={slotProps.input.ref}>
                <Input {...html} aria-label={`${label} font`} placeholder="Search, or type any Google font and press Enter" />
              </div>
            );
          }}
        />
      )}

      <p
        className="rounded-ctl border border-line bg-canvas px-4 py-4 leading-snug transition-[font-family] duration-200"
        style={{ fontFamily: famCss(f, "Inter, sans-serif"), fontSize: role === "heading" ? 24 : 16 }}
      >
        {sample}
      </p>
    </section>
  );
}

export function TypeStep(props: StepProps) {
  return (
    <>
      <StepHead title="Choose the typefaces" sub="One for headings and titles, one for body text, labels and buttons. Use Google Fonts, or upload the client's own font files." />
      <div className="flex flex-col gap-4">
        <FontPick {...props} role="heading" label="Headings and titles" sample="Unlimited movies, shows and live sport" />
        <FontPick {...props} role="body" label="Body, labels and buttons" sample="Watch anywhere. Cancel anytime. New episodes every Friday." />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 5 · shape and finish */
function NumField({ label, value, min, max, unit, hint, onChange }: { label: string; value: number; min: number; max: number; unit: string; hint?: string; onChange: (n: number) => void }) {
  const id = `num-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <Field label={label} help={hint} htmlFor={id}>
      <div className="relative">
        <Input id={id} type="number" min={min} max={max} value={value} className="pr-10 tabular-nums" onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))} />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-fg-3">{unit}</span>
      </div>
    </Field>
  );
}

function SliderField({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (n: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        <Label>{label}</Label>
        <span className="text-[13px] tabular-nums text-fg-2">{value}{unit}</span>
      </div>
      <Slider aria-label={label} value={value} min={min} max={max} onChange={(_, v) => onChange(v as number)} />
    </div>
  );
}

const cornerGlyph = (r: number) => (
  <span aria-hidden className="size-3.5 border-l-[1.5px] border-t-[1.5px] border-current" style={{ borderTopLeftRadius: Math.min(r, 10) }} />
);
const btnGlyph = (r: number) => (
  <span aria-hidden className="h-3 w-5 border-[1.5px] border-current" style={{ borderRadius: Math.min(r, 6) }} />
);
const dashed = <span aria-hidden className="size-3.5 rounded-[3px] border-[1.5px] border-dashed border-current" />;

/* a labelled slider with a typed value, the row every property panel is made of */
function PanelSlider({ label, value, min, max, unit = "px", onChange }: { label: string; value: number; min: number; max: number; unit?: string; onChange: (n: number) => void }) {
  return (
    <div className="grid grid-cols-[112px_1fr_64px] items-center gap-3">
      <Label className="truncate text-[13px] text-fg-2">{label}</Label>
      <UiSlider aria-label={label} value={[Math.min(value, max)]} min={min} max={max} step={1} onValueChange={(v) => onChange(v[0])} />
      <div className="relative">
        <Input
          aria-label={`${label} value`}
          type="number"
          min={min}
          max={max}
          value={value}
          className="h-8 pl-2 pr-6 text-right text-[13px] tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))}
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-fg-3">{unit}</span>
      </div>
    </div>
  );
}

/* one property row: label, a single line of chips, and a tune button that opens the panel */
function PropertyRow({ label, chips, panel, panelTitle, open, onOpen }: { label: string; chips: React.ReactNode; panel: React.ReactNode; panelTitle: string; open: boolean; onOpen: (o: boolean) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <Label>{label}</Label>
      <Popover open={open} onOpenChange={onOpen}>
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">{chips}</div>
          <PopoverTrigger asChild>
            <Button variant={open ? "secondary" : "outline"} size="icon" shape="pill" aria-label={`Fine-tune ${label.toLowerCase()}`} className="size-10 shrink-0">
              <SlidersHorizontal />
            </Button>
          </PopoverTrigger>
        </div>
        <PopoverContent align="end" className="w-[360px]">
          <PopoverPanel title={panelTitle}>{panel}</PopoverPanel>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function ShapeStep({ doc, update }: StepProps) {
  const b = doc.brand;
  const [open, setOpen] = useState<"corners" | "buttons" | "finish" | null>(null);
  const fin = { angle: 135, blur: 16, glass: 50, ...(b.finish ?? {}) };
  const setBtn = (patch: Partial<NonNullable<Brand["btn"]>>) =>
    update((d) => {
      const cur = d.brand.btn ?? { button: BTN[d.brand.buttons]?.[0] ?? 10, chip: BTN[d.brand.buttons]?.[1] ?? 8, height: 44 };
      d.brand.btn = { ...cur, ...patch };
      d.brand.buttons = "Custom";
    });
  const setBrand = (fn: (b: Brand) => void) => update((d) => fn(d.brand));
  const setFinish = (patch: Record<string, unknown>) => setBrand((x) => void (x.finish = { ...(x.finish ?? {}), ...patch }));

  const radii = RADIUS_KEYS.map(([k], i) => b.radii?.[k] ?? (RADIUS[b.radius] ?? RADIUS.Soft)[i]);
  const setRadius = (k: string, n: number) =>
    setBrand((x) => {
      if (x.radius !== "Custom") x.radii = Object.fromEntries(RADIUS_KEYS.map(([key], i) => [key, (RADIUS[x.radius] ?? RADIUS.Soft)[i]]));
      x.radii = { ...(x.radii ?? {}), [k]: n };
      x.radius = "Custom";
    });

  const goCustomFinish = () =>
    setBrand((x) => {
      if (x.treatment !== "custom") x.finish = { angle: 135, blur: 16, glass: 50, ...(x.finish ?? {}), base: x.treatment === "static" || x.treatment === "frost" ? x.treatment : "gradient" };
      x.treatment = "custom";
    });
  const base = b.treatment === "custom" ? b.finish?.base ?? "gradient" : b.treatment;
  const setBase = (v: "static" | "gradient" | "frost") => setBrand((x) => { x.treatment = v; if (x.finish) x.finish = { ...x.finish, base: v }; });

  const setColour = (k: "gradientStart" | "gradientEnd") => (v: string) => update((d) => void (d.brand.colors[k] = v));
  const swatches = [...b.palette, ...Object.values(b.colors).filter(Boolean).map((v) => ({ value: v }))];

  return (
    <>
      <StepHead compact title="Set the shape and finish" sub="Pick a preset, or open the sliders beside each row to set exact values. The screen on the right follows." />
      <div className="flex flex-col gap-7">
        <PropertyRow
          label="Corners"
          open={open === "corners"}
          onOpen={(o) => setOpen(o ? "corners" : null)}
          panelTitle="Corners"
          chips={
            <ChipGroup
              label="Corners"
              size="sm"
              className="flex-nowrap"
              value={b.radius}
              onChange={(v) => {
                if (v === "Custom") {
                  setBrand((x) => {
                    if (RADIUS[x.radius]) x.radii = Object.fromEntries(RADIUS_KEYS.map(([k], i) => [k, RADIUS[x.radius][i]]));
                    x.radius = "Custom";
                  });
                  setOpen("corners");
                } else {
                  // corners lead: the button shape follows the preset, and can still be changed after
                  setBrand((x) => {
                    x.radius = v;
                    x.buttons = v === "Sharp" ? "Square" : v === "Round" ? "Pill" : "Rounded";
                  });
                }
              }}
              options={[
                ...(["Sharp", "Soft", "Rounded", "Round"] as const).map((r) => ({ value: r, label: r, icon: cornerGlyph(RADIUS[r][0]) })),
                { value: "Custom" as const, label: "Custom", icon: dashed },
              ]}
            />
          }
          panel={RADIUS_KEYS.map(([k, l], i) => (
            <PanelSlider key={k} label={l} min={0} max={64} value={radii[i]} onChange={(n) => setRadius(k, n)} />
          ))}
        />

        <PropertyRow
          label="Buttons"
          open={open === "buttons"}
          onOpen={(o) => setOpen(o ? "buttons" : null)}
          panelTitle="Buttons"
          chips={
            <ChipGroup
              label="Buttons"
              size="sm"
              className="flex-nowrap"
              value={b.buttons}
              onChange={(v) => {
                setBrand((x) => {
                  if (v === "Custom" && BTN[x.buttons]) x.btn = { button: BTN[x.buttons][0], chip: BTN[x.buttons][1], height: x.btn?.height || 44 };
                  x.buttons = v;
                });
                if (v === "Custom") setOpen("buttons");
              }}
              options={[
                ...(["Square", "Rounded", "Pill"] as const).map((r) => ({ value: r, label: r, icon: btnGlyph(BTN[r][0]) })),
                { value: "Custom" as const, label: "Custom", icon: dashed },
              ]}
            />
          }
          panel={
            <>
              <PanelSlider label="Button corners" min={0} max={40} value={Math.min(b.btn?.button ?? BTN[b.buttons]?.[0] ?? 10, 40)} onChange={(n) => setBtn({ button: n })} />
              <PanelSlider label="Chip corners" min={0} max={40} value={Math.min(b.btn?.chip ?? BTN[b.buttons]?.[1] ?? 8, 40)} onChange={(n) => setBtn({ chip: n })} />
              <PanelSlider label="Button height" min={28} max={72} value={b.btn?.height || 44} onChange={(n) => setBtn({ height: n })} />
              <button type="button" className="text-left text-[13px] text-fg-3 underline-offset-4 outline-none hover:text-fg-2 hover:underline focus-visible:underline" onClick={() => setBtn({ button: 999, chip: 999 })}>Make it a full pill</button>
            </>
          }
        />

        <PropertyRow
          label="Finish"
          open={open === "finish"}
          onOpen={(o) => setOpen(o ? "finish" : null)}
          panelTitle="Finish"
          chips={
            <ChipGroup
              label="Finish"
              size="sm"
              className="flex-nowrap"
              value={b.treatment}
              onChange={(v) => {
                if (v === "custom") {
                  goCustomFinish();
                  setOpen("finish");
                } else setBrand((x) => void (x.treatment = v));
              }}
              options={[
                { value: "static", label: "Solid" },
                { value: "gradient", label: "Gradient" },
                { value: "frost", label: "Frost" },
                { value: "custom", label: "Custom", icon: dashed },
              ]}
            />
          }
          panel={
            <>
              <div
                aria-hidden
                className="h-16 rounded-xl border border-line-strong"
                style={{
                  background:
                    base === "gradient"
                      ? `linear-gradient(${fin.angle}deg, ${b.colors.gradientStart || b.colors.primary}, ${b.colors.gradientEnd || b.colors.secondary})`
                      : base === "frost"
                        ? `linear-gradient(135deg, ${b.colors.primary}${Math.round((fin.glass / 100) * 255).toString(16).padStart(2, "0")}, transparent), #1a1a1a`
                        : b.colors.primary,
                }}
              />
              <ChipGroup
                label="Based on"
                size="sm"
                value={base as "static" | "gradient" | "frost"}
                onChange={(v) => {
                  goCustomFinish();
                  setFinish({ base: v });
                }}
                options={[
                  { value: "static", label: "Solid" },
                  { value: "gradient", label: "Gradient" },
                  { value: "frost", label: "Frost" },
                ]}
              />
              {base === "gradient" && (
                <>
                  <PanelSlider label="Angle" unit="°" min={0} max={360} value={fin.angle} onChange={(n) => { goCustomFinish(); setFinish({ angle: n }); }} />
                  <div className="grid grid-cols-2 gap-3">
                    {(["gradientStart", "gradientEnd"] as const).map((k) => {
                      const v = b.colors[k] || (k === "gradientStart" ? b.colors.primary : b.colors.secondary);
                      return (
                        <ColourPicker key={k} title={k === "gradientStart" ? "Gradient start" : "Gradient end"} value={v} swatches={swatches} onChange={setColour(k)} align="center">
                          <button type="button" className="flex h-10 items-center gap-2 rounded-ctl border border-line-strong px-2 text-left outline-none transition-colors duration-150 hover:border-white/30 focus-visible:outline-2 focus-visible:outline-accent">
                            <span className="size-6 shrink-0 rounded-md border border-line-strong" style={{ background: v }} />
                            <span className="min-w-0">
                              <span className="block text-[11px] leading-none text-fg-3">{k === "gradientStart" ? "Start" : "End"}</span>
                              <span className="mt-0.5 block font-mono text-xs uppercase leading-none">{v}</span>
                            </span>
                          </button>
                        </ColourPicker>
                      );
                    })}
                  </div>
                </>
              )}
              {base === "frost" && (
                <>
                  <PanelSlider label="Blur" min={0} max={48} value={fin.blur} onChange={(n) => { goCustomFinish(); setFinish({ blur: n }); }} />
                  <PanelSlider label="Glass strength" unit="%" min={5} max={95} value={fin.glass} onChange={(n) => { goCustomFinish(); setFinish({ glass: n }); }} />
                </>
              )}
              {base === "static" && <p className="text-[13px] text-fg-3">Solid uses the primary colour as it is.</p>}
            </>
          }
        />
      </div>
    </>
  );
}
