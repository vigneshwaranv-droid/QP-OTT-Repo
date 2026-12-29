"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ClientDoc } from "../../../lib/brand";
import type { SaveState } from "../../../lib/use-client-doc";
import {
  type Block,
  type Catalog,
  type Device,
  type Mode,
  type Orientation,
  type Page,
  type Renderer,
  type WorkDoc,
  chromeOf,
  clone,
  duplicatePage,
  ensureChrome,
  ensureFlows,
  makePage,
  modesAllowed,
  newBlock,
  placeNewPage,
  removePage,
} from "../../../lib/workspace/model";
import type { ScreenHost } from "./screen-frame";

export type LeftTab = "flows" | "pages" | "components" | "layers";
export type Picker = null | "component" | "page";
export type UI = {
  view: "design" | "sitemap";
  /** the Sitemap shows either the page structure or the prototype connections */
  sitemap: "structure" | "prototype";
  /** Page Design shows every device side by side; `device` is the one being edited */
  allDevices: boolean;
  /** how much larger than "all of them fit" the side-by-side screens are */
  allZoom: number;
  device: Device;
  orientation: Orientation;
  mode: Mode;
  pageId: string | null;
  selected: string | null;
  leftTab: LeftTab;
  leftOpen: boolean;
  rightTab: "design" | "notes";
  picker: Picker;
  zoom: "fit" | number;
  scope: "device" | "all";
};

type Ctx = {
  doc: WorkDoc;
  K: Catalog;
  R: Renderer;
  me: string;
  save: SaveState;
  ui: UI;
  setUI: (patch: Partial<UI> | ((u: UI) => Partial<UI>)) => void;
  page: Page | null;
  selected: Block | null;
  isChrome: boolean;
  commit: (mutate: (d: WorkDoc) => void) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  toast: (msg: string) => void;
  host: ScreenHost | null;
  setHost: (h: ScreenHost | null) => void;
  select: (id: string | null, opts?: { scroll?: boolean }) => void;
  goPage: (id: string) => void;
  addPage: (kind: string, flowId?: string) => void;
  copyPage: (id: string) => string | null;
  deletePage: (id: string) => void;
  addBlock: (kind: string, at?: number) => void;
};

const WorkspaceCtx = createContext<Ctx | null>(null);
export const useWorkspace = () => {
  const c = useContext(WorkspaceCtx);
  if (!c) throw new Error("useWorkspace outside WorkspaceProvider");
  return c;
};

const UI_KEY = "qp-studio-ui";

