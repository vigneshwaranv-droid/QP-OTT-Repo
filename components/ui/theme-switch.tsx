"use client";

import { Moon, Sun } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

/** Dark / light as one icon switch. The thumb glides between the moon and the sun. */
export function ThemeSwitch({
  value,
  onChange,
  label = "Appearance",
  className,
}: {
  value: "dark" | "light";
  onChange: (v: "dark" | "light") => void;
  label?: string;
  className?: string;
}) {
  const light = value === "light";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label={`${label}: ${light ? "light" : "dark"}`}
      onClick={() => onChange(light ? "dark" : "light")}
      className={cn(
        "relative inline-flex h-10 w-[76px] shrink-0 items-center rounded-full border border-line-strong bg-s2 p-1 outline-none transition-colors duration-150 ease-qp hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        className,
      )}
    >
      <motion.span
        aria-hidden
        className="absolute left-1 top-1 size-8 rounded-full bg-fg"
        animate={{ x: light ? 36 : 0 }}
        transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.8 }}
      />
      <span className={cn("relative z-10 grid size-8 place-items-center transition-colors duration-150", light ? "text-fg-3" : "text-canvas")}>
        <Moon className="size-4" strokeWidth={1.75} />
      </span>
      <span className={cn("relative z-10 ml-1 grid size-8 place-items-center transition-colors duration-150", light ? "text-canvas" : "text-fg-3")}>
        <Sun className="size-4" strokeWidth={1.75} />
      </span>
    </button>
  );
}
