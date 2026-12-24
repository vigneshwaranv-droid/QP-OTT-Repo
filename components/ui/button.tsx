import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium outline-none transition-[background-color,border-color,color,transform,opacity] duration-150 ease-qp focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-fg text-canvas hover:bg-white",
        secondary: "border border-line-strong bg-s3 text-fg hover:bg-s4",
        ghost: "text-fg-2 hover:bg-white/[0.06] hover:text-fg",
        outline: "border border-line-strong text-fg hover:bg-white/[0.06]",
        danger: "border border-danger/40 text-danger hover:bg-danger/10",
      },
      size: {
        sm: "h-8 rounded-ctl px-3 text-[13px]",
        md: "h-9 rounded-ctl px-4 text-sm",
        lg: "h-11 rounded-ctl px-5 text-sm",
        xl: "h-12 px-7 text-[15px]",
        icon: "size-9 rounded-ctl",
      },
      shape: {
        default: "",
        pill: "!rounded-full",
      },
    },
    defaultVariants: { variant: "secondary", size: "md", shape: "default" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, shape, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...(asChild ? {} : { type: props.type ?? "button" })}
      {...props}
    />
  );
}

export { buttonVariants };
