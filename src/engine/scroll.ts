// Smooth scroll on ONE clock: Lenis driven by gsap.ticker, ScrollTrigger synced to Lenis.
// Reduced motion falls back to native scroll while still publishing scrollState.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./env";

gsap.registerPlugin(ScrollTrigger);

export type ScrollState = { y: number; velocity: number; progress: number };

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let nativeBound = false;
const listeners = new Set<(s: ScrollState) => void>();
const state: ScrollState = { y: 0, velocity: 0, progress: 0 };

function nativeTick() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  state.velocity = window.scrollY - state.y;
  state.y = window.scrollY;
  state.progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  listeners.forEach((fn) => fn(state));
}

export function initScroll() {
  if (typeof window === "undefined") return;
  if (prefersReducedMotion()) {
    if (!nativeBound) {
      window.addEventListener("scroll", nativeTick, { passive: true });
      nativeBound = true;
    }
    return;
  }
  if (lenis) return;

  lenis = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
    anchors: true,
  });

  lenis.on("scroll", (l: Lenis) => {
    state.y = l.scroll;
    state.velocity = l.velocity;
    // Lenis reports progress = 1 on pages that cannot scroll; clamp to 0.
    state.progress = l.limit > 0 ? Math.min(1, Math.max(0, l.scroll / l.limit)) : 0;
    ScrollTrigger.update();
    listeners.forEach((fn) => fn(state));
  });

  tickerFn = (time: number) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);
}

export const onScroll = (fn: (s: ScrollState) => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const scrollState = () => state;
export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

export function resetScroll() {
  if (lenis) {
    lenis.scrollTo(0, { immediate: true, force: true });
  } else if (typeof window !== "undefined") {
    window.scrollTo(0, 0);
  }
  state.y = 0;
  state.velocity = 0;
  state.progress = 0;
  listeners.forEach((fn) => fn(state));
}

export function scrollToTarget(
  target: string | HTMLElement | number,
  { immediate = false, force = false }: { immediate?: boolean; force?: boolean } = {}
) {
  if (lenis) {
    lenis.scrollTo(
      target,
      immediate
        ? { immediate: true, force }
        : {
            duration: 1.2,
            easing: (t) => 1 - Math.pow(1 - t, 4),
            force,
          }
    );
  } else if (typeof target === "number") {
    window.scrollTo({ top: target });
  } else {
    const el =
      typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView();
  }
}
