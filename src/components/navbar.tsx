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
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";

import { CartLink } from "@/components/add-to-cart-button";
import LocaleSwitch from "@/components/locale-switch";
import { Button } from "@/components/ui/button";
import UserMenu from "@/components/user-menu";
import { DEMO_HREF, doctrineHref } from "@/i18n/locale";
import { Link, usePathname } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

type RegisterEntry = {
  id: string;
  head: string;
  products: { slug: string; spec: string }[];
};

type DoctrineEntry = {
  name: string;
  href: string;
  tag: string;
};

type NavKey = "products" | "sectors" | "doctrine" | "about";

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
  pathname,
  onNavigate,
}: {
  allProductsLabel: string;
  registers: RegisterEntry[];
  totalCount: number;
  pathname: string;
  onNavigate: () => void;
}) {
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
            const href = `/products#${reg.id}`;
            const leadSpec = reg.products[0]?.spec ?? "";
            const isRightCol = index % 2 === 1;
            const hasBottomBorder = index < registers.length - 2;

            return (
              <Link
                key={reg.id}
                href={href}
                onClick={onNavigate}
                className={cn(
                  "group flex min-h-14 flex-col justify-between gap-1 px-5 py-3.5 transition-colors motion-reduce:transition-none hover:bg-sy-wash",
                  isRightCol && "border-l border-sy-hairline",
                  hasBottomBorder && "border-b border-sy-hairline",
                  linkFocus,
                  pathname === href ? "bg-sy-wash/50 text-sy-ink" : "text-sy-ink"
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
  links,
  pathname,
  onNavigate,
}: {
  links: DoctrineEntry[];
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div
      id="navbar-doctrine"
      className="sy-nav-sheet absolute left-0 top-full -mt-px z-50 w-72"
    >
      <div className="divide-y divide-sy-hairline border border-sy-hairline bg-sy-paper">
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

export default function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const locale = useLocale();
  const [openMenu, setOpenMenu] = useState<"products-hover" | "products" | "doctrine" | null>(null);
  const [hoveredKey, setHoveredKey] = useState<NavKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProducts, setMobileProducts] = useState(false);
  const [mobileDoctrine, setMobileDoctrine] = useState(false);

  const mobileDialog = useRef<HTMLDialogElement>(null);
  const openDropdown = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const vernierRef = useRef<HTMLSpanElement>(null);

  const productsOpen = openMenu === "products" || openMenu === "products-hover";
  const doctrineOpen = openMenu === "doctrine";

  const registers = t.raw("productsPage.registers") as RegisterEntry[];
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

  const syncVernier = useCallback(
    (key: NavKey | null) => {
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
    },
    []
  );

  const vernierTargetKey: NavKey | null =
    hoveredKey ?? (productsOpen ? "products" : doctrineOpen ? "doctrine" : activeKey);

  useEffect(() => {
    syncVernier(vernierTargetKey);
  }, [vernierTargetKey, syncVernier, locale]);

  useEffect(() => {
    const onResize = () => syncVernier(vernierTargetKey);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [vernierTargetKey, syncVernier]);

  const closeMobile = () => mobileDialog.current?.close();

  const leaveDropdown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(document.activeElement)) setOpenMenu(null);
  };
  const blurDropdown = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null);
  };

  useEffect(() => {
    const dismiss = () => {
      setOpenMenu(null);
      setHoveredKey(null);
      mobileDialog.current?.close();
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
    if (!openMenu) return;
    const dismissOutside = (event: globalThis.PointerEvent) => {
      if (!openDropdown.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const dropdown = openDropdown.current;
      if (dropdown?.contains(document.activeElement)) {
        dropdown.querySelector<HTMLElement>("button, a")?.focus();
      }
      setOpenMenu(null);
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [openMenu]);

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
              if (event.pointerType === "mouse" && !productsOpen) setOpenMenu("products-hover");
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
              onClick={() => setOpenMenu(openMenu === "products" ? null : "products")}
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
                pathname={pathname}
                onNavigate={() => setOpenMenu(null)}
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
              if (event.pointerType === "mouse") setOpenMenu("doctrine");
            }}
            onPointerLeave={leaveDropdown}
            onBlur={blurDropdown}
          >
            <Link
              href="/ai-doctrine"
              data-nav-key="doctrine"
              aria-current={doctrineActive ? "page" : undefined}
              onFocus={() => setHoveredKey("doctrine")}
              onBlur={() => setHoveredKey(null)}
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
            </Link>

            {doctrineOpen && (
              <DoctrineLedgerSheet
                links={doctrineLinks}
                pathname={pathname}
                onNavigate={() => setOpenMenu(null)}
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
            className="border-sy-hairline lg:hidden"
            aria-label={t("navigation.menu")}
            aria-expanded={mobileOpen}
            aria-haspopup="dialog"
            aria-controls="navbar-mobile"
            onClick={(event) => {
              event.currentTarget.focus();
              mobileDialog.current?.showModal();
              setMobileOpen(true);
            }}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <dialog
        id="navbar-mobile"
        ref={mobileDialog}
        aria-label={t("navigation.menu")}
        data-mobile-sheet-open={mobileOpen}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-sy-bg text-sy-ink open:flex"
        onClose={() => {
          setMobileOpen(false);
          setMobileProducts(false);
          setMobileDoctrine(false);
        }}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-sy-hairline wrap-pad">
          <Link
            href="/"
            className={cn("inline-flex min-h-11 shrink-0 items-center", linkFocus)}
            onClick={closeMobile}
          >
            <Image
              src="/logo-sydeco-horizontal-2x.png"
              alt="Sydeco"
              width={132}
              height={32}
              priority
              className="h-7 w-auto shrink-0 max-w-none min-[375px]:h-8"
            />
          </Link>
          <div className="flex items-center gap-1 min-[375px]:gap-2">
            <CartLink onNavigate={closeMobile} />
            <UserMenu onNavigate={closeMobile} />
            <Button
              variant="outline"
              size="icon"
              className="border-sy-hairline"
              aria-label={t("navigation.closeMenu")}
              onClick={closeMobile}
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
              onClick={closeMobile}
              className={cn(
                "flex min-h-11 items-center justify-between pl-4 pr-1 text-body-s font-medium text-sy-ink hover:bg-sy-wash",
                linkFocus
              )}
            >
              <span>{t("navigation.allProducts")}</span>
              <ArrowRight aria-hidden className="size-4 text-sy-accent" />
            </Link>
            {registers.map((reg) => {
              const href = `/products#${reg.id}`;
              return (
                <Link
                  key={reg.id}
                  href={href}
                  tabIndex={mobileProducts ? undefined : -1}
                  onClick={closeMobile}
                  className={cn(
                    "flex min-h-11 items-center justify-between pl-4 pr-1 text-body-s transition-colors motion-reduce:transition-none hover:bg-sy-wash",
                    linkFocus,
                    pathname === href ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
                  )}
                >
                  <span>{reg.head}</span>
                  <span className="font-mono text-mono-chip tabular-nums text-sy-accent-text">
                    {String(reg.products.length).padStart(2, "0")}
                  </span>
                </Link>
              );
            })}
          </MobileAccordion>

          <Link
            href="/products/mini-fw-ai"
            aria-current={sectorsActive ? "page" : undefined}
            onClick={closeMobile}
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
              onClick={closeMobile}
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
                onClick={closeMobile}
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
            onClick={closeMobile}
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
            <Link href={DEMO_HREF} onClick={closeMobile}>
              {t("navigation.requestDemo")}
            </Link>
          </Button>
        </div>
      </dialog>
    </header>
  );
}
