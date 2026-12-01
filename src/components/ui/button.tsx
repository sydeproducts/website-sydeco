import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-button transition-colors motion-reduce:transition-none active:opacity-90 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "sy-btn-wipe bg-sy-accent text-sy-accent-ink [--btn-hover-bg:var(--color-sy-accent-hover)] hover:text-sy-accent-hover-ink focus-visible:text-sy-accent-hover-ink",
        destructive:
          "sy-btn-wipe bg-sy-danger text-sy-paper [--btn-hover-bg:#8F1B12]",
        outline:
          "sy-btn-wipe border border-sy-control-line bg-sy-paper text-sy-ink [--btn-hover-bg:var(--color-sy-wash)]",
        secondary:
          "sy-btn-wipe bg-sy-surface text-sy-ink [--btn-hover-bg:var(--color-sy-wash)]",
        ghost:
          "sy-btn-wipe [--btn-hover-bg:var(--color-sy-wash)] hover:text-sy-ink",
        link: "text-sy-ink underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-3 gap-1.5",
        default: "h-11 px-6 py-3",
        lg: "h-11 px-8",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
