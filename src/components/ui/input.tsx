import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-sy-muted selection:bg-primary selection:text-primary-foreground border-sy-control-line flex h-11 w-full min-w-0 rounded-control border bg-sy-paper px-3 text-body text-sy-ink transition-[color,box-shadow,border-color] motion-reduce:transition-none outline-none hover:border-sy-ink/40 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-2 focus-visible:border-sy-accent",
        "aria-invalid:border-2 aria-invalid:border-sy-danger",
        className
      )}
      {...props}
    />
  )
}

export { Input }
