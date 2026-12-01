"use client";

import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";

import LocaleSwitch from "@/components/locale-switch";
import { scrollToTarget } from "@/engine";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export default function Footer() {
  const t = useTranslations();

  const columns = [
    {
      head: t("footer.headProducts"),
      links: [
        { label: t("products.archangel"), href: "/products/archangel" },
        { label: t("products.sydecloud"), href: "/products/sydecloud" },
        { label: t("products.ritapi"), href: "/products/ritapi" },
        { label: t("navigation.minifwAi"), href: "/products/mini-fw-ai" },
        { label: t("products.legaldocverifier"), href: "/products/legal-doc-verifier" },
        { label: t("products.all-in-one"), href: "/products/all-in-one" },
      ],
    },
    {
      head: t("footer.headSectors"),
      links: [
        { label: t("footer.sectorGovernment"), href: "/products/mini-fw-ai-government" },
        { label: t("footer.sectorFinancial"), href: "/products/mini-fw-ai-financial" },
        { label: t("footer.sectorHospital"), href: "/products/mini-fw-ai-hospital" },
        { label: t("footer.sectorSchool"), href: "/products/mini-fw-ai-school" },
        { label: t("footer.sectorLegal"), href: "/products/mini-fw-ai-legal" },
        { label: t("footer.sectorEstablishments"), href: "/products/mini-fw-ai-establishments" },
      ],
    },
    {
      head: t("footer.headCompany"),
      links: [
        { label: t("navigation.about"), href: "/about" },
        { label: t("navigation.aiDoctrine"), href: "/ai-doctrine" },
        { label: t("navigation.blog"), href: "/blog" },
        { label: t("navigation.services"), href: "/services" },
      ],
    },
    {
      head: t("footer.headContact"),
      links: [
        { label: t("navigation.requestDemo"), href: DEMO_HREF },
        { label: t("footer.supportEmail"), href: "mailto:support@sydeco.co.id" },
      ],
      spec: true,
    },
  ];

  const legalLinks = [
    { label: t("footer.privacyPolicy"), href: "/privacy-policy" },
    { label: t("footer.termsConditions"), href: "/terms-of-use" },
    { label: t("footer.license"), href: "/license" },
  ];

  const linkClass = cn(
    "group sy-footer-link flex min-h-11 w-full items-center justify-between gap-2 text-body-s text-sy-ink",
    linkFocus
  );

  return (
    <footer className="border-t border-sy-hairline bg-sy-bg text-sy-ink">
      <div className="mx-auto max-w-[1440px] wrap-pad">
        <div
          className="flex flex-col gap-4 border-b border-sy-hairline py-6 sm:flex-row sm:items-center sm:justify-between"
          data-reveal
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href="/"
              className={cn("sy-logo-link inline-flex min-h-11 shrink-0 items-center", linkFocus)}
            >
              <Image
                src="/logo-sydeco-horizontal-2x.png"
                alt="Sydeco"
                width={132}
                height={32}
                className="h-7 w-auto shrink-0 max-w-none"
              />
            </Link>
            <span
              aria-hidden
              className="hidden h-4 w-px bg-sy-hairline sm:inline-block"
            />
            <span className="font-mono text-mono-caps uppercase text-sy-muted">
              {t("footer.colophonTag")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className={cn(
              "group inline-flex min-h-11 cursor-pointer items-center justify-between gap-3 self-start border border-sy-hairline bg-sy-bg px-4 font-mono text-mono-label uppercase text-sy-ink transition-colors hover:border-sy-accent hover:bg-sy-wash sm:self-auto",
              linkFocus
            )}
          >
            <span>{t("footer.backToTop")}</span>
            <ArrowRight
              aria-hidden
              className="size-[18px] -rotate-90 text-sy-accent transition-transform duration-150 motion-reduce:transition-none group-hover:-translate-y-0.5"
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-10 md:grid-cols-4 lg:grid-cols-12 lg:gap-x-0 lg:py-12">
          {columns.map((column, colIndex) => (
            <div
              key={column.head}
              data-reveal
              style={{ "--sd": `${colIndex * 50}ms` } as CSSProperties}
              className={cn(
                "lg:col-span-3",
                colIndex > 0 && "lg:border-l lg:border-sy-hairline lg:pl-6",
                colIndex < columns.length - 1 && "lg:pr-6"
              )}
            >
              <div className="mb-2 flex items-center justify-between gap-3 border-b border-sy-hairline pb-3">
                <h2 className="font-mono text-mono-caps uppercase text-sy-muted">
                  {column.head}
                </h2>
                <span className="font-mono text-mono-chip tabular-nums text-sy-accent-text">
                  {String(column.links.length).padStart(2, "0")}
                </span>
              </div>
              <ul>
                {column.links.map((link) => {
                  const content = (
                    <>
                      <span>{link.label}</span>
                      <ArrowRight
                        aria-hidden
                        className="size-[16px] shrink-0 -translate-x-1 text-sy-accent opacity-0 transition-[opacity,transform] duration-150 motion-reduce:transition-none group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                      />
                    </>
                  );
                  return (
                    <li key={link.href}>
                      {link.href.startsWith("/") ? (
                        <Link href={link.href} className={linkClass}>
                          {content}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          {...(link.href.startsWith("http")
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                          className={linkClass}
                        >
                          {content}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
              {column.spec && (
                <div className="mt-4 border-t border-sy-hairline pt-4 font-mono">
                  <p className="text-mono-chip uppercase text-sy-accent-text">
                    {t("footer.deploymentHead")}
                  </p>
                  <p className="mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 text-mono-data text-sy-ink">
                    {t("footer.deploymentSpec")
                      .split(" · ")
                      .map((part, i) => (
                        <span key={part} className="inline-flex items-center gap-2 whitespace-nowrap">
                          {i > 0 && (
                            <span aria-hidden className="hidden text-sy-hairline sm:inline">
                              ·
                            </span>
                          )}
                          <span>{part}</span>
                        </span>
                      ))}
                  </p>
                  <p className="mt-1 text-mono-data text-sy-muted">
                    {t("footer.securitySpec")}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-sy-hairline py-6">
          <div className="flex flex-col gap-4 font-mono text-mono-data text-sy-muted sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:gap-x-3">
              <span suppressHydrationWarning>
                {t("footer.legalLine", { year: new Date().getFullYear() })}
              </span>
              {legalLinks.map((link) => (
                <span key={link.href} className="flex items-center gap-3">
                  <span aria-hidden className="hidden text-sy-hairline sm:inline">
                    ·
                  </span>
                  <Link
                    href={link.href}
                    className={cn(
                      "sy-nav-rule inline-flex min-h-11 items-center text-sy-muted transition-colors hover:text-sy-ink",
                      linkFocus
                    )}
                  >
                    {link.label}
                  </Link>
                </span>
              ))}
            </div>

            <LocaleSwitch />
          </div>
        </div>
      </div>
    </footer>
  );
}
