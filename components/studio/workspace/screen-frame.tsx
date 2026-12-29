"use client";

import { useEffect, useRef, useState } from "react";
import type { Catalog, Device, Mode, Orientation, Page, Renderer, WorkDoc } from "../../../lib/workspace/model";
import { sizeOf } from "../../../lib/workspace/model";
import { cn } from "../../../lib/utils";

export type PaintOptions = {
  doc: WorkDoc;
  pageId?: string | null;
  page?: Page;
  device: Device;
  orientation: Orientation;
  mode: Mode;
  selected?: string | null;
  selectable?: boolean;
  showNotes?: boolean;
  scrollTo?: string | null;
};
export type HostEvent =
  | { type: "select"; id: string | null }
  | { type: "add"; kind: string }
  | { type: "go"; pageId: string }
  | { type: "scroll" }
  | { type: "painted"; size: [number, number] };
export type ScreenHost = {
  ready: Promise<void>;
  R: Renderer;
  K: Catalog;
  paint(o: PaintOptions): [number, number];
  rectOf(id: string): { x: number; y: number; w: number; h: number; clipTop: number; clipBottom: number } | null;
  scrollToBlock(id: string, smooth?: boolean): void;
  listen(fn: ((e: HostEvent) => void) | null): void;
};

const SRC = "/studio/screen.html?v=1.17.0";

/** One app screen, painted by the classic renderer inside an iframe and scaled to fit. */
export function ScreenFrame({
  opts,
  scale,
  onHost,
  onEvent,
  className,
  lazy,
  title = "App screen",
}: {
  opts: PaintOptions;
  scale: number;
  onHost?: (h: ScreenHost) => void;
  onEvent?: (e: HostEvent) => void;
  className?: string;
  lazy?: boolean;
  title?: string;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [host, setHost] = useState<ScreenHost | null>(null);
  const eventRef = useRef(onEvent);
  eventRef.current = onEvent;
  const [W, H] = sizeOf(opts.device, opts.orientation);

  const attach = async () => {
    const win = ref.current?.contentWindow as (Window & { QPScreen?: ScreenHost }) | null;
    if (!win?.QPScreen) return;
    const h = win.QPScreen;
    await h.ready;
    h.listen((e) => eventRef.current?.(e));
    setHost(h);
    onHost?.(h);
  };

  // the iframe can finish loading before React hydrates; pick it up either way
  useEffect(() => {
    const win = ref.current?.contentWindow as (Window & { QPScreen?: ScreenHost }) | null;
    if (win?.QPScreen) void attach();
    return () => {
      const w = ref.current?.contentWindow as (Window & { QPScreen?: ScreenHost }) | null;
      try {
        w?.QPScreen?.listen(null);
      } catch {
        /* gone */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (host) host.paint(opts);
  }, [host, opts]);

  return (
    <div className={cn("relative shrink-0", className)} style={{ width: W * scale, height: H * scale }}>
      <iframe
        ref={ref}
        src={SRC}
        title={title}
        loading={lazy ? "lazy" : undefined}
        onLoad={() => void attach()}
        tabIndex={opts.selectable ? 0 : -1}
        aria-hidden={opts.selectable ? undefined : true}
        className={cn("absolute left-0 top-0 origin-top-left border-0 bg-transparent transition-opacity duration-300 ease-qp", host ? "opacity-100" : "opacity-0", !opts.selectable && "pointer-events-none")}
        style={{ width: W, height: H, transform: `scale(${scale})` }}
      />
    </div>
  );
}
