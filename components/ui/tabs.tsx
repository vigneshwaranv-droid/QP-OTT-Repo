"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { motion } from "motion/react";
import { cn } from "../../lib/utils";

/* shadcn Tabs with an animated active surface (the animate-ui pattern): the highlight is one
   shared element that glides between triggers instead of each trigger swapping its own background. */

const TabsCtx = React.createContext<{ value?: string; group: string }>({ group: "tabs" });

/** `group` names the highlight, so it can glide between two copies of the same tabs on different pages. */
type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & { group?: string };

export function Tabs({ className, value, defaultValue, onValueChange, group: groupName, ...props }: TabsProps) {
  const id = React.useId();
  const group = groupName ?? id;
  const [inner, setInner] = React.useState(defaultValue);
  const current = value ?? inner;
  return (
    <TabsCtx.Provider value={{ value: current, group }}>
      <TabsPrimitive.Root
        data-slot="tabs"
        value={current}
        onValueChange={(v) => {
          setInner(v);
          onValueChange?.(v);
        }}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      />
    </TabsCtx.Provider>
  );
}

export function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-card border border-line bg-s2 p-1",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  children,
  value,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { value: active, group } = React.useContext(TabsCtx);
  const isActive = active === value;
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-ctl px-3 text-[13px] font-medium text-fg-2 outline-none transition-colors duration-150 ease-qp hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent data-[state=active]:text-fg [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {isActive && (
        <motion.span
          layoutId={`${group}-active`}
          aria-hidden
          className="absolute inset-0 rounded-ctl border border-white/10 bg-s5"
          transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.8 }}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("outline-none", className)} {...props} />;
}
