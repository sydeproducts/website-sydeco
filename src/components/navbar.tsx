"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ChevronDown, Menu } from "lucide-react";

import { CartLink } from "@/components/cart-link";
import LocaleSwitch from "@/components/locale-switch";
import MobileMenuDialog, {
  type DoctrineEntry,
  type RegisterEntry,
} from "@/components/mobile-menu-dialog";
import { Button } from "@/components/ui/button";
import UserMenu from "@/components/user-menu";
import { DEMO_HREF, doctrineHref } from "@/i18n/locale";
import { Link, usePathname } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

type NavKey = "products" | "sectors" | "doctrine" | "about";
type OpenSheet = "products-hover" | "products" | "doctrine-hover" | "doctrine" | null;

function NavLabel({ children }: { children: string }) {
  return (
    <span className="sy-nav-roll">
      <span data-text={children}>{children}</span>
    </span>
  );
}

function ProductsLedgerSheet({
  allProductsLabel,
  registers,
  totalCount,
  onNavigate,
}: {
  allProductsLabel: string;
  registers: RegisterEntry[];
  totalCount: number;
  onNavigate: () => void;
}) {
  const lastRowStart = registers.length - (registers.length % 2 === 0 ? 2 : 1);

  return (
    <div
      id="navbar-products"
      className="sy-nav-sheet absolute left-0 top-full -mt-px z-50 w-[520px] max-w-[calc(100vw-2rem)]"
    >
      <div className="border border-sy-hairline bg-sy-paper">
        <Link
          href="/products"
          onClick={onNavigate}
          className={cn(
            "group flex min-h-12 items-center justify-between border-b border-sy-hairline bg-sy-surface px-5 py-3 transition-colors motion-reduce:transition-none hover:bg-sy-wash",
            linkFocus
          )}
        >
          <span className="text-title-s text-sy-ink">{allProductsLabel}</span>
          <span className="inline-flex items-center gap-3 font-mono text-mono-chip tabular-nums uppercase text-sy-accent-text">
            <span>{String(totalCount).padStart(2, "0")}</span>
            <ArrowRight
              aria-hidden
              className="size-4 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
            />
          </span>
        </Link>

        <div className="grid grid-cols-2">
          {registers.map((reg, index) => {
            const leadSpec = reg.products[0]?.spec ?? "";
            const isRightCol = index % 2 === 1;
            const hasBottomBorder = index < lastRowStart;

            return (
              <Link
                key={reg.id}
                href={`/products#${reg.id}`}
                onClick={onNavigate}
                className={cn(
                  "group flex min-h-14 flex-col justify-between gap-1 px-5 py-3.5 text-sy-ink transition-colors motion-reduce:transition-none hover:bg-sy-wash",
                  isRightCol && "border-l border-sy-hairline",
                  hasBottomBorder && "border-b border-sy-hairline",
                  linkFocus
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-nav font-medium text-sy-ink">{reg.head}</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-mono-chip tabular-nums text-sy-accent-text">
                    <span>{String(reg.products.length).padStart(2, "0")}</span>
                    <ArrowRight
                      aria-hidden
                      className="size-3.5 text-sy-accent opacity-0 -translate-x-1 transition-[opacity,transform] duration-150 motion-reduce:transition-none group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                    />
                  </span>
                </span>
                {leadSpec && (
                  <span className="font-mono text-mono-data text-sy-muted">
                    {leadSpec}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DoctrineLedgerSheet({
  overviewLabel,
  links,
  pathname,
  onNavigate,
}: {
  overviewLabel: string;
  links: DoctrineEntry[];
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div
      id="doctrine-ledger-sheet"
      className="sy-nav-sheet absolute left-0 top-full -mt-px z-50 w-72"
    >
      <div className="divide-y divide-sy-hairline border border-sy-hairline bg-sy-paper">
        <Link
          href="/ai-doctrine"
          onClick={onNavigate}
          aria-current={pathname === "/ai-doctrine" ? "page" : undefined}
          className={cn(
            "group flex min-h-12 items-center justify-between gap-3 bg-sy-surface px-4 py-3 text-sy-ink transition-colors motion-reduce:transition-none hover:bg-sy-wash",
            linkFocus
          )}
        >
          <span className="text-title-s text-sy-ink">{overviewLabel}</span>
          <ArrowRight
            aria-hidden
            className="size-4 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
          />
        </Link>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              "group flex min-h-12 items-center justify-between gap-3 px-4 py-3 transition-colors motion-reduce:transition-none hover:bg-sy-wash",
              linkFocus,
              pathname === link.href ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            <span className="text-nav">{link.name}</span>
            <span className="inline-flex items-center gap-2 font-mono text-mono-chip uppercase text-sy-accent-text">
              <span>{link.tag}</span>
              <ArrowRight
                aria-hidden
                className="size-3.5 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
              />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function isRegisterEntry(value: unknown): value is RegisterEntry {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<RegisterEntry>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.head === "string" &&
    Array.isArray(candidate.products)
  );
}

/** Primary site header with desktop ledger sheets, vernier underline, and mobile menu dialog. */
export default function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const locale = useLocale();
  const [openSheet, setOpenSheet] = useState<OpenSheet>(null);
  const [hoveredKey, setHoveredKey] = useState<NavKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const openDropdown = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const vernierRef = useRef<HTMLSpanElement>(null);

  const productsOpen = openSheet === "products" || openSheet === "products-hover";
  const doctrineOpen = openSheet === "doctrine" || openSheet === "doctrine-hover";

  const rawRegisters = t.raw("productsPage.registers");
  const registers: RegisterEntry[] = Array.isArray(rawRegisters)
    ? rawRegisters.filter(isRegisterEntry)
    : [];
  const totalProducts = registers.reduce((sum, r) => sum + r.products.length, 0);

  const doctrineLinks: DoctrineEntry[] = [
    { name: t("navigation.englishVersion"), href: doctrineHref("en"), tag: "EN · V1.0" },
    { name: t("navigation.frenchVersion"), href: doctrineHref("fr"), tag: "FR · V1.0" },
  ];

  const sectorsActive = pathname === "/products/mini-fw-ai";
  const productsActive = pathname.startsWith("/products") && !sectorsActive;
  const doctrineActive = pathname.startsWith("/ai-doctrine");
  const aboutActive = pathname.startsWith("/about");

  const activeKey: NavKey | null = productsActive
    ? "products"
    : sectorsActive
      ? "sectors"
      : doctrineActive
        ? "doctrine"
        : aboutActive
          ? "about"
          : null;

  const syncVernier = useCallback((key: NavKey | null) => {
    const nav = navRef.current;
    const bar = vernierRef.current;
    if (!nav || !bar) return;
    const target = key ? nav.querySelector<HTMLElement>(`[data-nav-key="${key}"]`) : null;
    if (!target) {
      bar.style.opacity = "0";
      bar.style.transform = "translate3d(0px, 0, 0) scaleX(0)";
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    bar.style.opacity = "1";
    bar.style.transform = `translate3d(${targetRect.left - navRect.left}px, 0, 0) scaleX(${targetRect.width})`;
  }, []);

  const vernierTargetKey: NavKey | null =
    hoveredKey ?? (productsOpen ? "products" : doctrineOpen ? "doctrine" : activeKey);
  const vernierTargetKeyRef = useRef<NavKey | null>(vernierTargetKey);

  useEffect(() => {
    vernierTargetKeyRef.current = vernierTargetKey;
    syncVernier(vernierTargetKey);
  }, [vernierTargetKey, syncVernier, locale]);

  useEffect(() => {
    let cancelled = false;
    const onResize = () => syncVernier(vernierTargetKeyRef.current);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => {
      if (!cancelled) syncVernier(vernierTargetKeyRef.current);
    });
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
  }, [syncVernier]);

  const leaveDropdown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(document.activeElement)) setOpenSheet(null);
  };
  const blurDropdown = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpenSheet(null);
  };

  useEffect(() => {
    const dismiss = () => {
      setOpenSheet(null);
      setHoveredKey(null);
      setMobileOpen(false);
    };
    dismiss();
    const desktop = window.matchMedia("(min-width: 64rem)");
    desktop.addEventListener("change", dismiss);
    window.addEventListener("popstate", dismiss);
    return () => {
      desktop.removeEventListener("change", dismiss);
      window.removeEventListener("popstate", dismiss);
    };
  }, [pathname, locale]);

  useEffect(() => {
    if (!openSheet) return;
    const dismissOutside = (event: globalThis.PointerEvent) => {
      if (!openDropdown.current?.contains(event.target as Node)) setOpenSheet(null);
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const dropdown = openDropdown.current;
      if (dropdown?.contains(document.activeElement)) {
        dropdown.querySelector<HTMLElement>("button, a")?.focus();
      }
      setOpenSheet(null);
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [openSheet]);

  return (
    <header className="relative bg-sy-bg">
      <div className="relative mx-auto grid h-20 max-w-[1440px] grid-cols-[1fr_auto] lg:grid-cols-[auto_1fr_auto] items-center gap-2 xl:gap-5 border-b border-sy-hairline wrap-pad">
        <div
          aria-hidden="true"
          data-scroll-rule
          className="pointer-events-none absolute inset-x-5 -bottom-px h-px origin-left scale-x-0 bg-sy-accent md:inset-x-10 lg:inset-x-16 min-[1440px]:inset-x-[120px]"
        />

        <Link
          href="/"
          className={cn(
            "sy-logo-link inline-flex min-h-11 shrink-0 items-center justify-self-start",
            linkFocus
          )}
        >
          <Image
            src="/logo-sydeco-horizontal-2x.png"
            alt="Sydeco"
            width={132}
            height={32}
            priority
            className="h-8 w-auto shrink-0 max-w-none"
          />
        </Link>

        <nav
          ref={navRef}
          aria-label="Primary"
          onPointerLeave={() => setHoveredKey(null)}
          className="relative hidden h-full items-center justify-self-center gap-1.5 whitespace-nowrap lg:flex xl:gap-7"
        >
          <span ref={vernierRef} aria-hidden="true" className="sy-nav-vernier opacity-0" />

          <div
            className="relative flex h-full items-center"
            ref={productsOpen ? openDropdown : undefined}
            onPointerEnter={(event) => {
              setHoveredKey("products");
              if (event.pointerType === "mouse" && !productsOpen) setOpenSheet("products-hover");
            }}
            onPointerLeave={leaveDropdown}
            onBlur={blurDropdown}
          >
            <button
              type="button"
              data-nav-key="products"
              aria-expanded={productsOpen}
              aria-controls="navbar-products"
              onFocus={() => setHoveredKey("products")}
              onBlur={() => setHoveredKey(null)}
              onClick={() => setOpenSheet(openSheet === "products" ? null : "products")}
              className={cn(
                "group/nav flex h-11 items-center gap-1.5 px-1 text-nav transition-colors motion-reduce:transition-none",
                linkFocus,
                productsActive || productsOpen
                  ? "text-sy-ink"
                  : "text-sy-muted hover:text-sy-ink"
              )}
            >
              <NavLabel>{t("navigation.products")}</NavLabel>
              <ChevronDown
                aria-hidden
                className={cn(
                  "h-3 w-3 text-sy-accent transition-transform duration-[var(--dur-state)] motion-reduce:transition-none",
                  productsOpen && "rotate-180"
                )}
              />
            </button>

            {productsOpen && (
              <ProductsLedgerSheet
                allProductsLabel={t("navigation.allProducts")}
                registers={registers}
                totalCount={totalProducts}
                onNavigate={() => setOpenSheet(null)}
              />
            )}
          </div>

          <Link
            href="/products/mini-fw-ai"
            data-nav-key="sectors"
            aria-current={sectorsActive ? "page" : undefined}
            onPointerEnter={() => setHoveredKey("sectors")}
            onFocus={() => setHoveredKey("sectors")}
            onBlur={() => setHoveredKey(null)}
            className={cn(
              "group/nav flex h-11 min-w-11 items-center justify-center px-1.5 text-nav transition-colors motion-reduce:transition-none",
              linkFocus,
              sectorsActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            <NavLabel>{t("navigation.sectors")}</NavLabel>
          </Link>

          <div
            className="relative flex h-full items-center"
            ref={doctrineOpen ? openDropdown : undefined}
            onPointerEnter={(event) => {
              setHoveredKey("doctrine");
              if (event.pointerType === "mouse" && !doctrineOpen) setOpenSheet("doctrine-hover");
            }}
            onPointerLeave={leaveDropdown}
            onBlur={blurDropdown}
          >
            <button
              type="button"
              data-nav-key="doctrine"
              aria-expanded={doctrineOpen}
              aria-controls="doctrine-ledger-sheet"
              onFocus={() => setHoveredKey("doctrine")}
              onBlur={() => setHoveredKey(null)}
              onClick={() => setOpenSheet(openSheet === "doctrine" ? null : "doctrine")}
              className={cn(
                "group/nav flex h-11 min-w-11 items-center justify-center gap-1 px-1.5 text-nav transition-colors motion-reduce:transition-none",
                linkFocus,
                doctrineActive || doctrineOpen
                  ? "text-sy-ink"
                  : "text-sy-muted hover:text-sy-ink"
              )}
            >
              <NavLabel>{t("navigation.aiDoctrine")}</NavLabel>
              <ChevronDown
                aria-hidden
                className={cn(
                  "h-3 w-3 text-sy-accent transition-transform duration-[var(--dur-state)] motion-reduce:transition-none",
                  doctrineOpen && "rotate-180"
                )}
              />
            </button>

            {doctrineOpen && (
              <DoctrineLedgerSheet
                overviewLabel={t("navigation.aiDoctrine")}
                links={doctrineLinks}
                pathname={pathname}
                onNavigate={() => setOpenSheet(null)}
              />
            )}
          </div>

          <Link
            href="/about"
            data-nav-key="about"
            aria-current={aboutActive ? "page" : undefined}
            onPointerEnter={() => setHoveredKey("about")}
            onFocus={() => setHoveredKey("about")}
            onBlur={() => setHoveredKey(null)}
            className={cn(
              "group/nav flex h-11 min-w-11 items-center justify-center px-1.5 text-nav transition-colors motion-reduce:transition-none",
              linkFocus,
              aboutActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            <NavLabel>{t("navigation.about")}</NavLabel>
          </Link>
        </nav>

        <div className="flex items-center justify-self-end gap-2 xl:gap-3">
          <div className="hidden items-center gap-1 lg:flex xl:gap-3">
            <LocaleSwitch />
            <CartLink />
            <UserMenu />
            <Button asChild className="px-3 min-[1440px]:px-6">
              <Link href={DEMO_HREF}>{t("navigation.requestDemo")}</Link>
            </Button>
          </div>

          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-label={t("navigation.menu")}
            aria-expanded={mobileOpen}
            aria-haspopup="dialog"
            aria-controls="navbar-mobile"
            onClick={(event) => {
              event.currentTarget.focus();
              setMobileOpen(true);
            }}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <MobileMenuDialog
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        registers={registers}
        totalProducts={totalProducts}
        doctrineLinks={doctrineLinks}
        productsActive={productsActive}
        sectorsActive={sectorsActive}
        doctrineActive={doctrineActive}
        aboutActive={aboutActive}
        pathname={pathname}
      />
    </header>
  );
}
