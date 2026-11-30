"use client";
// Next.js App Router adapter for the single-clock motion engine.
// Render <Engine setup={setupMotion} /> as the last child of <body>.
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  boot,
  cleanup,
  enter,
  leave,
  onPage,
  scrollToTarget,
  type PageFn,
} from "./index";

export function Engine({ setup }: { setup?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const mode = useRef<"idle" | "push" | "pop">("idle");
  const first = useRef(true);
  const recoveryTimer = useRef<number | null>(null);

  const clearRecovery = () => {
    if (recoveryTimer.current !== null) {
      window.clearTimeout(recoveryTimer.current);
      recoveryTimer.current = null;
    }
  };

  useEffect(() => {
    boot(setup);
    return clearRecovery;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const a = (e.target as Element | null)?.closest("a");
      if (
        !a ||
        (a.target && a.target !== "_self") ||
        a.hasAttribute("download") ||
        a.hasAttribute("data-no-transition")
      ) {
        return;
      }

      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      // Same-page hash navigation: scroll smoothly on the Lenis clock without curtain.
      if (url.pathname === window.location.pathname) {
        if (url.hash) {
          e.preventDefault();
          scrollToTarget(url.hash);
          if (window.location.hash !== url.hash) {
            history.pushState(null, "", url.hash);
          }
        }
        return;
      }

      e.preventDefault();
      if (mode.current !== "idle") return;
      mode.current = "push";
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      await leave();
      cleanup();
      clearRecovery();
      // Lift the curtain if Next redirects back to the same pathname without firing the effect.
      recoveryTimer.current = window.setTimeout(() => {
        if (mode.current !== "push") return;
        mode.current = "idle";
        enter({ transition: true, scrollTop: false });
      }, 4000);
      router.push(href, { scroll: false });
    };

    const onPop = () => {
      clearRecovery();
      mode.current = "pop";
      cleanup();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, [router]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    clearRecovery();
    const pop = mode.current === "pop";
    mode.current = "idle";
    enter({ transition: !pop, scrollTop: !pop });
  }, [pathname]);

  return null;
}

export function usePage(fn: PageFn) {
  useEffect(() => onPage(fn), [fn]);
}
