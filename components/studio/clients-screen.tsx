"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "motion/react";
import { Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Snackbar } from "@mui/material";
import { Copy, MoreHorizontal, Plus, Search, Trash2 } from "lucide-react";
import { PlatformHeader } from "../platform-header";
import { Button } from "../ui/button";
import { Chip } from "../ui/chip";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { studio } from "../../lib/studio-api";
import type { ClientSummary } from "../../lib/brand";
import { useSession } from "./session";

const EASE = [0.25, 0.46, 0.45, 0.94] as const;

function ago(iso?: string) {
  if (!iso) return "";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function ClientsScreen() {
  const router = useRouter();
  const { name, signOut } = useSession();
  const [clients, setClients] = useState<ClientSummary[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [dup, setDup] = useState<ClientSummary | null>(null);
  const [del, setDel] = useState<ClientSummary | null>(null);

  const load = useCallback(() => {
    studio
      .clients()
      .then((r) => setClients(r.clients))
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (clients ?? []).filter((c) => !q || (c.name || "").toLowerCase().includes(q));
  }, [clients, query]);

  return (
    <div className="min-h-dvh bg-canvas">
      <PlatformHeader>
        <span className="hidden text-[13px] text-fg-2 sm:inline">{name}</span>
        <Button variant="ghost" size="md" onClick={signOut}>Sign out</Button>
      </PlatformHeader>

      <main className="mx-auto w-full max-w-[1200px] px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-medium leading-tight tracking-[-0.02em]">Clients</h1>
            <p className="mt-2 text-fg-2">Every client&apos;s brand, pages and style choices, saved for the whole team</p>
          </div>
          <div className="flex w-full items-center gap-3 sm:w-auto">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-3" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clients" aria-label="Search clients" className="pl-9" />
            </div>
            <Button variant="primary" size="lg" asChild>
              <Link href="/studio/new"><Plus /> New client</Link>
            </Button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {error && <p className="col-span-full text-danger">{error}</p>}
          {!clients && !error && Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={236} sx={{ borderRadius: "12px" }} animation="wave" />
          ))}
          {clients && (
            <>
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                <Link
                  href="/studio/new"
                  className="group flex h-full min-h-[236px] flex-col items-start justify-end gap-1 rounded-card border border-dashed border-line-strong p-5 outline-none transition-colors duration-150 ease-qp hover:border-white/30 hover:bg-s2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="mb-auto grid size-9 place-items-center rounded-ctl border border-line-strong text-fg-2 transition-colors group-hover:text-fg">
                    <Plus className="size-4" />
                  </span>
                  <span className="font-medium">New client</span>
                  <span className="text-[13px] text-fg-3">Set up their brand, then build their app</span>
                </Link>
              </motion.div>
              {shown.map((c, i) => (
                <ClientCard
                  key={c.id}
                  c={c}
                  index={i}
                  onBrand={() => router.push(`/studio/c/${c.id}/brand`)}
                  onPresent={() => router.push(`/studio/c/${c.id}?present=1`)}
                  onDuplicate={() => setDup(c)}
                  onDelete={() => setDel(c)}
                />
              ))}
              {clients.length > 0 && shown.length === 0 && (
                <p className="col-span-full text-fg-2">No clients match “{query}”</p>
              )}
            </>
          )}
        </div>
      </main>

      <DuplicateDialog
        client={dup}
        onClose={() => setDup(null)}
        onDone={(id) => router.push(`/studio/c/${id}`)}
        onError={setToast}
      />
      <DeleteDialog
        client={del}
        onClose={() => setDel(null)}
        onDone={() => {
          setDel(null);
          setToast("Client deleted");
          load();
        }}
        onError={setToast}
      />
      <Snackbar open={!!toast} autoHideDuration={2600} onClose={() => setToast("")} message={toast} anchorOrigin={{ vertical: "bottom", horizontal: "center" }} />
    </div>
  );
}

function ClientCard({
  c,
  index,
  onBrand,
  onPresent,
  onDuplicate,
  onDelete,
}: {
  c: ClientSummary;
  index: number;
  onBrand: () => void;
  onPresent: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const primary = c.colors?.primary || "#5b5bf6";
  const secondary = c.colors?.secondary || "#ff6b35";
  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE, delay: Math.min(index + 1, 8) * 0.03 }}
      className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-s2 transition-[color,background-color,border-color,translate] duration-200 ease-soft hover:-translate-y-0.5 hover:border-line-strong hover:bg-s3"
    >
      <div className="relative grid h-28 place-items-center" style={{ background: primary }}>
        {c.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.logo} alt="" className="max-h-12 max-w-[60%] object-contain" />
        ) : (
          <Image src="/logo.png" alt="" width={36} height={36} className="size-9 rounded-full opacity-90" />
        )}
        <span className="absolute inset-x-0 bottom-0 h-1" style={{ background: secondary }} />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h2 className="truncate font-medium">
          <Link
            href={`/studio/c/${c.id}`}
            className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
          >
            {c.name}
          </Link>
        </h2>
        <p className="flex items-center gap-2 text-[13px] text-fg-2">
          {c.pages || 0} {c.pages === 1 ? "page" : "pages"}
          {c.share && <Chip>Link on</Chip>}
        </p>
        <p className="text-xs text-fg-3">
          Edited {ago(c.updatedAt)}
          {c.updatedBy ? ` by ${c.updatedBy}` : ""}
        </p>
        <div className="relative z-10 mt-3 flex items-center gap-1 border-t border-line pt-3">
          <Button variant="ghost" size="sm" onClick={onBrand}>Brand</Button>
          <Button variant="ghost" size="sm" onClick={onPresent}>Present</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="ml-auto size-8" aria-label={`More for ${c.name}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={onDuplicate}><Copy /> Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem tone="danger" onSelect={onDelete}><Trash2 /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.article>
  );
}

function DuplicateDialog({
  client,
  onClose,
  onDone,
  onError,
}: {
  client: ClientSummary | null;
  onClose: () => void;
  onDone: (id: string) => void;
  onError: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (client) setName(`${client.name} copy`);
  }, [client]);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (!client) return;
    setBusy(true);
    try {
      const { doc } = await studio.client(client.id);
      const r = await studio.create({ ...doc, name: name.trim() || "New client" });
      onDone(r.doc.id);
    } catch (err) {
      onError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Dialog open={!!client} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" slotProps={{ paper: { component: "form", onSubmit: go } }}>
      <DialogTitle sx={{ fontWeight: 500 }}>Duplicate client</DialogTitle>
      <DialogContent sx={{ pt: "8px !important" }}>
        <Label htmlFor="dup-name" className="mb-2 block">Client name</Label>
        <Input id="dup-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus />
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1, gap: 1 }}>
        <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="primary" type="submit" disabled={busy}>{busy ? "Duplicating" : "Duplicate"}</Button>
      </DialogActions>
    </Dialog>
  );
}

function DeleteDialog({
  client,
  onClose,
  onDone,
  onError,
}: {
  client: ClientSummary | null;
  onClose: () => void;
  onDone: () => void;
  onError: (m: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  async function go() {
    if (!client) return;
    setBusy(true);
    try {
      await studio.remove(client.id);
      onDone();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={!!client} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 500 }}>Delete {client?.name}?</DialogTitle>
      <DialogContent>
        <p className="text-fg-2">
          This removes the client&apos;s brand, pages and uploaded files for the whole team, and turns off its view-only link. It can&apos;t be undone.
        </p>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1, gap: 1 }}>
        <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="danger" onClick={go} disabled={busy}>{busy ? "Deleting" : "Delete client"}</Button>
      </DialogActions>
    </Dialog>
  );
}
