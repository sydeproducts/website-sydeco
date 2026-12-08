"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, ChevronDown, X } from "lucide-react";

import { CartLink } from "@/components/cart-link";
import LocaleSwitch from "@/components/locale-switch";
import { Button } from "@/components/ui/button";
import UserMenu from "@/components/user-menu";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export type RegisterEntry = {
  id: string;
  head: string;
  products: { slug: string; spec: string }[];
};

export type DoctrineEntry = {
  name: string;
  href: string;
  tag: string;
};

function MobileAccordion({
  label,
  count,
  active,
  open,
  onToggle,
  children,
}: {
  label: string;
  count: number;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-sy-hairline">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={cn(
          "flex min-h-14 w-full items-center justify-between py-4 text-left text-title-s transition-colors motion-reduce:transition-none",
          linkFocus,
          active ? "border-l-2 border-sy-accent pl-3 text-sy-ink" : "text-sy-muted hover:text-sy-ink"
        )}
      >
        <span>{label}</span>
        <span className="inline-flex items-center gap-3">
          <span className="font-mono text-mono-chip tabular-nums text-sy-accent-text">
            {String(count).padStart(2, "0")}
          </span>
          <ChevronDown
            aria-hidden
            className={cn(
              "h-4 w-4 text-sy-accent transition-transform duration-[var(--dur-state)] motion-reduce:transition-none",
              open && "rotate-180"
            )}
          />
        </span>
      </button>
      <div className="sy-accordion" data-open={open} inert={!open} aria-hidden={!open}>
        <div>
          <div className="divide-y divide-sy-hairline border-t border-sy-hairline pb-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface MobileMenuDialogProps {
  open: boolean;
  onClose: () => void;
  registers: RegisterEntry[];
  totalProducts: number;
  doctrineLinks: DoctrineEntry[];
  productsActive: boolean;
  sectorsActive: boolean;
  doctrineActive: boolean;
  aboutActive: boolean;
  pathname: string;
}

