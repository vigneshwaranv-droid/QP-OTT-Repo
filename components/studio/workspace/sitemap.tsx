"use client";

import { Folder, Plus } from "lucide-react";
import { type Page, blockLabel, flowsOf } from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";
import { RIcon } from "./parts";
import { NewPageMenu } from "./left-panel";
import { useWorkspace } from "./store";

/** Every flow as a column of its pages. Open a page to design it. */
export function Sitemap() {
  const { doc, K, page, setUI } = useWorkspace();
  const flows = flowsOf(doc);
  const open = (p: Page) => setUI({ pageId: p.id, selected: null, picker: null, view: "design" });
  return (
    <div className="h-full overflow-auto p-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold">Sitemap</h1>
          <p className="text-sm text-fg-2">{doc.pages.length} pages in {flows.length} flow{flows.length === 1 ? "" : "s"}. Open a page to design it; group pages in Flows on the left.</p>
        </div>
        <NewPageMenu align="end">
          <button type="button" className="flex h-9 items-center gap-2 rounded-ctl border border-line-strong bg-s3 px-3 text-[13px] text-fg hover:bg-s4">
            <Plus className="size-4" /> New page
          </button>
        </NewPageMenu>
      </div>
      <div className="flex items-start gap-4">
        {flows.map((f) => (
          <section key={f.id} aria-label={f.name} className="w-[232px] shrink-0 rounded-panel border border-line bg-s1 p-2">
            <h2 className="flex h-9 items-center gap-2 px-2 text-sm font-medium">
              <Folder className="size-4 text-fg-3" /> {f.name}
              <span className="ml-auto text-xs font-normal text-fg-3">{f.pageIds.length}</span>
            </h2>
            <div className="space-y-2">
              {f.pageIds.map((id) => {
                const p = doc.pages.find((x) => x.id === id);
                if (!p) return null;
                return (
                  <button key={id} type="button" onClick={() => open(p)} className={cn("block w-full rounded-card border bg-s2 p-3 text-left outline-none transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-accent", p.id === page?.id ? "border-fg-3" : "border-line")}>
                    <span className="flex items-center gap-2 text-[13px] font-medium text-fg">
                      <RIcon name={K.PAGE_ICONS[p.kind] || "grid"} className="text-fg-3" />
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      {p.inNav && <span className="rounded-[4px] bg-s4 px-1.5 text-[10px] font-medium uppercase tracking-wide text-fg-2" title="In the app's navigation">Nav</span>}
                    </span>
                    <span className="mt-2 block space-y-1">
                      {p.blocks.slice(0, 5).map((b) => (
                        <span key={b.id} className="flex items-center gap-1.5 text-xs text-fg-3">
                          <span className="size-1 rounded-full bg-fg-3" />
                          <span className="truncate">{blockLabel(K, b)}</span>
                        </span>
                      ))}
                      {p.blocks.length > 5 && <span className="block text-xs text-fg-3">and {p.blocks.length - 5} more</span>}
                      {!p.blocks.length && <span className="block text-xs text-fg-3">Empty page</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
        {!flows.length && <p className="text-sm text-fg-3">No pages yet.</p>}
      </div>
    </div>
  );
}
