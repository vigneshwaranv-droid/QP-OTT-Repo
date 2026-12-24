import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const inputVariants = cva(
  "w-full min-w-0 border border-line-strong bg-s2 text-fg outline-none transition-[border-color,background-color,box-shadow] duration-150 ease-qp placeholder:text-fg-3 hover:border-white/25 focus-visible:border-accent focus-visible:bg-s1 focus-visible:ring-4 focus-visible:ring-accent/15 disabled:opacity-40 aria-invalid:border-danger",
  {
    variants: {
      size: {
        md: "h-10 rounded-ctl px-3 text-sm",
        lg: "h-14 rounded-card px-4 text-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants>;

export function Input({ className, size, type = "text", ...props }: InputProps) {
  return <input data-slot="input" type={type} className={cn(inputVariants({ size }), className)} {...props} />;
}
