"use client";

import { useState } from "react";

import {
  ConsoleWindow,
  type ConsoleRowData,
  type ConsoleVerdict,
} from "@/components/ledger/console-window";
import { EventCard } from "@/components/ledger/event-card";

const stageArt = {
  backgroundImage: [
    "repeating-linear-gradient(to bottom, transparent 0 23px, rgba(194,219,221,.55) 23px 24px)",
    "radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,.85), rgba(255,255,255,0) 65%)",
    "linear-gradient(135deg, #EDF4F5, #D2E7E9)",
  ].join(", "),
};

export function HeroStage({
  stageTag,
  inspectHint,
  consoleTitle,
  sampleChip,
  flowsLabel,
  dpiLabel,
  colHeads,
  verdictLabels,
  rows,
  summary,
  defaultEventTitle,
  defaultEventMeta,
  defaultEventBody,
}: {
  stageTag: string;
  inspectHint: string;
  consoleTitle: string;
  sampleChip: string;
  flowsLabel: string;
  dpiLabel: string;
  colHeads: readonly [string, string];
  verdictLabels: Partial<Record<ConsoleVerdict, string>>;
  rows: readonly ConsoleRowData[];
  summary: string;
  defaultEventTitle: string;
  defaultEventMeta: string;
  defaultEventBody: string;
}) {
  const defaultIndex = Math.max(
    0,
    rows.findIndex((r) => r.flagged)
  );
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const inspectedIndex = hoverIndex ?? pinnedIndex;
  const activeIndex = inspectedIndex ?? defaultIndex;
  const activeRow = rows[activeIndex] ?? rows[0];
  const isInteractive = inspectedIndex !== null;

  return (
    <div
      className="relative overflow-hidden rounded-stage p-4 sm:p-6 lg:-mr-10 lg:p-9"
      style={stageArt}
      data-stage
      data-stage-paused={isInteractive ? "true" : undefined}
      data-enter="7"
      onPointerLeave={() => setHoverIndex(null)}
    >
      <div className="sy-spotlight" aria-hidden />

      <div className="relative mb-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-mono-chip uppercase text-sy-accent-text">
        <span>{stageTag}</span>
        <span className="text-sy-muted">
          {isInteractive ? activeRow?.flow : inspectHint}
        </span>
      </div>

      <ConsoleWindow
        className="relative"
        title={consoleTitle}
        chip={sampleChip}
        flowsLabel={flowsLabel}
        dpiLabel={dpiLabel}
        colHeads={colHeads}
        verdictLabels={verdictLabels}
        rows={rows}
        summary={summary}
        activeIndex={inspectedIndex ?? undefined}
        onSelectRow={(index) =>
          setPinnedIndex((prev) => (prev === index ? null : index))
        }
        onHoverRow={(index) => setHoverIndex(index)}
      />

      <div
        className="relative mt-4 sm:w-[348px] lg:-mt-4 lg:ml-6"
        data-enter="8"
      >
        <EventCard
          title={activeRow?.eventTitle ?? defaultEventTitle}
          meta={activeRow?.eventMeta ?? defaultEventMeta}
          body={activeRow?.eventBody ?? defaultEventBody}
          flow={isInteractive ? activeRow?.flow : undefined}
          pinned={isInteractive}
        />
      </div>
    </div>
  );
}
