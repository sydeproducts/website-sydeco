"use client";

import { useEffect, useRef, useState } from "react";
import { Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

const INTEGRITY_HASH =
  "sha256:8f2a9c41e0b3d712c9f4a182d3e07b6c4a91f20e8d5c3b1a7f90e2d4c8a1b5c3";
const AUDIT_HASH =
  "sha256:49c0e1b7a2f8d490c1e3b5a7f902d4c6e8a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4";

export function RiskipsoConsole({
  noticeTitle,
  noticeBody,
}: {
  noticeTitle: string;
  noticeBody: string;
}) {
  const [isFullySigned, setIsFullySigned] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    if (copyTimer.current) clearTimeout(copyTimer.current);
    setCopiedHash(true);
    copyTimer.current = setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsFullySigned((prev) => !prev)}
        >
          {isFullySigned ? "Reset to 1/2 Signed" : "Simulate 2/2 Sign-off"}
        </Button>
      </div>

      {/* Depicted product console on the RISKIPSO wash stage (DESIGN.md §Elevation) */}
      <div className="rounded-stage bg-sy-wash p-4 sm:p-6 lg:p-8">
        <div
          role="region"
          aria-label="RISKIPSO triage console demonstration"
          className="overflow-hidden rounded-window border border-sy-hairline bg-sy-paper shadow-[0_14px_32px_rgba(18,23,26,0.20)]"
        >
          {/* Console Titlebar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sy-hairline bg-sy-surface px-5 py-3">
            <div className="flex items-center gap-2 font-mono text-mono-label text-sy-muted">
              <span>riskipso</span>
              <span aria-hidden>/</span>
              <span>triage</span>
              <span aria-hidden>/</span>
              <span className="text-sy-ink">INC-2026-0428</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-chip bg-sy-wash px-2 py-1 font-mono text-mono-chip uppercase text-sy-accent-text">
                Demo · Synthetic Data
              </span>
              <span className="rounded-chip bg-sy-paper px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                Read-Only
              </span>
            </div>
          </div>

          {/* Metadata Strip */}
          <dl className="grid grid-cols-2 border-b border-sy-hairline bg-sy-bg lg:grid-cols-4">
            <div className="border-b border-r border-sy-hairline px-5 py-3.5 lg:border-b-0">
              <dt className="font-mono text-mono-caps uppercase text-sy-muted">
                Target Host
              </dt>
              <dd className="mt-1 font-mono text-mono-data text-sy-ink">
                lab-host-01
              </dd>
            </div>
            <div className="border-b border-sy-hairline px-5 py-3.5 lg:border-b-0 lg:border-r">
              <dt className="font-mono text-mono-caps uppercase text-sy-muted">
                Source EDR
              </dt>
              <dd className="mt-1 font-mono text-mono-data text-sy-ink">
                Wazuh-Agent #01
              </dd>
            </div>
            <div className="border-r border-sy-hairline px-5 py-3.5">
              <dt className="font-mono text-mono-caps uppercase text-sy-muted">
                Workflow State
              </dt>
              <dd className="mt-1">
                <span
                  className={cn(
                    "inline-block rounded-chip px-2 py-0.5 font-mono text-mono-chip uppercase",
                    isFullySigned
                      ? "bg-sy-wash text-sy-accent-text"
                      : "bg-sy-ink text-sy-paper"
                  )}
                >
                  {isFullySigned ? "APPROVED (Lease Armed)" : "PENDING_APPROVAL"}
                </span>
              </dd>
            </div>
            <div className="px-5 py-3.5">
              <dt className="font-mono text-mono-caps uppercase text-sy-muted">
                Integrity Seal
              </dt>
              <dd className="mt-1">
                <button
                  type="button"
                  onClick={() => handleCopy(INTEGRITY_HASH)}
                  className={cn(
                    "-mx-2 -my-2.5 inline-flex min-h-11 items-center gap-1.5 px-2 py-2.5 font-mono text-mono-data text-sy-accent-text hover:underline",
                    linkFocus
                  )}
                >
                  <span>sha256:8f2a...b5c3</span>
                  <Copy aria-hidden className="size-3.5" />
                </button>
              </dd>
            </div>
          </dl>

          {/* Two-Column Console Interior */}
          <div className="grid grid-cols-1 divide-y divide-sy-hairline md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Left: LightML Advisory Context */}
            <div className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-sy-hairline pb-3">
                  <h3 className="text-title-s text-sy-ink">LightML Advisory Context</h3>
                  <span className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                    Advisory Only
                  </span>
                </div>

                <div className="mt-4 border border-sy-hairline bg-sy-bg p-3.5">
                  <p className="font-mono text-mono-caps uppercase text-sy-muted">
                    Observed Telemetry · LightML V2
                  </p>
                  <dl className="mt-2.5 space-y-2 font-mono text-mono-data">
                    <div className="grid grid-cols-[88px_1fr] gap-2">
                      <dt className="text-sy-muted">Process</dt>
                      <dd className="break-all text-sy-ink">
                        /usr/bin/python3 <span className="text-sy-muted">(PID 4182)</span>
                      </dd>
                    </div>
                    <div className="grid grid-cols-[88px_1fr] gap-2">
                      <dt className="text-sy-muted">Kernel Feat</dt>
                      <dd className="text-sy-ink">
                        12 /proc metrics · anomaly_score: 0.912
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4">
                  <p className="font-mono text-mono-caps uppercase text-sy-muted">
                    Deterministic Policy Directive (POL-V1.4)
                  </p>
                  <p className="mt-1.5 text-body-xs text-sy-muted">
                    Reversible process pause via{" "}
                    <code className="bg-sy-surface px-1.5 py-0.5 font-mono text-mono-data text-sy-ink">
                      pidfd_send_signal(SIGSTOP)
                    </code>{" "}
                    on PID 4182.
                  </p>
                  <p className="mt-2.5 w-fit rounded-chip bg-sy-wash px-2 py-1 font-mono text-mono-chip uppercase text-sy-accent-text">
                    Restorative Guard: Mandatory Max 30s Lease Armed
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sy-hairline pt-3 font-mono text-mono-data">
                <span className="text-sy-muted">
                  Anomaly Score <strong className="font-mono tabular-nums text-sy-ink">0.912</strong>
                </span>
                <span className="rounded-chip bg-sy-ink px-2 py-0.5 font-mono text-mono-chip uppercase text-sy-paper">
                  Auto-Exec: Disabled
                </span>
              </div>
            </div>

            {/* Right: Two-Person Authorization */}
            <div className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-sy-hairline pb-3">
                  <h3 className="text-title-s text-sy-ink">Two-Person Authorization</h3>
                  <span
                    className={cn(
                      "rounded-chip px-2 py-1 font-mono text-mono-chip uppercase",
                      isFullySigned
                        ? "bg-sy-wash text-sy-accent-text"
                        : "bg-sy-ink text-sy-paper"
                    )}
                  >
                    {isFullySigned ? "2 / 2 Signed" : "1 / 2 Signed"}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-3 border border-sy-hairline bg-sy-bg px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="font-mono text-mono-caps uppercase text-sy-muted">
                        1. Proposal Submitted
                      </p>
                      <p className="mt-0.5 truncate font-mono text-mono-data text-sy-ink">
                        secops-analyst-04 <span className="text-sy-muted">(UID 1000)</span>
                      </p>
                    </div>
                    <span className="rounded-chip bg-sy-wash px-2 py-1 font-mono text-mono-chip uppercase text-sy-accent-text">
                      Signed
                    </span>
                  </div>

                  <div
                    className={cn(
                      "flex items-center justify-between gap-3 border px-3.5 py-3 transition-colors",
                      isFullySigned
                        ? "border-sy-hairline bg-sy-bg"
                        : "border-sy-control-line bg-sy-wash"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-mono-caps uppercase text-sy-muted">
                        {isFullySigned
                          ? "2. Secondary Review Approved"
                          : "2. Awaiting Secondary Review"}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-mono-data text-sy-ink">
                        SecOps Duty Lead <span className="text-sy-muted">(UID 1001)</span>
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-chip px-2 py-1 font-mono text-mono-chip uppercase",
                        isFullySigned
                          ? "bg-sy-wash text-sy-accent-text"
                          : "bg-sy-ink text-sy-paper"
                      )}
                    >
                      {isFullySigned ? "Signed" : "Pending"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-sy-hairline pt-3">
                <p className="text-body-xs text-sy-muted">
                  <strong className="font-medium text-sy-ink">Policy Enforced: </strong>
                  {isFullySigned
                    ? "Dual-authorization satisfied. SIGSTOP pause executed under 30s restoration guard lease."
                    : "Kernel UID separation required (UID 1000 ≠ UID 1001 via SO_PEERCRED). Action blocked until secondary approval."}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Audit Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sy-hairline bg-sy-surface px-5 py-3 font-mono text-mono-data text-sy-muted">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sy-ink">Audit Record</span>
              <span aria-hidden>·</span>
              <button
                type="button"
                onClick={() => handleCopy(AUDIT_HASH)}
                className={cn(
                  "-mx-2 -my-2.5 inline-flex min-h-11 items-center gap-1.5 px-2 py-2.5 text-sy-accent-text hover:underline",
                  linkFocus
                )}
              >
                <span>sha256:49c0...b3c4</span>
                <Copy aria-hidden className="size-3.5" />
              </button>
            </div>
            <span>Local Sovereign Host · Zero External Transmission</span>
          </div>
        </div>
      </div>

      {/* Read-Only Notice */}
      <div className="mt-6 border-t border-sy-hairline pt-4">
        <p className="font-mono text-mono-caps uppercase text-sy-accent-text">
          {noticeTitle}
        </p>
        <p className="mt-2 max-w-[54ch] text-body-s text-sy-muted">{noticeBody}</p>
      </div>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed right-5 bottom-5 z-50 bg-sy-ink px-4 py-2.5 font-mono text-mono-data text-sy-paper transition-opacity",
          copiedHash ? "opacity-100" : "opacity-0"
        )}
      >
        SHA-256 hash copied to clipboard
      </div>
    </div>
  );
}
