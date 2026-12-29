"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

/* shadcn Popover. `PopoverPanel` adds the header (title, close) the property panels share. */

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;

export function PopoverContent({ className, align = "start", sideOffset = 10, collisionPadding = 16, ...props }: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-50 w-[320px] origin-[var(--radix-popover-content-transform-origin)] rounded-[20px] border border-line-strong bg-s3 text-fg shadow-[0_24px_64px_rgb(0_0_0/0.65)] outline-none",
          "data-[state=open]:animate-[pop-in_200ms_var(--ease-soft)] data-[state=closed]:animate-[pop-out_120ms_var(--ease-qp)_forwards]",
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

export function PopoverPanel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <>
      <div className="flex h-12 items-center justify-between border-b border-line pl-4 pr-2">
        <span className="text-sm font-medium">{title}</span>
        <PopoverPrimitive.Close
          aria-label="Close"
          className="grid size-8 place-items-center rounded-full text-fg-2 outline-none transition-colors duration-150 hover:bg-white/[0.06] hover:text-fg focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X className="size-4" />
        </PopoverPrimitive.Close>
      </div>
      <div className={cn("flex flex-col gap-5 p-4", className)}>{children}</div>
    </>
  );
}
