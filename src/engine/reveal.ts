// Declarative motion through data attributes, coordinated inside gsap.context.
// Above-the-fold hero elements stay visible on first paint (opacity: 1) so LCP never stalls.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ease, prefersReducedMotion } from "./env";

gsap.registerPlugin(ScrollTrigger);

function initEnter(root: ParentNode, intro: gsap.core.Timeline) {
  const items = [
    ...root.querySelectorAll<HTMLElement>("[data-enter]"),
  ].sort(
    (a, b) =>
      Number(a.dataset.enter || "0") - Number(b.dataset.enter || "0")
  );

  for (const el of items) {
    const step = Number(el.dataset.enter || "1");
    const delay = Math.min(Math.max(0, step - 1), 3) * 0.05;
    // Keep hero headline and primary lead at opacity 1 on SSR for immediate LCP,
    // animating a crisp upward settle without hiding above-the-fold text.
    const keepOpaque = step <= 2;
    const tween = keepOpaque
      ? gsap.fromTo(
          el,
          { y: 12 },
          {
            y: 0,
            duration: 0.55,
            ease: ease.out,
            clearProps: "transform",
            paused: true,
          }
        )
      : gsap.fromTo(
          el,
          { y: 16, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.6,
            ease: ease.out,
            clearProps: "transform,opacity,visibility",
            paused: true,
          }
        );
    intro.add(() => {
      tween.play();
    }, delay);
  }
}

function initScrollClasses(root: ParentNode) {
  root
    .querySelectorAll<HTMLElement>("[data-reveal], [data-rule], .sy-rule, .sy-rule-t")
    .forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        once: true,
        onEnter: () => el.classList.add("is-visible"),
      });
    });
}

function initParallax(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
    const raw = el.dataset.parallax || "0.12";
    if (raw === "stage" || raw === "text") {
      const shift = raw === "stage" ? -6 : -3;
      gsap.fromTo(
        el,
        { yPercent: 0 },
        {
          yPercent: shift,
          ease: "none",
          scrollTrigger: {
            trigger: el.closest("section") || el.parentElement || el,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        }
      );
      return;
    }

    const amount = parseFloat(raw) || 0.12;
    gsap.fromTo(
      el,
      { yPercent: -amount * 100 },
      {
        yPercent: amount * 100,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });
}

export function initReveals(root: ParentNode = document) {
  const intro = gsap.timeline({ paused: true });

  if (prefersReducedMotion()) {
    root
      .querySelectorAll<HTMLElement>("[data-reveal], [data-rule], .sy-rule, .sy-rule-t")
      .forEach((el) => el.classList.add("is-visible"));
    return intro;
  }

  initEnter(root, intro);
  initScrollClasses(root);
  initParallax(root);

  return intro;
}
