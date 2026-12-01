"use client";

import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import LocaleSwitch from "@/components/locale-switch";
import { CartLink } from "@/components/add-to-cart-button";
import UserMenu from "@/components/user-menu";
import { DEMO_HREF, doctrineHref } from "@/i18n/locale";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

type MenuLink = { name: string; href: string };

// One renderer for the desktop dropdown and the mobile sheet: the class sets are the
// only difference, so a link change is a one-site edit and the ring comes for free.
function MenuList({
  links,
  pathname,
  containerClassName,
  itemClassName,
  onNavigate,
}: {
  links: MenuLink[];
  pathname: string;
  containerClassName: string;
  itemClassName: string;
  onNavigate?: () => void;
}) {
  return (
    <div className={containerClassName}>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          className={cn(
            itemClassName,
            linkFocus,
            pathname === link.href ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
          )}
        >
          {link.name}
        </Link>
      ))}
    </div>
  );
}

const dropdownItem = "flex min-h-11 items-center px-4 py-2 text-nav transition-colors hover:bg-sy-wash";
const sheetItem = "flex min-h-11 items-center py-2 pl-4 text-body-s transition-colors";
// the doctrine rows are spaced by their container, not by their own padding
const sheetDoctrineItem = "block pl-4 text-body-s transition-colors";

