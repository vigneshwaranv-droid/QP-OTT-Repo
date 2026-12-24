"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

/* A horizontal stepper: numbered dots joined by one line that fills as you move forward.
   Dots sit in a fixed row, so the connectors always meet them edge to edge. */

type StepperProps = {
  steps: readonly string[];
  current: number;
  onSelect?: (index: number) => void;
  isDisabled?: (index: number) => boolean;
  className?: string;
};

export function Stepper({ steps, current, onSelect, isDisabled, className }: StepperProps) {
  return (
    <ol aria-label="Setup steps" className={cn("flex w-full items-center", className)}>
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        const disabled = isDisabled?.(i) ?? false;
        return (
          <React.Fragment key={label}>
            <li className="shrink-0">
              <button
                type="button"
                disabled={disabled}
                aria-current={active ? "step" : undefined}
                onClick={() => onSelect?.(i)}
                className="group flex items-center gap-2.5 rounded-full py-1 pr-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default"
              >
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full border text-xs font-medium tabular-nums transition-colors duration-200 ease-qp",
                    active && "border-fg bg-fg text-canvas",
                    done && "border-fg/70 text-fg group-hover:bg-white/[0.08]",
                    !active && !done && "border-line-strong text-fg-3",
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={2.5} /> : i + 1}
                </span>
                <span className={cn("hidden text-[13px] font-medium transition-colors duration-200 ease-qp md:block", active ? "text-fg" : done ? "text-fg-2" : "text-fg-3")}>{label}</span>
              </button>
            </li>
            {i < steps.length - 1 && (
              <li aria-hidden className="relative mx-1 h-px min-w-4 flex-1 bg-line-strong">
                <motion.span
                  className="absolute inset-y-0 left-0 w-full origin-left bg-fg"
                  initial={false}
                  animate={{ scaleX: i < current ? 1 : 0 }}
                  transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                />
              </li>
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
}
