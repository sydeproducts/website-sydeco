import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The Sovereign Ledger's text-* tokens are not in tailwind-merge's default config,
// so it files them under text-color and drops type sizes next to a color. Teach it both groups.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        "text-display-close",
        "text-display",
        "text-figure",
        "text-h2",
        "text-h3",
        "text-title",
        "text-title-s",
        "text-lead",
        "text-lead-s",
        "text-body",
        "text-body-s",
        "text-body-xs",
        "text-nav",
        "text-button",
        "text-label",
        "text-mono-label",
        "text-mono-data",
        "text-mono-chip",
        "text-mono-caps",
      ],
      "text-color": [
        "text-sy-bg",
        "text-sy-paper",
        "text-sy-surface",
        "text-sy-wash",
        "text-sy-ink",
        "text-sy-muted",
        "text-sy-accent",
        "text-sy-accent-text",
        "text-sy-accent-ink",
        "text-sy-hairline",
        "text-sy-control-line",
        "text-sy-danger",
        "text-sy-accent-hover",
        "text-sy-accent-hover-ink",
        "text-sy-inv-bg",
        "text-sy-inv-surface",
        "text-sy-inv-ink",
        "text-sy-inv-muted",
        "text-sy-inv-accent",
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