export function WorkspaceProvider({
  doc,
  K,
  R,
  me,
  save,
  update,
  host,
  setHost,
  toast,
  children,
}: {
  doc: WorkDoc;
  K: Catalog;
  R: Renderer;
  me: string;
  save: SaveState;
  update: (mutate: (d: ClientDoc) => void) => void;
  host: ScreenHost | null;
  setHost: (h: ScreenHost | null) => void;
  toast: (msg: string) => void;
  children: React.ReactNode;
}) {
  const [ui, setUIState] = useState<UI>(() => {
    const url = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    let saved: Partial<UI> = {};
    try {
      saved = JSON.parse(localStorage.getItem(UI_KEY) || "{}");
    } catch {
      /* private mode */
    }
    const pageId = url?.get("page") ?? null;
    return {
      view: "design",
      sitemap: "structure",
      allDevices: saved.allDevices ?? true,
      allZoom: 1,
      device: saved.device ?? "mobile",
      orientation: "portrait",
      mode: modesAllowed(doc).includes(saved.mode ?? "dark") ? saved.mode ?? "dark" : modesAllowed(doc)[0],
      pageId: doc.pages.some((p) => p.id === pageId) ? pageId : doc.pages[0]?.id ?? null,
      selected: null,
      leftTab: doc.pages.length ? "pages" : "pages",
      leftOpen: saved.leftOpen ?? true,
      rightTab: "design",
      picker: null,
      zoom: "fit",
      scope: "device",
    };
  });
  const setUI = useCallback((patch: Partial<UI> | ((u: UI) => Partial<UI>)) => {
    setUIState((u) => ({ ...u, ...(typeof patch === "function" ? patch(u) : patch) }));
  }, []);

  // remember a few view choices, and keep the open page in the address bar
  useEffect(() => {
    try {
      localStorage.setItem(UI_KEY, JSON.stringify({ allDevices: ui.allDevices, device: ui.device, mode: ui.mode, leftOpen: ui.leftOpen }));
    } catch {
      /* private mode */
    }
  }, [ui.allDevices, ui.device, ui.mode, ui.leftOpen]);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (ui.pageId) url.searchParams.set("page", ui.pageId);
    else url.searchParams.delete("page");
    window.history.replaceState(window.history.state, "", url);
  }, [ui.pageId]);

  const page = useMemo(() => doc.pages.find((p) => p.id === ui.pageId) ?? doc.pages[0] ?? null, [doc.pages, ui.pageId]);
  const isChrome = !!ui.selected?.startsWith("chrome:");
  const selected = useMemo<Block | null>(() => {
    if (!ui.selected) return null;
    if (ui.selected.startsWith("chrome:")) {
      const c = chromeOf(K, doc);
      return ui.selected === "chrome:topbar" ? c.topbar : c.nav;
    }
    return page?.blocks.find((b) => b.id === ui.selected) ?? null;
  }, [ui.selected, page, doc, K]);

  // ---- undo and redo: whole-document snapshots, like the classic editor
  const docRef = useRef(doc);
  docRef.current = doc;
  const past = useRef<string[]>([]);
  const future = useRef<string[]>([]);
  const [, bump] = useState(0);
  const commit = useCallback(
    (mutate: (d: WorkDoc) => void) => {
      past.current.push(JSON.stringify(docRef.current));
      if (past.current.length > 80) past.current.shift();
      future.current = [];
      update((d) => {
        ensureChrome(K, d as WorkDoc);
        mutate(d as WorkDoc);
      });
      bump((n) => n + 1);
    },
    [update, K],
  );
  const replace = useCallback(
    (json: string) => {
      const next = JSON.parse(json) as WorkDoc;
      update((d) => {
        for (const k of Object.keys(d)) delete (d as Record<string, unknown>)[k];
        Object.assign(d, next);
      });
    },
    [update],
  );
  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(JSON.stringify(docRef.current));
    replace(prev);
    bump((n) => n + 1);
  }, [replace]);
  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(JSON.stringify(docRef.current));
    replace(next);
    bump((n) => n + 1);
  }, [replace]);

  // a page or block that disappears (undo, delete) shouldn't stay selected
  useEffect(() => {
    if (ui.pageId && !doc.pages.some((p) => p.id === ui.pageId)) setUI({ pageId: doc.pages[0]?.id ?? null, selected: null, picker: null });
    else if (ui.selected && !ui.selected.startsWith("chrome:") && page && !page.blocks.some((b) => b.id === ui.selected)) setUI({ selected: null, picker: null });
  }, [doc.pages, ui.pageId, ui.selected, page, setUI]);

  const select = useCallback(
    (id: string | null, opts?: { scroll?: boolean }) => {
      setUI((u) => ({ selected: id, picker: u.selected === id ? u.picker : null }));
      if (id && opts?.scroll && !id.startsWith("chrome:")) host?.scrollToBlock(id);
    },
    [host, setUI],
  );
  const goPage = useCallback((id: string) => setUI({ pageId: id, selected: null, picker: null }), [setUI]);

  const addPage = useCallback(
    (kind: string, flowId?: string) => {
      const p = makePage(K, docRef.current, kind);
      commit((d) => {
        const flow = flowId ? ensureFlows(d).find((f) => f.id === flowId) : undefined;
        d.pages.push(p);
        if (flow) flow.pageIds.push(p.id);
        else placeNewPage(d, p, ui.pageId);
      });
      setUI({ pageId: p.id, selected: null, picker: null, leftTab: p.blocks.length ? "layers" : "components" });
      toast(p.blocks.length ? `${p.name} page added` : "Blank page added. Name it, then add components.");
    },
    [K, commit, setUI, toast, ui.pageId],
  );

  const copyPage = useCallback(
    (id: string) => {
      let copy: Page | null = null;
      commit((d) => { copy = duplicatePage(d, id); });
      return (copy as Page | null)?.id ?? null;
    },
    [commit],
  );
  const deletePage = useCallback(
    (id: string) => {
      const name = docRef.current.pages.find((p) => p.id === id)?.name;
      commit((d) => removePage(d, id));
      toast(`${name} deleted. Press Ctrl+Z to undo.`);
    },
    [commit, toast],
  );

  const addBlock = useCallback(
    (kind: string, at?: number) => {
      const def = K.COMPONENTS[kind];
      if (!def) return;
      const b = newBlock(K, kind);
      let pid = page?.id ?? null;
      commit((d) => {
        let p = d.pages.find((x) => x.id === pid);
        if (!p) {
          const np = makePage(K, d, "blank");
          d.pages.push(np);
          placeNewPage(d, np, null);
          p = np;
          pid = np.id;
        }
        if (kind === "splash" && !p.blocks.length) p.chrome = "none"; // a splash covers the app bars
        const i = at ?? (ui.selected && !ui.selected.startsWith("chrome:") ? p.blocks.findIndex((x) => x.id === ui.selected) + 1 : p.blocks.length);
        p.blocks.splice(Math.max(0, Math.min(i, p.blocks.length)), 0, clone(b));
      });
      setUI({ pageId: pid, selected: b.id, picker: null });
      setTimeout(() => host?.scrollToBlock(b.id), 120);
      toast(`${def.label} added`);
    },
    [K, page, commit, setUI, ui.selected, host, toast],
  );

  const value: Ctx = {
    doc,
    K,
    R,
    me,
    save,
    ui,
    setUI,
    page,
    selected,
    isChrome,
    commit,
    undo,
    redo,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    toast,
    host,
    setHost,
    select,
    goPage,
    addPage,
    copyPage,
    deletePage,
    addBlock,
  };
  return <WorkspaceCtx.Provider value={value}>{children}</WorkspaceCtx.Provider>;
}
