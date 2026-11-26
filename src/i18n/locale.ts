import { routing } from "./routing";

/** Canonical locale list: chrome renders this, never a restated array. */
export const locales = routing.locales;

/** The doctrine page for a locale (FR has its own constitution URL). */
export const doctrineHref = (locale: string) =>
  locale === "fr"
    ? "/ai-doctrine/constitution-nouvelles-intelligences-fr"
    : "/ai-doctrine/foundational-doctrine-constitution-new-intelligences-en";

/** Every "request a demo" CTA points here. */
export const DEMO_HREF = "https://sydeco.taplink.id/";
