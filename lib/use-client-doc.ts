"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, studio } from "./studio-api";
import { loadFonts, normaliseDoc, type ClientDoc } from "./brand";

export type SaveState = "saved" | "saving" | "unsaved" | "error" | "conflict";
export type Conflict = { doc: ClientDoc; rev: number };

/** Loads one client and autosaves edits (debounced, compare-and-set on the server's revision). */
export function useClientDoc(id: string | undefined) {
  const [doc, setDoc] = useState<ClientDoc | null>(null);
  const [loadError, setLoadError] = useState("");
  const [save, setSave] = useState<SaveState>("saved");
  const [conflict, setConflict] = useState<Conflict | null>(null);

  const docRef = useRef<ClientDoc | null>(null);
  const revRef = useRef(0);
  const version = useRef(0);
  const saved = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inflight = useRef<Promise<void> | null>(null);
  const flushRef = useRef<() => Promise<void>>(() => Promise.resolve());

  useEffect(() => {
    if (!id) return;
    let live = true;
    studio
      .client(id)
      .then((r) => {
        if (!live) return;
        const d = normaliseDoc(r.doc);
        docRef.current = d;
        revRef.current = r.rev;
        loadFonts(d.brand);
        setDoc(d);
      })
      .catch((e: Error) => live && setLoadError(e.message));
    return () => {
      live = false;
    };
  }, [id]);

  const run = useCallback(async () => {
    while (docRef.current && saved.current !== version.current) {
      const sending = version.current;
      setSave("saving");
      try {
        const r = await studio.save(docRef.current.id, docRef.current, revRef.current);
        revRef.current = r.rev;
        saved.current = sending;
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) {
          const data = e.data as Conflict;
          setConflict({ doc: normaliseDoc(data.doc), rev: data.rev });
          setSave("conflict");
        } else {
          setSave("error");
          clearTimeout(timer.current);
          timer.current = setTimeout(() => flushRef.current(), 5000);
        }
        return;
      }
    }
    setSave("saved");
  }, []);

  const flushInner = useCallback((): Promise<void> => {
    clearTimeout(timer.current);
    if (!inflight.current) {
      inflight.current = run().finally(() => {
        inflight.current = null;
      });
    }
    return inflight.current;
  }, [run]);
  flushRef.current = flushInner;

  const update = useCallback(
    (mutate: (draft: ClientDoc) => void) => {
      if (!docRef.current) return;
      const next = structuredClone(docRef.current);
      mutate(next);
      docRef.current = next;
      version.current += 1;
      setDoc(next);
      setSave("unsaved");
      clearTimeout(timer.current);
      timer.current = setTimeout(flushInner, 700);
    },
    [flushInner],
  );

  const resolve = useCallback(
    (choice: "theirs" | "mine") => {
      if (!conflict) return;
      revRef.current = conflict.rev;
      if (choice === "theirs") {
        docRef.current = conflict.doc;
        saved.current = version.current;
        loadFonts(conflict.doc.brand);
        setDoc(conflict.doc);
        setSave("saved");
        setConflict(null);
      } else {
        setConflict(null);
        flushInner();
      }
    },
    [conflict, flushInner],
  );

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (saved.current !== version.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  return { doc, loadError, save, conflict, update, flush: flushInner, resolve, setDocFromServer: (d: ClientDoc, rev: number) => {
    const n = normaliseDoc(d);
    docRef.current = n;
    revRef.current = rev;
    loadFonts(n.brand);
    setDoc(n);
  } };
}
