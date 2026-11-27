export function EventCard({
  title,
  meta,
  body,
}: {
  title: string;
  meta: string;
  body: string;
}) {
  return (
    <div className="bg-sy-paper p-5 text-sy-ink shadow-[0_8px_20px_rgba(18,23,26,0.14)] transition-transform hover:-translate-y-0.5">
      <p className="sy-loop sy-l1 text-title-s">{title}</p>
      <p className="sy-loop sy-l2 mt-1.5 font-mono text-mono-data uppercase text-sy-muted">
        {meta}
      </p>
      <p className="sy-loop sy-l3 mt-1 text-body-xs text-sy-muted">{body}</p>
    </div>
  );
}
