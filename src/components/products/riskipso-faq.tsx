"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export interface RiskipsoFaqItem {
  q: string;
  a: string;
}

/** Interactive FAQ accordion for the RISKIPSO product page. */
export function RiskipsoFaq({ items }: { items: RiskipsoFaqItem[] }) {
  const [openFaqs, setOpenFaqs] = useState<number[]>([0, 1, 2]);

  const toggleFaq = (index: number) => {
    setOpenFaqs((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <div className="mt-10 max-w-[840px] border-t border-sy-hairline">
      {items.map((faq, index) => {
        const isOpen = openFaqs.includes(index);
        const panelId = `riskipso-faq-panel-${index}`;
        return (
          <div key={faq.q} className="border-b border-sy-hairline">
            <button
              type="button"
              onClick={() => toggleFaq(index)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className={cn(
                "flex w-full items-start justify-between gap-6 py-5 text-left transition-colors hover:bg-sy-wash",
                linkFocus
              )}
            >
              <span className="flex items-baseline gap-4">
                <span className="font-mono text-mono-data text-sy-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-title text-sy-ink">{faq.q}</span>
              </span>
              <ChevronDown
                aria-hidden
                className={cn(
                  "mt-1 size-5 shrink-0 text-sy-accent transition-transform motion-reduce:transition-none",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            {isOpen && (
              <p
                id={panelId}
                className="max-w-[54ch] pb-6 pl-9 text-body text-sy-muted"
              >
                {faq.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
