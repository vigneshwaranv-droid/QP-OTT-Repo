import type { ClientDoc, ClientSummary } from "./brand";

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

type Opts = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  id?: string;
  body?: unknown;
  query?: Record<string, string>;
};

export async function api<T = unknown>(op: string, { method = "GET", id, body, query }: Opts = {}): Promise<T> {
  const q = new URLSearchParams({ op, ...(id ? { id } : {}), ...(query ?? {}) });
  const res = await fetch(`/api/studio?${q}`, {
    method,
    credentials: "same-origin",
    headers: { "X-QP": "1", ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json: Record<string, unknown> = {};
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    throw new ApiError((json.error as string) || `Something went wrong (${res.status})`, res.status, json);
  }
  return json as T;
}

export type SessionInfo = {
  me: { name: string } | null;
  setup: { password: boolean; database: boolean };
};

export const studio = {
  me: () => api<SessionInfo>("me"),
  login: (name: string, password: string) => api<{ name: string }>("login", { method: "POST", body: { name, password } }),
  logout: () => api("logout", { method: "POST" }),
  clients: () => api<{ clients: ClientSummary[] }>("clients"),
  client: (id: string) => api<{ doc: ClientDoc; rev: number }>("client", { id }),
  create: (doc: Partial<ClientDoc>) => api<{ doc: ClientDoc; rev: number }>("client", { method: "POST", body: { doc } }),
  save: (id: string, doc: ClientDoc, rev: number) =>
    api<{ rev: number; updatedAt: string; updatedBy: string }>("client", { method: "PUT", id, body: { rev, doc } }),
  remove: (id: string) => api("client", { method: "DELETE", id }),
  async upload(clientId: string, blob: Blob, type: string) {
    const data = await toBase64(blob);
    return api<{ id: string; url: string }>("asset", { method: "POST", id: clientId, body: { type, data } });
  },
};

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** What a link points at, found by loading it. Null when it can't be shown. */
export async function mediaTypeOf(url: string): Promise<"image" | "video" | null> {
  const opens = (el: HTMLImageElement | HTMLVideoElement, event: string) =>
    new Promise<boolean>((resolve) => {
      const done = (ok: boolean) => { clearTimeout(t); resolve(ok); };
      const t = setTimeout(() => done(false), 10000);
      el.addEventListener(event, () => done(true), { once: true });
      el.addEventListener("error", () => done(false), { once: true });
      el.src = url;
    });
  if (await opens(new Image(), "load")) return "image";
  const v = document.createElement("video");
  v.muted = true;
  v.preload = "metadata";
  const ok = await opens(v, "loadedmetadata");
  v.removeAttribute("src");
  v.load();
  return ok ? "video" : null;
}

/** Shrink a raster image before upload; SVG passes through untouched. */
export async function downscale(file: File, max: number, type = "image/png", quality = 0.86) {
  if (file.type === "image/svg+xml") return { blob: file as Blob, type: file.type };
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't read that image"))), type, quality),
  );
  return { blob, type };
}
