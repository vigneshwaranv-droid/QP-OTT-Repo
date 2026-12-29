"use client";

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Cloud, CloudOff, Columns3, Eye, Monitor, Palette, PanelLeft, Redo2, Share, Smartphone, Tablet, Tv, Undo2, Loader2, Check, Copy } from "lucide-react";
import { api } from "../../../lib/studio-api";
import { DEVICES, DEVICE_KEYS, type Device } from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { Button } from "../../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { ActivePill, IconButton, Switch } from "./parts";
import { useWorkspace } from "./store";

const DEVICE_ICON: Record<Device, typeof Smartphone> = { mobile: Smartphone, tablet: Tablet, web: Monitor, tv: Tv };
const SAVE_TEXT = { saved: "Saved", saving: "Saving", unsaved: "Saving", error: "Not saved, retrying", conflict: "Not saved" } as const;

export function TopBar() {
  const { doc, ui, setUI, page, save, undo, redo, canUndo, canRedo, goPage } = useWorkspace();
  const router = useRouter();
  const [share, setShare] = useState(false);
  const pill = useId();
  const primary = doc.brand.colors.primary || "#5b5bf6";
  const SaveIcon = save === "saved" ? Cloud : save === "error" || save === "conflict" ? CloudOff : Loader2;

  return (
    <header className="relative z-30 grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-line bg-canvas px-3">
      <div className="flex min-w-0 items-center gap-2">
        <Link href="/studio" className="flex shrink-0 items-center gap-2 rounded-ctl pr-1 outline-none focus-visible:outline-2 focus-visible:outline-accent" title="All clients">
          <Image src="/logo.png" alt="" width={28} height={28} className="size-7 rounded-[8px]" priority />
          <span className="hidden text-sm font-semibold xl:inline">Studio</span>
        </Link>
        <IconButton label={ui.leftOpen ? "Hide the side panel" : "Show the side panel"} onClick={() => setUI((u) => ({ leftOpen: !u.leftOpen }))} className={cn(!ui.leftOpen && "bg-white/[0.06] text-fg")}>
          <PanelLeft />
        </IconButton>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="group flex min-w-0 items-center gap-2 rounded-ctl px-2 py-1.5 text-sm outline-none hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-accent">
              <span className="size-3.5 shrink-0 rounded-full" style={{ background: primary }} aria-hidden />
              <span className="truncate font-medium">{doc.name}</span>
              {page && (
                <>
                  <span className="text-fg-3">/</span>
                  <span className="truncate text-fg-2">{page.name}</span>
                </>
              )}
              <ChevronDown className="size-4 shrink-0 text-fg-3 transition-transform group-data-[state=open]:rotate-180" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-[70vh] w-64 overflow-y-auto">
            {doc.pages.map((p) => (
              <DropdownMenuItem key={p.id} onSelect={() => goPage(p.id)} className={cn(p.id === page?.id && "text-fg")}>
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                {p.id === page?.id && <Check />}
              </DropdownMenuItem>
            ))}
            {doc.pages.length > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem onSelect={() => router.push("/studio")}>All clients</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push(`/studio/c/${doc.id}/classic${page ? `#/c/${doc.id}` : ""}`)}>Open the classic editor</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-2">
        <div role="tablist" aria-label="View" className="flex h-9 rounded-ctl border border-line bg-s1 p-0.5">
          {(["sitemap", "design"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={ui.view === v}
              onClick={() => setUI({ view: v })}
              className={cn("relative rounded-[6px] px-3 text-[13px] outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent", ui.view === v ? "font-medium text-fg" : "text-fg-2 hover:text-fg")}
            >
              {ui.view === v && <ActivePill id={`${pill}-view`} />}
              <span className="relative">{v === "sitemap" ? "Sitemap" : "Page Design"}</span>
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Device" className={cn("flex h-9 rounded-ctl border border-line bg-s1 p-0.5 transition-opacity duration-200 ease-qp", ui.view === "sitemap" && "opacity-40")}>
          {(["all", ...DEVICE_KEYS] as const).map((d) => {
            const Icon = d === "all" ? Columns3 : DEVICE_ICON[d];
            const on = d === "all" ? ui.allDevices : !ui.allDevices && ui.device === d;
            const name = d === "all" ? "All devices side by side" : DEVICES[d].label;
            return (
              <button
                key={d}
                role="radio"
                aria-checked={on}
                aria-label={name}
                title={name}
                disabled={ui.view === "sitemap"}
                onClick={() => setUI(d === "all" ? { allDevices: true, allZoom: 1 } : { allDevices: false, device: d, zoom: "fit" })}
                className={cn("relative grid w-9 place-items-center rounded-[6px] outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent [&_svg]:size-4", on ? "text-fg" : "text-fg-3 hover:text-fg")}
              >
                {on && <ActivePill id={`${pill}-device`} />}
                <Icon className="relative" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5">
        <span className={cn("mr-1 hidden items-center gap-1.5 text-[13px] lg:flex", save === "error" || save === "conflict" ? "text-danger" : "text-fg-3")} title={doc.updatedBy ? `Last edit by ${doc.updatedBy}` : undefined}>
          <SaveIcon className={cn("size-4", (save === "saving" || save === "unsaved") && "animate-spin")} />
          {SAVE_TEXT[save]}
        </span>
        <IconButton label="Undo" onClick={undo} disabled={!canUndo}>
          <Undo2 />
        </IconButton>
        <IconButton label="Redo" onClick={redo} disabled={!canRedo}>
          <Redo2 />
        </IconButton>
        <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
          <Link href={`/studio/c/${doc.id}/brand`} aria-label="Brand" title="Brand">
            <Palette /> <span className="hidden xl:inline">Brand</span>
          </Link>
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setShare(true)}>
          <Share /> <span className="hidden sm:inline">Share</span>
        </Button>
        <Button asChild variant="primary" size="sm">
          <a href={`/studio/c/${doc.id}?present=1`} target="_blank" rel="noopener">
            <Eye /> Preview
          </a>
        </Button>
      </div>
      <AnimatePresence>{share && <ShareDialog key="share" clientId={doc.id} onClose={() => setShare(false)} />}</AnimatePresence>
    </header>
  );
}

type ShareInfo = { enabled: boolean; token?: string };
function ShareDialog({ clientId, onClose }: { clientId: string; onClose: () => void }) {
  const [sh, setSh] = useState<ShareInfo | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    api<{ share: ShareInfo }>("share", { id: clientId }).then((r) => setSh(r.share)).catch((e: Error) => setErr(e.message));
  }, [clientId]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const set = async (body: { enabled: boolean; reset?: boolean }) => {
    try {
      setSh((await api<{ share: ShareInfo }>("share", { method: "POST", id: clientId, body })).share);
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const url = sh?.enabled && sh.token ? `${window.location.origin}/studio/v/${sh.token}` : "";
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-6" role="dialog" aria-modal aria-labelledby="share-title" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ y: 10, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 6, scale: 0.98 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} className="w-full max-w-md rounded-panel border border-line-strong bg-s2 p-6 shadow-2xl">
        <h2 id="share-title" className="text-base font-semibold">Share a view-only link</h2>
        <p className="mt-2 text-sm text-fg-2">Clients can browse their app&apos;s pages on every device. They can&apos;t edit, notes stay hidden, and the link always shows the latest version.</p>
        {err && <p className="mt-3 text-sm text-danger">{err}</p>}
        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm">View-only link</span>
          <Switch checked={!!sh?.enabled} onChange={(v) => set({ enabled: v })} label="View-only link" />
        </div>
        {url ? (
          <>
            <div className="mt-4 flex gap-2">
              <input readOnly value={url} className="h-9 min-w-0 flex-1 rounded-ctl border border-line bg-s1 px-3 text-[13px] text-fg-2" onFocus={(e) => e.currentTarget.select()} aria-label="Link" />
              <Button
                variant="primary"
                size="md"
                onClick={async () => {
                  await navigator.clipboard.writeText(url).catch(() => undefined);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => set({ enabled: true, reset: true })}>Make a new link</Button>
              <span className="text-xs text-fg-3">The old link stops working.</span>
            </div>
          </>
        ) : (
          <p className="mt-3 text-[13px] text-fg-3">{sh ? "The link is off. Turn it on to get one." : "Loading"}</p>
        )}
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>Done</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

