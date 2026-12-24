"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Image from "next/image";
import { LinearProgress } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import { studio } from "../../lib/studio-api";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type Session = { name: string; signOut: () => Promise<void> };
const SessionCtx = createContext<Session | null>(null);
export const useSession = () => {
  const s = useContext(SessionCtx);
  if (!s) throw new Error("useSession outside StudioGate");
  return s;
};

type Status = "loading" | "setup" | "out" | "in";

export function StudioGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [name, setName] = useState("");
  const [setupMsg, setSetupMsg] = useState("");

  useEffect(() => {
    let live = true;
    studio
      .me()
      .then((r) => {
        if (!live) return;
        if (!r.setup.database || !r.setup.password) {
          setSetupMsg(!r.setup.database ? "The Studio's database isn't connected yet." : "The team password isn't set up yet.");
          setStatus("setup");
        } else if (r.me) {
          setName(r.me.name);
          setStatus("in");
        } else setStatus("out");
      })
      .catch(() => live && setStatus("out"));
    return () => {
      live = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    await studio.logout().catch(() => {});
    setStatus("out");
  }, []);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "loading" && (
        <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="grid h-dvh place-items-center">
          <div className="flex w-40 flex-col items-center gap-5">
            <Image src="/logo.png" alt="" width={32} height={32} className="size-8 rounded-full opacity-90" priority />
            <LinearProgress sx={{ width: "100%" }} />
          </div>
        </motion.div>
      )}
      {status === "setup" && (
        <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid h-dvh place-items-center px-6 text-center">
          <div className="max-w-sm">
            <h1 className="text-xl font-medium">Studio isn&apos;t ready</h1>
            <p className="mt-2 text-fg-2">{setupMsg} Add the missing environment variables, then reload.</p>
          </div>
        </motion.div>
      )}
      {status === "out" && (
        <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <LoginScreen
            onDone={(n) => {
              setName(n);
              setStatus("in");
            }}
          />
        </motion.div>
      )}
      {status === "in" && (
        <motion.div
          key="app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <SessionCtx.Provider value={{ name, signOut }}>{children}</SessionCtx.Provider>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LoginScreen({ onDone }: { onDone: (name: string) => void }) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setName(localStorage.getItem("qp-studio-name") ?? "");
    } catch {
      /* private mode */
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const r = await studio.login(name, password);
      try {
        localStorage.setItem("qp-studio-name", r.name);
      } catch {
        /* private mode */
      }
      onDone(r.name);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8 sm:px-12">
      <div className="flex items-center gap-2.5">
        <Image src="/logo.png" alt="" width={28} height={28} className="size-7 rounded-full" />
        <span className="text-sm font-medium">QP OTT</span>
      </div>
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="m-auto flex w-full max-w-md flex-col gap-6 py-16"
      >
        <div>
          <h1 className="text-[40px] font-medium leading-[1.1] tracking-[-0.02em]">Sign in to Client Studio</h1>
          <p className="mt-3 text-base text-fg-2">
            For Quickplay managers, PMs and sales. Set up a client&apos;s brand, then show them their app.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="login-name">Your name</Label>
          <Input id="login-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={40} required placeholder="Vignesh" autoFocus={!name} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="login-pass">Team password</Label>
          <Input id="login-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
        <div aria-live="polite" className="min-h-5 text-[13px] text-danger">{error}</div>
        <div>
          <Button type="submit" variant="primary" size="xl" shape="pill" disabled={busy}>
            {busy ? "Signing in" : "Sign in"}
          </Button>
        </div>
      </motion.form>
    </main>
  );
}
