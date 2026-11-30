// Global motion setup: runs once on the client before the first page initializes.
import { gsap } from "gsap";
import { ease, setBackground, setTransition } from "@/engine";
import { startLedgerDriver } from "./ledger-driver";
import { ledgerBgFragment } from "./ledger-bg-shader";

export function setupMotion() {
  // Sovereign Ledger sheet transition: charcoal sheet with a 2px teal leading rule.
  setTransition({
    leave: (curtain) => {
      const panel = curtain.querySelector(".curtain__panel");
      const rule = curtain.querySelector(".curtain__rule");
      return gsap
        .timeline()
        .set(curtain, { autoAlpha: 1 })
        .set(rule, { scaleX: 0 })
        .fromTo(
          panel,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.42, ease: ease.inOut }
        )
        .to(rule, { scaleX: 1, duration: 0.25, ease: ease.out }, "-=0.18");
    },
    enter: (curtain) => {
      const panel = curtain.querySelector(".curtain__panel");
      return gsap
        .timeline()
        .to(panel, { yPercent: -100, duration: 0.52, ease: ease.inOut })
        .set(curtain, { autoAlpha: 0 });
    },
  });

  setBackground(ledgerBgFragment);
  startLedgerDriver();
}
