"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "../../../lib/utils";
import { useWorkspace } from "./store";

/** An icon from the app renderer (the same set the client's screens use). */
export function RIcon({ name, className }: { name: string; className?: string }) {
  const { R } = useWorkspace();
  return <span aria-hidden className={cn("inline-grid size-4 shrink-0 place-items-center [&_svg]:size-full [&_svg]:fill-none [&_svg]:stroke-current [&_svg]:[stroke-width:1.75]", className)} dangerouslySetInnerHTML={{ __html: R.icon(name) }} />;
}

/** The highlight behind the active option of a segmented control. It glides between options that share an `id`. */
export function ActivePill({ id }: { id: string }) {
  return <motion.span layoutId={id} aria-hidden className="absolute inset-0 rounded-[6px] bg-s5" transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.8 }} />;
}

export function Seg<T extends string | number | boolean>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const pill = React.useId();
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex h-8 shrink-0 rounded-ctl border border-line bg-s1 p-0.5", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative min-w-[64px] flex-1 rounded-[6px] px-2.5 text-[13px] transition-colors duration-150 ease-qp outline-none focus-visible:outline-2 focus-visible:outline-accent",
              on ? "font-medium text-fg" : "text-fg-2 hover:text-fg",
            )}
          >
            {on && <ActivePill id={pill} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-150 ease-qp outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        checked ? "bg-fg" : "bg-s5",
      )}
    >
      <span className={cn("absolute top-0.5 size-4 rounded-full transition-transform duration-150 ease-qp", checked ? "left-0.5 translate-x-4 bg-canvas" : "left-0.5 bg-fg-2")} />
    </button>
  );
}

export function FieldLabel({ children, htmlFor, hint }: { children: React.ReactNode; htmlFor?: string; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] text-fg-2" title={hint}>
      {children}
    </label>
  );
}

export function Row({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-3">
      <span className="min-w-0 text-[13px] text-fg-2" title={hint}>
        {label}
      </span>
      {children}
    </div>
  );
}

export const inputCls =
  "h-9 w-full rounded-ctl border border-line bg-s1 px-3 text-[13px] text-fg placeholder:text-fg-3 outline-none transition-colors duration-150 ease-qp hover:border-line-strong focus:border-fg-3";
export const selectCls =
  "h-8 w-full appearance-none rounded-ctl border border-line bg-s1 bg-[length:14px] bg-[right_10px_center] bg-no-repeat pl-3 pr-8 text-[13px] text-fg outline-none transition-colors hover:border-line-strong focus:border-fg-3 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23a3a6ab%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')]";

export function IconButton({ label, className, children, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-grid size-8 shrink-0 place-items-center rounded-ctl text-fg-2 outline-none transition-colors duration-150 ease-qp hover:bg-white/[0.06] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex h-8 items-center justify-between px-2">
      <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-fg-3">{children}</span>
      {action && <span className="flex items-center gap-0.5">{action}</span>}
    </div>
  );
}
