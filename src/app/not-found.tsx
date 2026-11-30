import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Instrument_Sans, DM_Mono } from "next/font/google";

import { Button } from "@/components/ui/button";
import { MotionRoot } from "@/components/motion-root";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";
import "./[locale]/globals.css";

const font = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const fontMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `404 Record Not Found | ${SITE_NAME}`,
  description:
    "The requested address does not match an active entry in the PT Sydeco register.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
};

const flagsScript = `document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');`;

export default function GlobalNotFound() {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${font.variable} ${fontMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: flagsScript }} />
      </head>
      <body className="antialiased font-sans">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div id="gl" aria-hidden="true" />
        <div id="curtain" aria-hidden="true">
          <div className="curtain__panel">
            <div className="curtain__rule" />
            <span className="font-mono text-mono-caps uppercase text-sy-inv-muted">
              PT SYDECO · SOVEREIGN LEDGER
            </span>
            <span className="font-mono text-mono-caps uppercase text-sy-inv-accent">
              ON-PREM · AIR-GAPPED
            </span>
          </div>
        </div>

        <header className="relative bg-sy-bg">
          <div className="relative mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 border-b border-sy-hairline wrap-pad">
            <Link
              href="/en"
              className={cn("sy-logo-link inline-flex min-h-11 items-center", linkFocus)}
            >
              <Image
                src="/logo-sydeco-horizontal-2x.png"
                alt="Sydeco"
                width={132}
                height={32}
                priority
                className="h-8 w-auto"
              />
            </Link>
            <nav className="hidden items-center gap-8 md:flex">
              <Link
                href="/en/products"
                className={cn("sy-nav-rule flex h-11 items-center px-1.5 text-nav text-sy-muted hover:text-sy-ink", linkFocus)}
              >
                Products
              </Link>
              <Link
                href="/en/products/mini-fw-ai"
                className={cn("sy-nav-rule flex h-11 items-center px-1.5 text-nav text-sy-muted hover:text-sy-ink", linkFocus)}
              >
                Sectors
              </Link>
              <Link
                href="/en/ai-doctrine"
                className={cn("sy-nav-rule flex h-11 items-center px-1.5 text-nav text-sy-muted hover:text-sy-ink", linkFocus)}
              >
                AI Doctrine
              </Link>
              <Link
                href="/en/about"
                className={cn("sy-nav-rule flex h-11 items-center px-1.5 text-nav text-sy-muted hover:text-sy-ink", linkFocus)}
              >
                About
              </Link>
            </nav>
            <Button asChild>
              <Link href="/en/demo">Request a demo</Link>
            </Button>
          </div>
        </header>

        <main id="main" tabIndex={-1}>
          <section className="min-[1024px]:min-h-[680px]">
            <div className="mx-auto w-full max-w-[1440px] pt-16 pb-24 wrap-pad">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-[58%_42%]">
                <div>
                  <p className="font-mono text-mono-caps uppercase text-sy-accent-text">
                    STATUS 404 · UNRECORDED ENTRY
                  </p>
                  <h1 className="mt-5 text-display text-sy-ink">
                    Record not found in this ledger
                  </h1>
                  <p className="mt-6 max-w-[52ch] text-lead text-sy-muted">
                    The address you requested does not match an active entry in the
                    Sydeco register. Verify the path or return to the primary
                    index.
                  </p>
                  <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-3">
                    <Button asChild>
                      <Link href="/en">Return to index</Link>
                    </Button>
                    <Link
                      href="/en/products"
                      className={cn(
                        "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                        linkFocus
                      )}
                    >
                      Inspect product catalog
                      <ArrowRight
                        aria-hidden
                        className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>

                <div className="self-start rounded-stage bg-sy-wash p-6 lg:p-8">
                  <div className="overflow-hidden rounded-window border border-sy-hairline bg-sy-paper font-mono shadow-[0_8px_20px_rgba(18,23,26,0.14)]">
                    <div className="flex items-center justify-between border-b border-sy-hairline bg-sy-surface px-5 py-3 text-mono-label uppercase text-sy-ink">
                      <span>LEDGER LOOKUP</span>
                      <span className="rounded-chip bg-sy-ink px-2 py-0.5 text-mono-chip uppercase text-sy-paper">
                        404
                      </span>
                    </div>
                    <dl className="divide-y divide-sy-hairline px-5 text-mono-data">
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-sy-muted">VERDICT</dt>
                        <dd className="text-sy-ink">NO MATCHING RECORD</dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-sy-muted">REGISTER</dt>
                        <dd className="text-sy-ink">PT SYDECO</dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-sy-muted">ACTION</dt>
                        <dd className="text-sy-accent-text">NAVIGATE TO INDEX</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-sy-hairline bg-sy-bg text-sy-ink">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 py-8 font-mono text-mono-data text-sy-muted wrap-pad">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span suppressHydrationWarning>© {new Date().getFullYear()} PT SYDECO</span>
              <span aria-hidden className="hidden text-sy-hairline sm:inline">
                ·
              </span>
              <span>INDONESIA · ON-PREM · SINCE 2013</span>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Link href="/en" className={cn("sy-nav-rule inline-flex min-h-11 items-center hover:text-sy-ink", linkFocus)}>
                Home
              </Link>
              <Link href="/en/products" className={cn("sy-nav-rule inline-flex min-h-11 items-center hover:text-sy-ink", linkFocus)}>
                Products
              </Link>
              <Link href="/en/demo" className={cn("sy-nav-rule inline-flex min-h-11 items-center hover:text-sy-ink", linkFocus)}>
                Request a demo
              </Link>
            </div>
          </div>
        </footer>
        <MotionRoot />
      </body>
    </html>
  );
}