export default function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const locale = useLocale();
  const [openMenu, setOpenMenu] = useState<"products-hover" | "products" | "doctrine" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProducts, setMobileProducts] = useState(false);
  const mobileDialog = useRef<HTMLDialogElement>(null);
  const openDropdown = useRef<HTMLDivElement>(null);
  const productsOpen = openMenu === "products" || openMenu === "products-hover";

  const registers = t.raw("productsPage.registers") as { id: string; head: string }[];
  const productLinks = [
    { name: t("navigation.allProducts"), href: "/products" },
    ...registers.map(({ id, head }) => ({ name: head, href: `/products#${id}` })),
  ];

  const doctrineLinks = [
    { name: t("navigation.englishVersion"), href: doctrineHref("en") },
    { name: t("navigation.frenchVersion"), href: doctrineHref("fr") },
  ];

  const sectorsActive = pathname === "/products/mini-fw-ai";
  const productsActive = pathname.startsWith("/products") && !sectorsActive;
  const doctrineActive = pathname.startsWith("/ai-doctrine");
  const aboutActive = pathname.startsWith("/about");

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
      <div className="relative mx-auto grid h-20 max-w-[1440px] grid-cols-[1fr_auto] lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-3 border-b border-sy-hairline wrap-pad xl:gap-6">
        <div
          aria-hidden="true"
          data-scroll-rule
          className="pointer-events-none absolute inset-x-5 -bottom-px h-px origin-left scale-x-0 bg-sy-accent md:inset-x-10 lg:inset-x-16 min-[1440px]:inset-x-[120px]"
        />
        <Link href="/" className={cn("sy-logo-link inline-flex min-h-11 shrink-0 items-center justify-self-start", linkFocus)}>
          <Image
            src="/logo-sydeco-horizontal-2x.png"
            alt="Sydeco"
            width={132}
            height={32}
            priority
            className="h-8 w-auto shrink-0 max-w-none"
          />
        </Link>

        <nav className="hidden items-center gap-3 lg:flex xl:gap-7">
          <div
            className="relative"
            ref={productsOpen ? openDropdown : undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse" && !productsOpen) setOpenMenu("products-hover");
            }}
            onPointerLeave={leaveDropdown}
            onBlur={blurDropdown}
          >
            <button
              type="button"
              aria-expanded={productsOpen}
              aria-controls="navbar-products"
              onClick={() => setOpenMenu(openMenu === "products" ? null : "products")}
              className={cn(
                "sy-nav-rule flex h-11 items-center gap-1 text-nav",
                linkFocus,
                productsActive || productsOpen
                  ? "text-sy-ink"
                  : "text-sy-muted hover:text-sy-ink"
              )}
            >
              {t("navigation.products")}
              <ChevronDown
                aria-hidden
                className={cn(
                  "h-3 w-3 transition-transform duration-[var(--dur-state)] motion-reduce:transition-none",
                  productsOpen && "rotate-180"
                )}
              />
            </button>

            <div
              id="navbar-products"
              className={cn(
                "absolute left-0 top-full z-50 pt-2",
                productsOpen ? "block" : "hidden"
              )}
            >
              <MenuList
                links={productLinks}
                pathname={pathname}
                containerClassName="max-h-[calc(100vh-7rem)] w-72 overflow-y-auto border border-sy-hairline bg-sy-paper"
                itemClassName={dropdownItem}
                onNavigate={() => setOpenMenu(null)}
              />
            </div>
          </div>

          <Link
            href="/products/mini-fw-ai"
            aria-current={sectorsActive ? "page" : undefined}
            className={cn(
              "sy-nav-rule flex h-11 min-w-11 items-center justify-center px-1.5 text-nav",
              linkFocus,
              sectorsActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            {t("navigation.sectors")}
          </Link>

          <div
            className="relative"
            ref={openMenu === "doctrine" ? openDropdown : undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setOpenMenu("doctrine");
            }}
            onPointerLeave={leaveDropdown}
            onBlur={blurDropdown}
          >
            <Link
              href="/ai-doctrine"
              aria-current={doctrineActive ? "page" : undefined}
              onFocus={() => setOpenMenu("doctrine")}
              className={cn(
                "sy-nav-rule flex h-11 min-w-11 items-center justify-center px-1.5 text-nav",
                linkFocus,
                doctrineActive || openMenu === "doctrine"
                  ? "text-sy-ink"
                  : "text-sy-muted hover:text-sy-ink"
              )}
            >
              {t("navigation.aiDoctrine")}
            </Link>

            <div
              className={cn(
                "absolute left-0 top-full z-50 pt-2",
                openMenu === "doctrine" ? "block" : "hidden"
              )}
            >
              <MenuList
                links={doctrineLinks}
                pathname={pathname}
                containerClassName="w-64 border border-sy-hairline bg-sy-paper"
                itemClassName={dropdownItem}
              />
            </div>
          </div>

          <Link
            href="/about"
            aria-current={aboutActive ? "page" : undefined}
            className={cn(
              "sy-nav-rule flex h-11 min-w-11 items-center justify-center px-1.5 text-nav",
              linkFocus,
              aboutActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            {t("navigation.about")}
          </Link>
        </nav>

        <div className="flex items-center justify-self-end gap-4 xl:gap-6">
          <div className="hidden items-center gap-2 lg:flex xl:gap-4">
            <LocaleSwitch />
            <CartLink />
            <UserMenu />
            <Button asChild className="px-4 xl:px-6">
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
        }}
      >
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-sy-hairline wrap-pad">
          <Link href="/" className={cn("inline-flex min-h-11 shrink-0 items-center", linkFocus)} onClick={closeMobile}>
            <Image
              src="/logo-sydeco-horizontal-2x.png"
              alt="Sydeco"
              width={132}
              height={32}
              priority
              className="h-8 w-auto shrink-0 max-w-none"
            />
          </Link>
          <div className="flex items-center gap-3">
            <CartLink />
            <UserMenu />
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

        <div className="flex-1 overflow-y-auto wrap-pad">
          <div className="border-b border-sy-hairline">
            <button
              type="button"
              aria-expanded={mobileProducts}
              onClick={() => setMobileProducts(!mobileProducts)}
              className={cn(
                "flex w-full items-center justify-between py-4 text-left text-title-s transition-colors",
                linkFocus,
                productsActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
              )}
            >
              {t("navigation.products")}
              <ChevronDown
                aria-hidden
                className={cn(
                  "h-4 w-4 transition-transform duration-[var(--dur-state)] motion-reduce:transition-none",
                  mobileProducts && "rotate-180"
                )}
              />
            </button>
            {mobileProducts && (
              <MenuList
                links={productLinks}
                pathname={pathname}
                containerClassName="pb-3"
                itemClassName={sheetItem}
                onNavigate={closeMobile}
              />
            )}
          </div>

          <Link
            href="/products/mini-fw-ai"
            onClick={closeMobile}
            className={cn(
              "block border-b border-sy-hairline py-4 text-title-s transition-colors",
              linkFocus,
              sectorsActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            {t("navigation.sectors")}
          </Link>

          <div className="border-b border-sy-hairline py-4">
            <Link
              href="/ai-doctrine"
              onClick={closeMobile}
              className={cn(
                "block text-title-s transition-colors",
                linkFocus,
                doctrineActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
              )}
            >
              {t("navigation.aiDoctrine")}
            </Link>
            <MenuList
              links={doctrineLinks}
              pathname={pathname}
              containerClassName="mt-2 space-y-2"
              itemClassName={sheetDoctrineItem}
              onNavigate={closeMobile}
            />
          </div>

          <Link
            href="/about"
            onClick={closeMobile}
            className={cn(
              "block border-b border-sy-hairline py-4 text-title-s transition-colors",
              linkFocus,
              aboutActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            {t("navigation.about")}
          </Link>
        </div>

        <div className="shrink-0 space-y-5 border-t border-sy-hairline py-5 wrap-pad">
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
