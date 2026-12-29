"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import type { Media } from "../../../lib/workspace/model";
import { downscale, mediaTypeOf, studio } from "../../../lib/studio-api";
import { Button } from "../../ui/button";
import { FieldLabel, IconButton, inputCls } from "./parts";
import { useWorkspace } from "./store";

const MAX = 2_000_000; // uploads are kept in the team database

/** One image or video: upload a file, or paste a link to one. */
export function MediaField({ label, help, dot, value, onChange }: { label: string; help?: string; dot: React.ReactNode; value: Media | null; onChange: (v: Media | null) => void }) {
  const { doc, toast } = useWorkspace();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");

  const run = async (work: () => Promise<Media>) => {
    setBusy(true);
    try {
      const m = await work();
      onChange(m);
      toast(m.type === "video" ? "Video added" : "Image added");
    } catch (e) {
      toast((e as Error).message || "Couldn't add that file");
    } finally {
      setBusy(false);
    }
  };
  const upload = (f: File) =>
    run(async () => {
      const video = f.type === "video/mp4" || f.type === "video/webm";
      if (!video && !f.type.startsWith("image/")) throw new Error("Choose an image, or an MP4 or WebM video");
      if (video && f.size > MAX) throw new Error("Videos can be up to 2 MB. For a bigger one, paste a link.");
      if (video) {
        const local = URL.createObjectURL(f);
        const plays = (await mediaTypeOf(local)) === "video";
        URL.revokeObjectURL(local);
        if (!plays) throw new Error("That video couldn't be played. Export it as MP4 (H.264) or WebM.");
      }
      let d: { blob: Blob; type: string } = { blob: f, type: f.type };
      if (!video && f.type !== "image/svg+xml") {
        d = await downscale(f, 1920, "image/webp");
        if (d.blob.type !== "image/webp" || d.blob.size > MAX) d = await downscale(f, 1920, "image/jpeg"); // Safari can't write WebP
      }
      if (d.blob.size > MAX) throw new Error("That image is too large. Use one up to 2 MB.");
      const a = await studio.upload(doc.id, d.blob, d.type);
      return { url: a.url, type: video ? "video" : "image", name: f.name };
    });
  const addLink = () =>
    run(async () => {
      const url = link.trim();
      if (!/^https:\/\/\S+$/i.test(url)) throw new Error("Paste a link that starts with https://");
      const type = await mediaTypeOf(url);
      if (!type) throw new Error("That link didn't open as an image or video. Use a direct link to the file.");
      setLink("");
      return { url, type, name: decodeURIComponent(new URL(url).pathname.split("/").pop() || "") || new URL(url).hostname };
    });

  return (
    <div>
      <FieldLabel hint={help}>{label}{dot}</FieldLabel>
      {value?.url && (
        <div className="mb-2 flex items-center gap-3 rounded-card border border-line bg-s1 p-2 pr-1.5">
          {value.type === "video" ? (
            <video key={value.url} src={value.url} muted playsInline preload="metadata" className="h-14 w-10 shrink-0 rounded-[6px] bg-black object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value.url} alt="" className="h-14 w-10 shrink-0 rounded-[6px] bg-black object-cover" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] text-fg" title={value.name}>{value.name || "Untitled"}</span>
            <span className="block text-xs text-fg-3">{value.type === "video" ? "Video" : "Image"}</span>
          </span>
          <IconButton label="Remove image or video" onClick={() => onChange(null)}><X /></IconButton>
        </div>
      )}
      <input ref={file} type="file" accept="image/*,video/mp4,video/webm" aria-label={label} className="sr-only" tabIndex={-1} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }} />
      <Button variant="secondary" className="w-full" disabled={busy} onClick={() => file.current?.click()}>
        <Upload /> {busy ? "Adding" : value?.url ? "Replace file" : "Upload image or video"}
      </Button>
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (link.trim() && !busy) void addLink(); }}>
        <input type="url" aria-label="Link to an image or video" placeholder="Or paste a link" value={link} onChange={(e) => setLink(e.target.value)} className={inputCls} />
        {link.trim() && <Button type="submit" variant="secondary" disabled={busy}>Add</Button>}
      </form>
      <p className="mt-1.5 text-xs text-fg-3">Videos play without sound. Uploads can be up to 2 MB; link to bigger files.</p>
    </div>
  );
}
