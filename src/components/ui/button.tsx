import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-button transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-sy-accent text-sy-accent-ink hover:bg-sy-accent-hover hover:text-sy-accent-hover-ink",
        destructive: "bg-sy-danger text-sy-paper hover:bg-sy-danger/90",
        outline: "border border-sy-control-line bg-sy-paper hover:bg-sy-wash",
        secondary: "bg-sy-surface text-sy-ink hover:bg-sy-wash",
        ghost: "hover:bg-sy-wash hover:text-sy-ink",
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
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
