"use client";

import { useEffect } from "react";

// Same mechanism as .impeccable/motion/specimen.html: an observer adds
// .is-visible and CSS does the rest. Hooks feed the two moments CSS cannot.
export function Motion() {
  useEffect(() => {
    // Without IntersectionObserver the .js gate would keep every reveal hidden forever;
    // dropping the gate restores the no-script fallback exactly.
    if (typeof IntersectionObserver === "undefined") {
      document.documentElement.classList.remove("js");
      return;
    }

    // Reveals run whatever the motion preference: CSS renders them open under reduce,
    // and if the preference flips back they must not stay hidden for lack of an observer.
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            reveal.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    document
      .querySelectorAll<HTMLElement>("[data-reveal],[data-rule]")
      .forEach((el) => reveal.observe(el));

    // Spotlight and odometer are decoration, so they only run without the preference.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Cursor spotlight: pointer → transform, no layout.
    const stage = reduce.matches
      ? null
      : document.querySelector<HTMLElement>("[data-stage]");
    const light = stage?.querySelector<HTMLElement>(".sy-spotlight");
    const onMove = (event: PointerEvent) => {
      if (!stage || !light) return;
      const rect = stage.getBoundingClientRect();
      light.style.transform = `translate3d(${event.clientX - rect.left - 210}px,${event.clientY - rect.top - 210}px,0)`;
    };
    stage?.addEventListener("pointermove", onMove, { passive: true });

    // Figures roll once like an odometer when the band enters.
    const rolls: IntersectionObserver[] = [];
    if (!reduce.matches) {
      document.querySelectorAll<HTMLElement>("[data-odometer]").forEach((el) => {
        const chars = Array.from(el.dataset.odometer ?? "");
        if (chars.length === 0) return;
        const roll = new IntersectionObserver(
          (entries, observer) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer.disconnect();
            // Rewrites React-owned children; assumes locale-invariant figures (99.9%, 24/7).
            el.textContent = "";
            chars.forEach((char, index) => {
              const span = document.createElement("span");
              const digit = /\d/.test(char) ? Number(char) : null;
              if (digit === null) {
                // punctuation, spaces and letters keep their natural width
                span.textContent = char;
                el.appendChild(span);
                return;
              }
              span.dataset.digit = "";
              span.setAttribute("aria-hidden", "true");
              const strip = document.createElement("i");
              strip.textContent = "0123456789".split("").join("\n");
              strip.style.whiteSpace = "pre";
              strip.style.setProperty("--d", String(digit));
              // Leftmost digit settles first, rightmost spins longest.
              strip.style.transitionDuration = `${400 + index * 150}ms`;
              span.appendChild(strip);
              el.appendChild(span);
            });
            // lay the strips out at 0, then let the class roll each one to its digit
            el.getBoundingClientRect();
            el.classList.add("sy-entered");
          },
          { threshold: 0.4 }
        );
        roll.observe(el);
        rolls.push(roll);
      });
    }

    return () => {
      reveal.disconnect();
      stage?.removeEventListener("pointermove", onMove);
      rolls.forEach((roll) => roll.disconnect());
    };
  }, []);

  return null;
}
