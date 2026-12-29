"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { LinearProgress } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import { useClientDoc } from "../../../lib/use-client-doc";
import type { Catalog, Renderer, WorkDoc } from "../../../lib/workspace/model";
import { useSession } from "../session";
import { Button } from "../../ui/button";
import { ScreenFrame, type ScreenHost } from "./screen-frame";
import { WorkspaceProvider, useWorkspace } from "./store";
import { TopBar } from "./top-bar";
import { LeftPanel } from "./left-panel";
import { Canvas } from "./canvas";
import { RightPanel } from "./right-panel";
import { AskAI } from "./ask-ai";
import { Sitemap } from "./sitemap";

export function StudioWorkspace({ clientId }: { clientId: string }) {
  const { name } = useSession();
  const { doc, loadError, save, conflict, update, resolve } = useClientDoc(clientId);
  const [runtime, setRuntime] = useState<{ K: Catalog; R: Renderer } | null>(null);
  const [host, setHost] = useState<ScreenHost | null>(null);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2400);
  }, []);

  // a hidden screen loads the renderer and component catalogue once; every panel reads from it
  const bootOpts = useMemo(
    () => (doc ? { doc: doc as WorkDoc, device: "mobile" as const, orientation: "portrait" as const, mode: "dark" as const } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doc?.id],
  );

  if (loadError) {
    return (
      <main className="grid h-dvh place-items-center bg-canvas p-6 text-center">
        <div className="max-w-sm space-y-4">
          <p className="text-[15px] font-medium text-fg">We couldn&apos;t open this client</p>
          <p className="text-sm text-fg-2">{loadError}</p>
          <Button asChild variant="secondary">
            <Link href="/studio">Back to clients</Link>
          </Button>
        </div>
      </main>
    );
  }

  const ready = doc && runtime;
  return (
    <main className="relative h-dvh min-h-[560px] overflow-hidden bg-canvas text-fg">
      {bootOpts && (
        <div className="pointer-events-none absolute -left-[9999px] top-0 opacity-0" aria-hidden>
          <ScreenFrame opts={bootOpts} scale={0.05} lazy={false} onHost={(h) => setRuntime({ K: h.K, R: h.R })} />
        </div>
      )}
      <AnimatePresence>
        {!ready && (
          <motion.div key="loading" exit={{ opacity: 0 }} className="absolute inset-0 z-50 grid place-items-center bg-canvas" role="status" aria-label="Opening Client Studio">
            <LinearProgress sx={{ position: "absolute", top: 0, left: 0, right: 0 }} />
            <Image src="/logo.png" alt="" width={32} height={32} className="size-8 rounded-full opacity-80" />
          </motion.div>
        )}
      </AnimatePresence>
      {ready && (
        <WorkspaceProvider
          doc={doc as WorkDoc}
          K={runtime.K}
          R={runtime.R}
          me={name}
          save={save}
          update={update}
          host={host}
          setHost={setHost}
          toast={toast}
        >
          <Shell />
        </WorkspaceProvider>
      )}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            key={toastMsg}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            className="pointer-events-none absolute bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line-strong bg-s4 px-4 py-2 text-[13px] text-fg shadow-xl"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
      {conflict && (
        <motion.div key="conflict" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="absolute inset-0 z-[60] grid place-items-center bg-black/60 p-6" role="dialog" aria-modal aria-labelledby="conflict-title">
          <motion.div initial={{ y: 10, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} className="w-full max-w-md rounded-panel border border-line-strong bg-s2 p-6 shadow-2xl">
            <h2 id="conflict-title" className="text-base font-semibold">Someone else changed this client</h2>
            <p className="mt-2 text-sm text-fg-2">
              {conflict.doc.updatedBy || "A teammate"} saved changes while you were editing. Load their version, or keep yours and replace theirs.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => resolve("theirs")}>Load their version</Button>
              <Button variant="primary" onClick={() => resolve("mine")}>Keep mine</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </main>
  );
}

function Shell() {
  const { ui, undo, redo, selected, isChrome, page, commit, select, setUI } = useWorkspace();

  // keyboard: undo, redo, delete the selected block, escape to step back
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.closest("input, textarea, select, [contenteditable=true]");
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z" && !typing) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y" && !typing) {
        e.preventDefault();
        redo();
      } else if ((e.key === "Delete" || e.key === "Backspace") && !typing && ui.view === "design" && selected && !isChrome && page) {
        e.preventDefault();
        const id = selected.id;
        commit((d) => {
          const p = d.pages.find((x) => x.id === page.id);
          if (p) p.blocks = p.blocks.filter((b) => b.id !== id);
        });
        select(null);
      } else if (e.key === "Escape" && !typing) {
        if (ui.picker) setUI({ picker: null });
        else select(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, selected, isChrome, page, commit, select, ui.picker, ui.view, setUI]);

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <LeftPanel />
        <div className="relative min-w-0 flex-1">
          <div key={ui.view} className="h-full animate-fade-in">{ui.view === "sitemap" ? <Sitemap /> : <Canvas />}</div>
          {ui.view === "design" && <AskAI />}
        </div>
        {ui.view === "design" && <RightPanel />}
      </div>
    </div>
  );
}
