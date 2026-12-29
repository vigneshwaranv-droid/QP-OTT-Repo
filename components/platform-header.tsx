"use client";

import { startTransition, useOptimistic } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";

const destinations = [
  { href: "/", label: "Design system" },
  { href: "/studio", label: "Client Studio" },
];

function activeTab(pathname: string) {
  if (pathname.startsWith("/builder")) return "/builder";
  if (pathname.startsWith("/studio")) return "/studio";
  return "/";
}

export function PlatformHeader({ context, children }: { context?: string; children?: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // the highlight moves on click, while the next page is still loading
  const [current, setCurrent] = useOptimistic(activeTab(pathname));
  const go = (href: string) =>
    startTransition(() => {
      setCurrent(href);
      router.push(href);
    });

  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line bg-canvas px-4 sm:px-6">
      <Link
        href="/"
        className="flex shrink-0 items-center gap-2.5 rounded-ctl outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <Image src="/logo.png" alt="" width={28} height={28} className="size-7 rounded-full" priority />
        <span className="hidden text-sm font-medium sm:inline">QP OTT</span>
      </Link>

      <Tabs group="platform-nav" value={current} onValueChange={go} className="min-w-0">
        <TabsList aria-label="Main navigation">
          {destinations.map((d) => (
            <TabsTrigger key={d.href} value={d.href} onMouseEnter={() => router.prefetch(d.href)}>
              {d.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex shrink-0 items-center gap-3">
        {children}
        {context && <span className="hidden text-[13px] text-fg-3 lg:inline">{context}</span>}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="md" className="group hidden md:inline-flex">
              Quick links
              <ChevronDown className="transition-transform duration-150 group-data-[state=open]:rotate-180" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {destinations.map((d) => (
              <DropdownMenuItem key={d.href} onSelect={() => go(d.href)}>
                {d.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
