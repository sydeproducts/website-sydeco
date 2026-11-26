export function StatFigure({
  figure,
  caption,
  source,
}: {
  figure: string;
  caption: string;
  source: string;
}) {
  return (
    <div className="grid content-start max-lg:border-t max-lg:pt-6 max-lg:first:border-t-0 lg:border-r lg:border-sy-inv-surface lg:pr-8 lg:last:border-r-0">
      <p
        className="text-figure text-sy-inv-accent"
        role="img"
        aria-label={figure}
        data-odometer={figure}
      >
        {figure}
      </p>
      <p className="mt-5 font-mono text-mono-label uppercase text-sy-inv-ink">
        {caption}
      </p>
      <p className="mt-1.5 font-mono text-mono-caps uppercase text-sy-inv-muted">
        {source}
      </p>
    </div>
  );
}
