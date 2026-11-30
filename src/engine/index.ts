// Engine core: single-clock lifecycle for Next.js App Router.
// Runs GSAP ticker -> Lenis -> ScrollTrigger -> page hooks cleanly across navigations.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "./env";
import { initScroll, resetScroll, scrollToTarget, startScroll, stopScroll } from "./scroll";
import { initReveals } from "./reveal";
import { playEnter, playLeave } from "./transition";
import { initGL, ensureGLHost, mountGL, unmountGL } from "./gl";

export {
  onScroll,
  scrollState,
  scrollToTarget,
  stopScroll,
  startScroll,
} from "./scroll";
export { setTransition } from "./transition";
export {
  setBackground,
  clearBackground,
  hideGL,
  glSupported,
} from "./gl";
export { ease, isTouch, isMobile, prefersReducedMotion } from "./env";

export type PageFn = (page: {
  intro: gsap.core.Timeline;
  path: string;
}) => void | (() => void);

const pageFns = new Set<PageFn>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let intro: gsap.core.Timeline | null = null;
let ready = false;
let booted = false;

export function onPage(fn: PageFn) {
  pageFns.add(fn);
  if (ready) runPageFn(fn);
  return () => {
    pageFns.delete(fn);
  };
}

function runPageFn(fn: PageFn) {
  ctx?.add(() => {
    const cleanupFn = fn({
      intro: intro!,
      path: typeof window !== "undefined" ? window.location.pathname : "/",
    });
    if (typeof cleanupFn === "function") cleanups.push(cleanupFn);
  });
}

export function syncFlags() {
  const h = document.documentElement.classList;
  h.add("js", "is-booted");
  h.toggle("motion", !prefersReducedMotion());
}

function initPage() {
  syncFlags();
  ctx = gsap.context(() => {
    intro = initReveals(document);
  });
  ready = true;
  pageFns.forEach(runPageFn);
  mountGL(document);
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export async function boot(setup?: () => void) {
  if (booted) {
    // Next.js soft swaps across root layouts (not-found <-> [locale]) replace <html>
    // while keeping module singletons alive; re-attach GL and page drivers cleanly.
    if (!document.documentElement.classList.contains("is-booted")) {
      cleanup();
      syncFlags();
      ensureGLHost();
      resetScroll();
      initPage();
      intro?.play();
      startScroll();
    }
    return;
  }
  booted = true;
  syncFlags();
  initScroll();
  initGL();
  setup?.();
  initPage();
  intro?.play();
}

export async function leave() {
  stopScroll();
  await playLeave();
}

export function cleanup() {
  if (!ready) return;
  ready = false;
  cleanups.splice(0).forEach((fn) => fn());
  ctx?.revert();
  ctx = null;
  unmountGL();
}

function resolveHashTarget(): HTMLElement | null {
  if (typeof window === "undefined" || !window.location.hash) return null;
  const raw = window.location.hash.slice(1);
  if (!raw) return null;
  try {
    return document.getElementById(decodeURIComponent(raw));
  } catch {
    return document.getElementById(raw);
  }
}

export async function enter({
  transition = true,
  scrollTop = true,
} = {}) {
  if (!booted) return;
  cleanup();
  if (scrollTop) {
    const target = resolveHashTarget();
    if (target) scrollToTarget(target, { immediate: true, force: true });
    else resetScroll();
  }
  initPage();
  // Start page intro as the curtain lifts so destination elements are settled on reveal.
  intro?.play();
  if (transition) await playEnter();
  startScroll();
}