/** Full-screen mobile navigation dialog; mounts its inner controls only while open. */
export default function MobileMenuDialog({
  open,
  onClose,
  registers,
  totalProducts,
  doctrineLinks,
  productsActive,
  sectorsActive,
  doctrineActive,
  aboutActive,
  pathname,
}: MobileMenuDialogProps) {
  const t = useTranslations();
  const [mobileProducts, setMobileProducts] = useState(false);
  const [mobileDoctrine, setMobileDoctrine] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      id="navbar-mobile"
      ref={dialogRef}
      aria-label={t("navigation.menu")}
      data-mobile-sheet-open={open}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-sy-bg text-sy-ink open:flex"
      onClose={() => {
        setMobileProducts(false);
        setMobileDoctrine(false);
        onClose();
      }}
    >
      {open && (
        <>
          <div className="flex h-20 shrink-0 items-center justify-between border-b border-sy-hairline wrap-pad">
            <Link
              href="/"
              className={cn("inline-flex min-h-11 shrink-0 items-center", linkFocus)}
              onClick={onClose}
            >
              <Image
                src="/logo-sydeco-horizontal-2x.png"
                alt="Sydeco"
                width={132}
                height={32}
                className="h-6 w-auto shrink-0 max-w-none min-[375px]:h-8"
              />
            </Link>
            <div className="flex items-center gap-1 min-[375px]:gap-2">
              <CartLink onNavigate={onClose} />
              <UserMenu onNavigate={onClose} />
              <Button
                variant="outline"
                size="icon"
                aria-label={t("navigation.closeMenu")}
                onClick={onClose}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <nav aria-label="Mobile" className="flex-1 overflow-y-auto wrap-pad">
            <MobileAccordion
              label={t("navigation.products")}
              count={totalProducts}
              active={productsActive}
              open={mobileProducts}
              onToggle={() => setMobileProducts((prev) => !prev)}
            >
              <Link
                href="/products"
                tabIndex={mobileProducts ? undefined : -1}
                onClick={onClose}
                className={cn(
                  "flex min-h-11 items-center justify-between pl-4 pr-1 text-body-s font-medium text-sy-ink hover:bg-sy-wash",
                  linkFocus
                )}
              >
                <span>{t("navigation.allProducts")}</span>
                <ArrowRight aria-hidden className="size-4 text-sy-accent" />
              </Link>
              {registers.map((reg) => (
                <Link
                  key={reg.id}
                  href={`/products#${reg.id}`}
                  tabIndex={mobileProducts ? undefined : -1}
                  onClick={onClose}
                  className={cn(
                    "flex min-h-11 items-center justify-between pl-4 pr-1 text-body-s text-sy-muted transition-colors motion-reduce:transition-none hover:bg-sy-wash hover:text-sy-ink",
                    linkFocus
                  )}
                >
                  <span>{reg.head}</span>
                  <span className="font-mono text-mono-chip tabular-nums text-sy-accent-text">
                    {String(reg.products.length).padStart(2, "0")}
                  </span>
                </Link>
              ))}
            </MobileAccordion>

            <Link
              href="/products/mini-fw-ai"
              aria-current={sectorsActive ? "page" : undefined}
              onClick={onClose}
              className={cn(
                "flex min-h-14 items-center justify-between border-b border-sy-hairline py-4 text-title-s transition-colors motion-reduce:transition-none",
                linkFocus,
                sectorsActive
                  ? "border-l-2 border-sy-accent pl-3 text-sy-ink"
                  : "text-sy-muted hover:text-sy-ink"
              )}
            >
              <span>{t("navigation.sectors")}</span>
              <ArrowRight aria-hidden className="size-4 text-sy-accent" />
            </Link>

            <MobileAccordion
              label={t("navigation.aiDoctrine")}
              count={doctrineLinks.length}
              active={doctrineActive}
              open={mobileDoctrine}
              onToggle={() => setMobileDoctrine((prev) => !prev)}
            >
              <Link
                href="/ai-doctrine"
                aria-current={pathname === "/ai-doctrine" ? "page" : undefined}
                tabIndex={mobileDoctrine ? undefined : -1}
                onClick={onClose}
                className={cn(
                  "flex min-h-11 items-center justify-between pl-4 pr-1 text-body-s font-medium text-sy-ink hover:bg-sy-wash",
                  linkFocus
                )}
              >
                <span>{t("navigation.aiDoctrine")}</span>
                <ArrowRight aria-hidden className="size-4 text-sy-accent" />
              </Link>
              {doctrineLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  tabIndex={mobileDoctrine ? undefined : -1}
                  onClick={onClose}
                  className={cn(
                    "flex min-h-11 items-center justify-between pl-4 pr-1 text-body-s transition-colors motion-reduce:transition-none hover:bg-sy-wash",
                    linkFocus,
                    pathname === link.href ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
                  )}
                >
                  <span>{link.name}</span>
                  <span className="font-mono text-mono-chip uppercase text-sy-accent-text">
                    {link.tag}
                  </span>
                </Link>
              ))}
            </MobileAccordion>

            <Link
              href="/about"
              aria-current={aboutActive ? "page" : undefined}
              onClick={onClose}
              className={cn(
                "flex min-h-14 items-center justify-between border-b border-sy-hairline py-4 text-title-s transition-colors motion-reduce:transition-none",
                linkFocus,
                aboutActive
                  ? "border-l-2 border-sy-accent pl-3 text-sy-ink"
                  : "text-sy-muted hover:text-sy-ink"
              )}
            >
              <span>{t("navigation.about")}</span>
              <ArrowRight aria-hidden className="size-4 text-sy-accent" />
            </Link>
          </nav>

          <div className="shrink-0 space-y-5 border-t border-sy-hairline bg-sy-paper py-5 wrap-pad">
            <LocaleSwitch />
            <Button asChild className="w-full">
              <Link href={DEMO_HREF} onClick={onClose}>
                {t("navigation.requestDemo")}
              </Link>
            </Button>
          </div>
        </>
      )}
    </dialog>
  );
}
