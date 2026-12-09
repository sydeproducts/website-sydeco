import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.syde.co";

export const SITE_NAME = "PT Sydeco";

/** Boot-time DOM classes so GSAP reveals stay progressive without blocking first paint. */
export const FLAGS_SCRIPT =
  "document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');";

export const DEFAULT_DESCRIPTION =
  "Sovereign firewalls, private cloud storage, and on-premise document AI built in Indonesia for institutions, banks, hospitals, and governments.";

export function pageMetadata({
  title,
  description,
  noIndex,
}: {
  title: string;
  description: string;
  noIndex?: boolean;
}): Metadata {
  return {
    title,
    description,
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      type: "website",
      siteName: SITE_NAME,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} Sovereign Cyber Defense and AI`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: ["/og.png"],
    },
  };
}
