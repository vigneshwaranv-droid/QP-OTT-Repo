"use client";

import { useState } from "react";
import { FileJson, FileText, Upload } from "lucide-react";
import { Button } from "../ui/button";
import { Chip } from "../ui/chip";
import { Label } from "../ui/label";
import { ROLES, guessRole, parseColours, type ClientDoc, type FoundColour } from "../../lib/brand";

const ACCEPT = ".json,.css,.scss,.less,.md,.txt,.js,.ts,.tokens";

/** Import a client's design system: a JSON or token file, a DESIGN.md, or CSS. Assign what was found to roles, then apply. */
export function ColourImport({
  update,
  toast,
  onApplied,
}: {
  update: (mutate: (draft: ClientDoc) => void) => void;
  toast: (m: string) => void;
  onApplied: () => void;
}) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [found, setFound] = useState<FoundColour[]>([]);
  const [msg, setMsg] = useState("");
  const [addPalette, setAddPalette] = useState(true);
  const [over, setOver] = useState(false);

  function find(source: string) {
    const used = new Set<string>();
    const out = parseColours(source).map((x) => {
      const r = guessRole(x.name, x.value);
      const role = r && !used.has(r) ? r : "";
      if (role) used.add(role);
      return { ...x, role };
    });
    setFound(out);
    setMsg(out.length ? `Found ${out.length} ${out.length > 1 ? "colours" : "colour"}` : "No colours found. Check the file and try again.");
  }

  async function read(file: File | undefined) {
    if (!file) return;
    const t = await file.text();
    setText(t);
    setFileName(file.name);
    find(t);
  }

  function apply() {
    update((d) => {
      const b = d.brand;
      for (const x of found) if (x.role) b.colors[x.role] = x.value;
      if (addPalette) {
        const have = new Set(b.palette.map((p) => p.name.toLowerCase() + p.value));
        for (const x of found) if (!have.has(x.name.toLowerCase() + x.value)) b.palette.push({ name: x.name, value: x.value });
      }
      if (found.some((x) => x.role === "bgLight") && !found.some((x) => x.role === "bgDark") && b.modes === "dark") b.modes = "both";
    });
    toast(`Applied ${found.filter((x) => x.role).length} roles`);
    onApplied();
  }

  return (
    <div className="flex flex-col gap-6">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          read(e.dataTransfer.files?.[0]);
        }}
        className={`flex cursor-pointer flex-col items-center gap-3 rounded-card border border-dashed px-6 py-10 text-center transition-colors duration-150 ease-qp focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${
          over ? "border-white/50 bg-s3" : "border-line-strong bg-s2 hover:border-white/30 hover:bg-s3"
        }`}
      >
        <span className="grid size-11 place-items-center rounded-card border border-line-strong text-fg-2">
          <Upload className="size-5" />
        </span>
        <span>
          <span className="block font-medium">{fileName || "Drop a file, or browse"}</span>
          <span className="mt-1 block text-[13px] text-fg-3">We read the colours and you choose what each one is for</span>
        </span>
        <span className="flex flex-wrap justify-center gap-2">
          <Chip><FileJson className="size-3" /> JSON</Chip>
          <Chip>Token file</Chip>
          <Chip><FileText className="size-3" /> DESIGN.md</Chip>
          <Chip>CSS, SCSS</Chip>
        </span>
        <input type="file" hidden accept={ACCEPT} onChange={(e) => read(e.target.files?.[0])} />
      </label>

      <div className="flex flex-col gap-2">
        <Label htmlFor="ci-text">Or paste it</Label>
        <textarea
          id="ci-text"
          rows={5}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFileName("");
          }}
          placeholder={":root {\n  --brand-primary: #e50914;\n  --bg-dark: #0b0b0f;\n}"}
          className="w-full resize-y rounded-ctl border border-line-strong bg-s2 p-3 font-mono text-[13px] text-fg outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-fg-3 hover:border-white/25 focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-accent/15"
        />
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => find(text)} disabled={!text.trim()}>Find colours</Button>
          <span aria-live="polite" className="text-[13px] text-fg-3">{msg}</span>
        </div>
      </div>

      {found.length > 0 && (
        <div className="flex flex-col gap-4 animate-rise">
          <ul className="flex max-h-80 flex-col gap-1 overflow-auto rounded-card border border-line bg-s2 p-1">
            {found.map((x, i) => (
              <li key={i} className="flex items-center gap-3 rounded-ctl px-3 py-2">
                <span className="size-6 shrink-0 rounded-md border border-line-strong" style={{ background: x.value }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{x.name}</span>
                  <span className="block font-mono text-xs text-fg-3">{x.value}</span>
                </span>
                <select
                  aria-label={`Role for ${x.name}`}
                  value={x.role}
                  onChange={(e) => setFound((list) => list.map((y, j) => (j === i ? { ...y, role: e.target.value } : y)))}
                  className="h-9 rounded-ctl border border-line-strong bg-s3 px-2 text-[13px] text-fg outline-none focus-visible:border-accent"
                >
                  <option value="">Palette only</option>
                  {ROLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </li>
            ))}
          </ul>
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-fg-2">
            <input type="checkbox" checked={addPalette} onChange={(e) => setAddPalette(e.target.checked)} className="size-4 accent-[#f7f8f8]" />
            Also add all {found.length} to the brand palette
          </label>
          <p className="text-xs text-fg-3">If two colours are given the same role, the lower one in the list wins.</p>
          <div>
            <Button variant="primary" size="lg" onClick={apply}>Apply colours</Button>
          </div>
        </div>
      )}
    </div>
  );
}
