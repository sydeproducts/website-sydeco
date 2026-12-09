import { cn } from "@/lib/utils";

export function EventCard({
  title,
  meta,
  body,
  flow,
  pinned = false,
  className,
}: {
  title: string;
  meta: string;
  body: string;
  flow?: string;
  pinned?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-sy-hairline bg-sy-paper p-5 text-sy-ink shadow-[0_8px_20px_rgba(18,23,26,0.14)] transition-transform motion-reduce:transition-none hover:-translate-y-0.5",
        className
      )}
    >
      <div
        aria-hidden
        className={cn(
          "sy-event-rule absolute left-0 right-0 top-0 h-[2px] origin-left bg-sy-accent transition-transform duration-300 motion-reduce:transition-none",
          pinned && "scale-x-100!"
        )}
      />
      <p className="sy-l1 text-title-s">{title}</p>
      <p className="sy-l2 mt-1.5 font-mono text-mono-label uppercase text-sy-accent-text">
        {meta}
      </p>
      {flow && (
        <p className="mt-1 font-mono text-mono-data text-sy-ink/80">{flow}</p>
      )}
      <p className="sy-l3 mt-1.5 text-body-xs text-sy-muted">{body}</p>
    </div>
  );
}
