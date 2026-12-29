"use client";

import * as React from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { cn } from "../../lib/utils";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

export function DropdownMenuContent({
  className,
  sideOffset = 8,
  align = "end",
  ...props
}: React.ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          "z-50 min-w-48 origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-card border border-line-strong bg-s2 p-1 text-sm text-fg shadow-[0_16px_40px_rgb(0_0_0/0.6)]",
          "data-[state=open]:animate-menu-in data-[state=closed]:animate-menu-out",
          className,
        )}
        {...props}
      />
    </Menu.Portal>
  );
}

export function DropdownMenuItem({
  className,
  tone,
  ...props
}: React.ComponentProps<typeof Menu.Item> & { tone?: "danger" }) {
  return (
    <Menu.Item
      className={cn(
        "flex h-9 cursor-default select-none items-center gap-2 rounded-ctl px-3 text-sm text-fg-2 outline-none transition-colors duration-100 data-[highlighted]:bg-white/[0.07] data-[highlighted]:text-fg [&_svg]:size-4",
        tone === "danger" && "text-danger data-[highlighted]:bg-danger/10 data-[highlighted]:text-danger",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof Menu.Separator>) {
  return <Menu.Separator className={cn("my-1 h-px bg-line", className)} {...props} />;
}
