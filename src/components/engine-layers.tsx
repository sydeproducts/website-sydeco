/** Shared server-rendered persistent engine layers (#gl WebGL host and #curtain route sheet). */
export function EngineLayers() {
  return (
    <>
      <div id="gl" aria-hidden="true" />
      <div id="curtain" aria-hidden="true">
        <div className="curtain__panel">
          <div className="curtain__rule" />
          <span className="font-mono text-mono-caps uppercase text-sy-inv-muted">
            PT SYDECO · SOVEREIGN LEDGER
          </span>
          <span className="font-mono text-mono-caps uppercase text-sy-inv-accent">
            ON-PREM · AIR-GAPPED
          </span>
        </div>
      </div>
    </>
  );
}
