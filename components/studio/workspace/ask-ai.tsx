"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, ChevronDown, Sparkles } from "lucide-react";
import { DEVICES, blockLabel } from "../../../lib/workspace/model";
import { useWorkspace } from "./store";

/**
 * Ask AI: a collapsible helper in the corner of the canvas.
 * It isn't connected to a model yet, so it handles the requests it can do on the spot
 * (adding components by name) and says plainly when it can't.
 */
export function AskAI() {
  const { K, page, selected, isChrome, ui, addBlock } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [reply, setReply] = useState("");
  const where = [page?.name, selected ? (isChrome ? K.COMPONENTS[selected.kind]?.label : blockLabel(K, selected)) : null, DEVICES[ui.device].label].filter(Boolean).join(" · ");
  const suggestions = ["Add a Top 10 rail", "Add a promo banner", "Add category chips"];

  const run = (q: string) => {
    const s = q.trim();
    if (!s) return;
    setText("");
    const lower = s.toLowerCase();
    if (/\badd\b/.test(lower)) {
      const words = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !["rail", "the", "and", "add"].includes(w));
      let best: [string, number] | null = null;
      for (const [k, d] of Object.entries(K.COMPONENTS)) {
        if (d.app) continue;
        const hits = words(`${d.label} ${k}`).filter((w) => lower.includes(w)).length;
        if (hits && (!best || hits > best[1])) best = [k, hits];
      }
      if (best) {
        addBlock(best[0]);
        setReply(`Added ${K.COMPONENTS[best[0]].label}${selected && !isChrome ? " below the selected block" : ""}.`);
        return;
      }
    }
    setReply("I can add components by name for now, like \u201cAdd a Top 10 rail\u201d. Other edits will work once Ask AI is connected to a model.");
  };

  return (
    <div className="pointer-events-none absolute bottom-6 right-6 z-30 flex flex-col items-end">
      <AnimatePresence initial={false} mode="wait">
        {open ? (
          <motion.section
            key="panel"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Ask AI"
            className="pointer-events-auto w-[344px] rounded-panel border border-line-strong bg-s2 p-3 shadow-[0_20px_60px_rgb(0_0_0/0.7)]"
          >
            <header className="mb-2 flex items-start gap-2.5 px-1">
              <span className="mt-0.5 grid size-7 place-items-center rounded-full bg-fg text-canvas">
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold">Ask AI</h2>
                <p className="truncate text-xs text-fg-3">Working on {where}</p>
              </div>
              <button type="button" aria-label="Collapse" onClick={() => setOpen(false)} className="grid size-7 place-items-center rounded-ctl text-fg-2 hover:bg-white/[0.06] hover:text-fg">
                <ChevronDown className="size-4" />
              </button>
            </header>
            <div className="space-y-1">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => run(s)} className="flex w-full items-center gap-2 rounded-ctl border border-line bg-s1 px-3 py-2 text-left text-[13px] text-fg-2 outline-none hover:border-line-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-accent">
                  <Sparkles className="size-3.5 shrink-0 text-fg-3" /> {s}
                </button>
              ))}
            </div>
            {reply && <p className="mt-2 rounded-ctl bg-s1 px-3 py-2 text-xs text-fg-2" role="status">{reply}</p>}
            <form
              className="relative mt-2"
              onSubmit={(e) => {
                e.preventDefault();
                run(text);
              }}
            >
              <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Describe a change…" aria-label="Describe a change" className="h-11 w-full rounded-card border border-line bg-s1 pl-3 pr-12 text-[13px] text-fg outline-none placeholder:text-fg-3 focus:border-fg-3" />
              <button type="submit" disabled={!text.trim()} aria-label="Send" className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-fg text-canvas disabled:opacity-30">
                <ArrowUp className="size-4" />
              </button>
            </form>
          </motion.section>
        ) : (
          <motion.button
            key="fab"
            type="button"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setOpen(true)}
            className="pointer-events-auto flex h-12 items-center gap-2 rounded-full bg-fg px-5 text-sm font-medium text-canvas shadow-[0_12px_32px_rgb(0_0_0/0.5)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Sparkles className="size-4" /> Ask AI
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
