"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LocaleSwitch from "@/components/locale-switch";
import { DEMO_HREF, doctrineHref } from "@/i18n/locale";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export default function Footer() {
  const t = useTranslations();
  const locale = useLocale();

  const columns = [
    {
      head: t("footer.headProducts"),
      links: [
        { label: t("products.archangel"), href: "/products/archangel" },
        { label: t("products.sydecloud"), href: "/products/sydecloud" },
        { label: t("products.ritapi"), href: "/products/ritapi" },
        { label: t("navigation.minifwAi"), href: "/products/mini-fw-ai" },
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
      ],
    },
    {
      head: t("footer.headCompany"),
      links: [
        { label: t("navigation.about"), href: "/about" },
        { label: t("navigation.aiDoctrine"), href: doctrineHref(locale) },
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
    },
  ];

  const legalLinks = [
    { label: t("footer.privacyPolicy"), href: "/privacy-policy" },
    { label: t("footer.termsConditions"), href: "/terms-of-use" },
    { label: t("footer.license"), href: "/license" },
  ];

  const linkClass = cn(
    "inline-block text-body-s text-sy-ink transition-colors hover:underline",
    linkFocus
  );

  return (
    <footer className="border-t border-sy-hairline bg-sy-bg text-sy-ink">
      <div className="mx-auto max-w-[1440px] wrap-pad">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pt-10 pb-10 md:grid-cols-4 lg:grid-cols-12">
          {columns.map((column) => (
            <div key={column.head} className="lg:col-span-3">
              <h2 className="font-mono text-mono-caps uppercase text-sy-muted">{column.head}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("/") ? (
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        {...(link.href.startsWith("http")
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                        className={linkClass}
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-sy-hairline py-6">
          <div className="flex flex-col gap-4 font-mono text-mono-data text-sy-muted sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span>{t("footer.legalLine", { year: new Date().getFullYear() })}</span>
              {legalLinks.map((link) => (
                <span key={link.href} className="flex items-center gap-3">
                  <span aria-hidden className="text-sy-hairline">
                    ·
                  </span>
                  <Link
                    href={link.href}
                    className={cn(
                      "inline-flex items-center transition-colors hover:text-sy-ink hover:underline",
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
