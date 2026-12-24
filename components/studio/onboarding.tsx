"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Dialog, DialogActions, DialogContent, DialogTitle, Snackbar } from "@mui/material";
import { ArrowLeft, X } from "lucide-react";
import { Stepper } from "../ui/stepper";
import { Button } from "../ui/button";
import { BrandSkeleton } from "./brand-skeleton";
import { BuildingScreen } from "./building-screen";
import { ColourStep, LogoStep, NameStep, ShapeStep, TypeStep } from "./onboarding-steps";
import { DEFAULT_BRAND } from "../../lib/brand";
import { studio } from "../../lib/studio-api";
import { useClientDoc, type SaveState } from "../../lib/use-client-doc";

const STEPS = ["Client", "Logo", "Colours", "Typography", "Shape"] as const;
const EASE = [0.25, 0.46, 0.45, 0.94] as const;

const SAVE_TEXT: Record<SaveState, string> = {
  saved: "Saved",
  saving: "Saving",
  unsaved: "Saving",
  error: "Not saved, retrying",
  conflict: "Not saved",
};

export function Onboarding({ clientId, initialStep = 0 }: { clientId?: string; initialStep?: number }) {
  const router = useRouter();
  const { doc, loadError, save, conflict, update, flush, resolve } = useClientDoc(clientId);

  const [step, setStep] = useState(clientId ? Math.min(Math.max(initialStep, 0), STEPS.length - 1) : 0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [draftName, setDraftName] = useState("");
  const [nameError, setNameError] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [building, setBuilding] = useState(false);

  const go = useCallback((n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.history.replaceState(null, "", n ? `?step=${n}` : window.location.pathname);
  }, [step]);

  // the existing name seeds the field once the client has loaded
  useEffect(() => {
    if (doc && !draftName) setDraftName(doc.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc?.id]);

  const last = step === STEPS.length - 1;
  const hasPages = (doc?.pages.length ?? 0) > 0;

  async function next() {
    if (step === 0) {
      const name = draftName.trim();
      if (!name) return setNameError("Add a name to continue");
      setNameError("");
      if (!clientId) {
        setBusy(true);
        try {
          const r = await studio.create({ name, brand: DEFAULT_BRAND(), pages: [], images: {}, library: [], nav: { styles: {} } });
          router.replace(`/studio/c/${r.doc.id}/brand?step=1`);
        } catch (e) {
          setNameError((e as Error).message);
          setBusy(false);
        }
        return;
      }
      update((d) => void (d.name = name));
      return go(1);
    }
    if (last) {
      setBusy(true);
      await flush();
      router.prefetch(`/studio/c/${clientId}`);
      setBuilding(true);
      return;
    }
    go(step + 1);
  }

  const brand = doc?.brand ?? DEFAULT_BRAND();
  const shownName = (clientId ? doc?.name : draftName) || draftName;
  const ready = !clientId || !!doc;

  if (loadError) {
    return (
      <div className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <h1 className="text-xl font-medium">Couldn&apos;t open this client</h1>
          <p className="mt-2 text-fg-2">{loadError}</p>
          <Button className="mt-6" variant="secondary" asChild><Link href="/studio">Back to clients</Link></Button>
        </div>
      </div>
    );
  }

  // the screen only appears on the last step, once there is something to show
  const showScreen = last && !!doc;
  // left aligned: the content starts under the title text in the header
  const col = "w-full max-w-[46rem] pl-5 pr-6 sm:pl-24";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="flex h-dvh overflow-hidden bg-canvas"
    >
      <div className="flex h-dvh min-w-0 flex-1 flex-col">
        {/* top: close, name, save state */}
        <header className="flex h-20 shrink-0 items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Button variant="ghost" size="icon" asChild aria-label="Close and go to clients" className="size-12 rounded-full [&_svg]:size-6">
              <Link href="/studio"><X strokeWidth={1.5} /></Link>
            </Button>
            <span className="truncate text-base text-fg-2">{clientId ? "Brand setup" : "New client"}{shownName && clientId ? ` · ${shownName}` : ""}</span>
          </div>
          {clientId && (
            <span aria-live="polite" className={`text-[13px] ${save === "error" || save === "conflict" ? "text-danger" : "text-fg-3"}`}>{SAVE_TEXT[save]}</span>
          )}
        </header>

        {/* progress */}
        <nav aria-label="Setup progress" className={`${col} shrink-0 pb-2 pt-1`}>
          <Stepper steps={STEPS} current={step} onSelect={go} isDisabled={(i) => !clientId && i > 0} />
        </nav>

        {/* the question */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={`${col} ${last ? "pt-6" : "pt-10"} pb-6`}>
          {ready ? (
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={step}
                custom={dir}
                initial={{ opacity: 0, x: dir * 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -28 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                {step === 0 && <NameStep value={draftName} onChange={setDraftName} onSubmit={next} error={nameError} />}
                {step === 1 && doc && <LogoStep doc={doc} update={update} toast={setToast} />}
                {step === 2 && doc && <ColourStep doc={doc} update={update} toast={setToast} />}
                {step === 3 && doc && <TypeStep doc={doc} update={update} toast={setToast} />}
                {step === 4 && doc && <ShapeStep doc={doc} update={update} toast={setToast} />}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="h-64" />
          )}

          </div>
        </div>

        {/* actions stay put, so the page itself never scrolls */}
        <footer className="shrink-0 border-t border-line">
          <div className={`${col} flex items-center justify-between gap-4 py-4`}>
            {step > 0 ? (
              <Button variant="ghost" size="lg" onClick={() => go(step - 1)} disabled={busy}><ArrowLeft /> Previous</Button>
            ) : (
              <span />
            )}
            <Button variant="primary" size="xl" shape="pill" onClick={next} disabled={busy || !ready}>
              {busy ? (last ? "Opening builder" : "Creating") : last ? (hasPages ? "Back to building" : "Start building") : "Continue"}
            </Button>
          </div>
        </footer>
      </div>

      {/* the screen: only on the last step, only the screen itself */}
      <motion.aside
        aria-hidden={!showScreen}
        initial={false}
        animate={{ width: showScreen ? "44%" : 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="hidden shrink-0 overflow-hidden lg:block"
      >
        <div className="grid h-dvh w-[44vw] place-items-center">
          <motion.div
            initial={false}
            animate={{ opacity: showScreen ? 1 : 0, y: showScreen ? 0 : 16 }}
            transition={{ duration: 0.4, ease: EASE, delay: showScreen ? 0.2 : 0 }}
          >
            <BrandSkeleton brand={brand} />
          </motion.div>
        </div>
      </motion.aside>

      <AnimatePresence>
        {building && doc && <BuildingScreen key="building" name={doc.name} brand={doc.brand} onDone={() => router.push(`/studio/c/${clientId}`)} />}
      </AnimatePresence>

      <Dialog open={!!conflict} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 500 }}>Someone else changed this client</DialogTitle>
        <DialogContent>
          <p className="text-fg-2">
            {conflict?.doc.updatedBy || "A teammate"} saved changes while you were editing. Load their version, or keep yours and replace theirs.
          </p>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1, gap: 1 }}>
          <Button variant="ghost" onClick={() => resolve("theirs")}>Load their version</Button>
          <Button variant="primary" onClick={() => resolve("mine")}>Keep mine</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={!!toast} autoHideDuration={2600} onClose={() => setToast("")} message={toast} anchorOrigin={{ vertical: "bottom", horizontal: "center" }} />
    </motion.div>
  );
}
