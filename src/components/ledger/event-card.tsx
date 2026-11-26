import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

export function EventCard({
  title,
  meta,
  body,
  link,
  href,
  className,
}: {
  title: string;
  meta: string;
  body: string;
  link: string;
  href?: string;
  className?: string;
}) {
  // copy keeps the arrow glyph for byte-parity; the drawn arrow is the lucide icon
  const text = link.replace(/\s*→\s*$/, "");

  return (
    <div
      className={cn(
        "w-[300px] bg-sy-paper p-5 text-sy-ink shadow-[0_8px_20px_rgba(18,23,26,0.14)] transition-transform hover:-translate-y-0.5",
        className
      )}
    >
      <p className="sy-loop sy-l1 text-title-s">{title}</p>
      <p className="sy-loop sy-l2 mt-1.5 font-mono text-mono-data uppercase text-sy-muted">
        {meta}
      </p>
      <p className="sy-loop sy-l3 mt-1 text-body-xs text-sy-muted">{body}</p>
      {href ? (
        <a
          href={href}
          className="sy-loop sy-l4 group mt-3 inline-flex items-center gap-1 text-label text-sy-accent-text underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent"
        >
          {text}
          <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-0.5" />
        </a>
      ) : (
        /* depicted control on a product image: text, not a link to nowhere */
        <span className="sy-loop sy-l4 mt-3 inline-flex items-center gap-1 text-label text-sy-accent-text">
          {text}
          <ArrowRight className="size-[18px]" />
        </span>
      )}
    </div>
  );
}
