"use client";

import * as React from "react";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

/* One chip for the whole platform. `Chip` is a static tag; `ChipGroup` is a single-choice set
   whose selection ring glides from chip to chip. */

export function Chip({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="chip"
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full border border-line bg-s3 px-2.5 text-xs font-medium text-fg-2",
        className,
      )}
      {...props}
    />
  );
}

export type ChipOption<T extends string> = {
  value: T;
  label: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
};

type ChipGroupProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: ChipOption<T>[];
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function ChipGroup<T extends string>({
  value,
  onChange,
  options,
  label,
  size = "md",
  className,
}: ChipGroupProps<T>) {
  const group = React.useId();
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const move = (from: number, dir: 1 | -1) => {
    const n = options.length;
    for (let step = 1; step <= n; step++) {
      const i = (from + dir * step + n * 2) % n;
      if (!options[i].disabled) {
        onChange(options[i].value);
        refs.current[i]?.focus();
        return;
      }
    }
  };

  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                move(i, 1);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                move(i, -1);
              }
            }}
            className={cn(
              "relative inline-flex select-none items-center justify-center gap-2 rounded-full border border-line-strong text-fg-2 outline-none transition-colors duration-150 ease-qp hover:border-white/25 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40 [&_svg]:size-4",
              size === "sm" && "h-8 px-3 text-[13px]",
              size === "md" && "h-10 px-4 text-sm",
              size === "lg" && "min-h-14 flex-col gap-0.5 px-5 py-2 text-sm",
              on && "border-transparent text-fg",
            )}
          >
            {on && (
              <motion.span
                layoutId={`${group}-ring`}
                aria-hidden
                className="absolute inset-0 rounded-full border border-fg/90 bg-white/[0.07]"
                transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.8 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2 font-medium">
              {o.icon}
              {o.label}
            </span>
            {o.hint && <span className="relative z-10 text-xs font-normal text-fg-3">{o.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}
