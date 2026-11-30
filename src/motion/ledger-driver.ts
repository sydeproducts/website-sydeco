// One driver module for the Sovereign Ledger:
//   - Header scroll-register hairline driven by Lenis scroll progress
//   - Live Archangel Threat Monitor cycle + pointer spotlight on GSAP ticker
//   - Dark-band datasheet odometers triggered once on viewport entry
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ease,
  isTouch,
  onPage,
  onScroll,
  prefersReducedMotion,
  scrollState,
} from "@/engine";

gsap.registerPlugin(ScrollTrigger);

function initScrollRule(): (() => void) | void {
  const bar = document.querySelector<HTMLElement>("[data-scroll-rule]");
  if (!bar) return;
  const apply = (p: number) => {
    bar.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
  };
  apply(scrollState().progress);
  return onScroll(({ progress }) => apply(progress));
}

function initThreatMonitor(): (() => void) | void {
  const stage = document.querySelector<HTMLElement>("[data-stage]");
  if (!stage) return;

  const threats = [...stage.querySelectorAll<HTMLElement>(".sy-threat")];
  const dpi = stage.querySelector<HTMLElement>(".sy-dpi");
  const eventLines = [...stage.querySelectorAll<HTMLElement>(".sy-l1, .sy-l2, .sy-l3")];
  const eventRule = stage.querySelector<HTMLElement>(".sy-event-rule");
  const spotlight = stage.querySelector<HTMLElement>(".sy-spotlight");

  // Reduced motion: show static flagged row and hide spotlight.
  if (prefersReducedMotion()) {
    threats.forEach((row) => {
      const wash = row.querySelector<HTMLElement>(".sy-wash");
      if (wash) {
        gsap.set(wash, {
          xPercent: 0,
          autoAlpha: row.classList.contains("sy-flagged") ? 1 : 0,
        });
      }
    });
    if (eventRule) gsap.set(eventRule, { scaleX: 1 });
    return;
  }

  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
  threats.forEach((row, index) => {
    const wash = row.querySelector<HTMLElement>(".sy-wash");
    const chip = row.querySelector<HTMLElement>(".sy-chip");
    const at = index * 2.2;

    if (wash) {
      tl.fromTo(
        wash,
        { xPercent: -100, autoAlpha: 1 },
        { xPercent: 0, autoAlpha: 1, duration: 0.45, ease: ease.out },
        at
      );
      tl.to(wash, { autoAlpha: 0, duration: 0.35, ease: ease.soft }, at + 1.65);
    }

    if (chip) {
      tl.fromTo(
        chip,
        { scale: 1 },
        {
          scale: 1.05,
          duration: 0.16,
          yoyo: true,
          repeat: 1,
          ease: ease.soft,
        },
        at + 0.18
      );
    }
  });

  if (dpi) {
    tl.to(
      dpi,
      { opacity: 0.45, duration: 0.25, yoyo: true, repeat: 1, ease: ease.soft },
      0.8
    );
  }

  if (eventRule) {
    tl.fromTo(
      eventRule,
      { scaleX: 0.12 },
      { scaleX: 1, duration: 2.0, ease: "none" },
      0
    );
  }

  if (eventLines.length > 0) {
    tl.fromTo(
      eventLines,
      { opacity: 0.85 },
      {
        opacity: 1,
        duration: 0.3,
        stagger: 0.08,
        ease: ease.out,
      },
      1.1
    );
  }

  const canResume = () => !stage.hasAttribute("data-stage-paused");

  // Pause cycle while off-screen so idle GPU/CPU work stays zero elsewhere.
  ScrollTrigger.create({
    trigger: stage,
    start: "top bottom",
    end: "bottom top",
    onEnter: () => {
      if (canResume()) tl.resume();
    },
    onLeave: () => tl.pause(),
    onEnterBack: () => {
      if (canResume()) tl.resume();
    },
    onLeaveBack: () => tl.pause(),
  });

  const onEnterStage = () => tl.pause();
  const onLeaveStage = () => {
    if (canResume()) tl.resume();
  };
  const onClickStage = () => {
    requestAnimationFrame(() => {
      if (canResume()) tl.resume();
      else tl.pause();
    });
  };
  stage.addEventListener("pointerenter", onEnterStage);
  stage.addEventListener("pointerleave", onLeaveStage);
  stage.addEventListener("click", onClickStage);

  let onMove: ((e: PointerEvent) => void) | null = null;
  if (spotlight && !isTouch()) {
    const moveX = gsap.quickTo(spotlight, "x", { duration: 0.35, ease: ease.soft });
    const moveY = gsap.quickTo(spotlight, "y", { duration: 0.35, ease: ease.soft });
    onMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      moveX(event.clientX - rect.left - 210);
      moveY(event.clientY - rect.top - 210);
    };
    stage.addEventListener("pointermove", onMove, { passive: true });
  }

  return () => {
    stage.removeEventListener("pointerenter", onEnterStage);
    stage.removeEventListener("pointerleave", onLeaveStage);
    stage.removeEventListener("click", onClickStage);
    if (onMove) stage.removeEventListener("pointermove", onMove);
  };
}

function initOdometers() {
  if (prefersReducedMotion()) return;

  document.querySelectorAll<HTMLElement>("[data-odometer]").forEach((el) => {
    const value = el.dataset.odometer ?? "";
    const chars = Array.from(value);
    if (chars.length === 0) return;

    ScrollTrigger.create({
      trigger: el,
      start: "top 86%",
      once: true,
      onEnter: () => {
        el.textContent = "";
        chars.forEach((char, index) => {
          const span = document.createElement("span");
          const digit = /\d/.test(char) ? Number(char) : null;
          if (digit === null) {
            span.textContent = char;
            el.appendChild(span);
            return;
          }
          span.dataset.digit = "";
          span.setAttribute("aria-hidden", "true");
          const strip = document.createElement("i");
          for (let d = 0; d <= 9; d++) {
            const cell = document.createElement("span");
            cell.textContent = String(d);
            strip.appendChild(cell);
          }
          strip.style.setProperty("--d", String(digit));
          strip.style.transitionDuration = `${420 + index * 140}ms`;
          span.appendChild(strip);
          el.appendChild(span);
        });
        el.getBoundingClientRect();
        el.classList.add("sy-entered");
      },
    });
  });
}

export function startLedgerDriver() {
  onPage(() => {
    const cleanups: (() => void)[] = [];
    const ruleCleanup = initScrollRule();
    if (ruleCleanup) cleanups.push(ruleCleanup);
    const monitorCleanup = initThreatMonitor();
    if (monitorCleanup) cleanups.push(monitorCleanup);
    initOdometers();

    return () => {
      cleanups.forEach((fn) => fn());
    };
  });
}
