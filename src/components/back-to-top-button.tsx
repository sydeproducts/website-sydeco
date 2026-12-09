"use client";

import { ArrowRight } from "lucide-react";

import { scrollToTarget } from "@/engine";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Scroll-to-top button for the footer colophon bar. */
export default function BackToTopButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(0)}
      className={cn(
        "group inline-flex min-h-11 cursor-pointer items-center justify-between gap-3 self-start border border-sy-control-line bg-sy-bg px-4 font-mono text-mono-label uppercase text-sy-ink transition-colors hover:border-sy-accent hover:bg-sy-wash sm:self-auto",
        linkFocus
      )}
    >
      <span>{label}</span>
      <ArrowRight
        aria-hidden
        className="size-[18px] -rotate-90 text-sy-accent transition-transform duration-150 motion-reduce:transition-none group-hover:-translate-y-0.5"
      />
    </button>
  );
}
