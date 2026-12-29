"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LinearProgress } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import { PlatformHeader } from "./platform-header";

type WorkspaceProps = {
  title: string;
  legacyPath: string;
  token?: string;
  /** hash route inside the embedded app, e.g. "#/c/abc123" */
  hash?: string;
};

type FrameNav = { type: "qp-studio-nav"; to: "clients" | "brand" | "login"; id?: string };

export function Workspace({ title, legacyPath, token, hash = "" }: WorkspaceProps) {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // the embedded studio asks us to move between the React screens (clients, brand setup)
  useEffect(() => {
    const onMessage = (e: MessageEvent<FrameNav>) => {
      if (e.origin !== window.location.origin || e.data?.type !== "qp-studio-nav") return;
      if (e.data.to === "brand" && e.data.id) router.push(`/studio/c/${e.data.id}/brand`);
      else router.push("/studio");
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [router]);

  const base = token ? `${legacyPath}?viewToken=${encodeURIComponent(token)}` : legacyPath;
  const frameUrl = `${base}${hash}`;

  // the server-rendered iframe can finish loading before React attaches onLoad; pick it up either way
  useEffect(() => {
    const d = frame.current?.contentDocument;
    if (d?.readyState === "complete" && d.URL !== "about:blank") setLoaded(true);
  }, [frameUrl]);

  return (
    <main className="flex h-dvh min-h-[420px] flex-col bg-canvas">
      <PlatformHeader context={token ? title : undefined} />
      <section aria-label={title} className="relative min-h-0 flex-1 overflow-hidden bg-canvas">
        <AnimatePresence>
          {!loaded && (
            <motion.div
              key="loading"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 z-10 grid place-items-center bg-canvas"
              role="status"
              aria-label={`Opening ${title}`}
            >
              <LinearProgress sx={{ position: "absolute", top: 0, left: 0, right: 0 }} />
              <Image src="/logo.png" alt="" width={32} height={32} className="size-8 rounded-full opacity-80" />
            </motion.div>
          )}
        </AnimatePresence>
        <iframe
          key={frameUrl}
          ref={frame}
          title={title}
          src={frameUrl}
          onLoad={() => setLoaded(true)}
          className={`h-full w-full border-0 transition-opacity duration-300 ease-qp ${loaded ? "opacity-100" : "opacity-0"}`}
          allow="clipboard-read; clipboard-write"
        />
      </section>
    </main>
  );
}
