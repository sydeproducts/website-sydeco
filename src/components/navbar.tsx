"use client";

import { Fragment, useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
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

type MenuGroup = {
  head?: string;
  links: { name: string; href: string }[];
};

// One renderer for the desktop dropdown and the mobile sheet: the class sets are the
// only difference, so a link change is a one-site edit and the ring comes for free.
function MenuList({
  groups,
  pathname,
  containerClassName,
  itemClassName,
  headClassName = "",
  onNavigate,
}: {
  groups: MenuGroup[];
  pathname: string;
  containerClassName: string;
  itemClassName: string;
  headClassName?: string;
  onNavigate?: () => void;
}) {
  return (
    <div className={containerClassName}>
      {groups.map((group, index) => (
        <Fragment key={group.head ?? index}>
          {group.head && <p className={headClassName}>{group.head}</p>}
          {group.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                itemClassName,
                linkFocus,
                pathname === link.href
                  ? "text-sy-ink"
                  : "text-sy-muted hover:text-sy-ink"
              )}
            >
              {link.name}
            </Link>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

const dropdownItem = "block px-4 py-2 text-nav transition-colors hover:bg-sy-wash";
const dropdownHead =
  "border-t border-sy-hairline px-4 pt-3 pb-1 text-mono-caps uppercase text-sy-muted";
const sheetItem = "block py-2 pl-4 text-body-s transition-colors";
const sheetHead = "pt-3 pl-4 text-mono-caps uppercase text-sy-muted";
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

  const productLinks = [
    { name: t("navigation.allProducts"), href: "/products" },
    { name: t("navigation.allMiniFwAi"), href: "/products/mini-fw-ai" },
    { name: t("products.all-in-one"), href: "/products/all-in-one" },
    { name: t("products.archangel"), href: "/products/archangel" },
    { name: t("products.sydecloud"), href: "/products/sydecloud" },
    { name: t("products.ritapi"), href: "/products/ritapi" },
    { name: t("navigation.ritapiVSentinel"), href: "/products/ritapi-v-sentinel" },
    { name: t("products.legaldocverifier"), href: "/products/legal-doc-verifier" },
    { name: t("products.contractriskanalyzer"), href: "/products/contract-risk-analyzer" },
    { name: t("products.riskipso"), href: "/products/riskipso" },
  ];

  const aiProductLinks = [
    { name: t("navigation.lightmlEngine"), href: "/products/sydeco-light-machine-learning-engine" },
    { name: t("navigation.deepLearningMachine"), href: "/products/sydeco-deep-learning-machine" },
  ];

  const miniProductLinks = [
    { name: t("navigation.miniFwAiGovernment"), href: "/products/mini-fw-ai-government" },
    { name: t("navigation.miniFwAiFinancial"), href: "/products/mini-fw-ai-financial" },
    { name: t("navigation.miniFwAiHospital"), href: "/products/mini-fw-ai-hospital" },
    { name: t("navigation.miniFwAiSchool"), href: "/products/mini-fw-ai-school" },
    { name: t("navigation.miniFwAiLegal"), href: "/products/mini-fw-ai-legal" },
    { name: t("navigation.miniFwAiEstablishments"), href: "/products/mini-fw-ai-establishments" },
  ];

  const doctrineLinks = [
    { name: t("navigation.englishVersion"), href: doctrineHref("en") },
    { name: t("navigation.frenchVersion"), href: doctrineHref("fr") },
  ];

  const productGroups: MenuGroup[] = [
    { links: productLinks },
    { head: t("navigation.artificialIntelligence"), links: aiProductLinks },
    { head: t("navigation.minifwAi"), links: miniProductLinks },
  ];

  const doctrineGroups: MenuGroup[] = [{ links: doctrineLinks }];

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
      <div className="mx-auto grid h-20 max-w-[1440px] grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-sy-hairline wrap-pad xl:gap-6">
        <Link href="/" className={cn("justify-self-start", linkFocus)}>
          <Image
            src="/logo-sydeco-horizontal-2x.png"
            alt="Sydeco"
            width={132}
            height={32}
            priority
            className="h-8 w-auto"
          />
        </Link>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-10">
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
                "flex h-11 items-center gap-1 text-nav transition-colors",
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
                  "h-3 w-3 transition-transform duration-[var(--dur-state)]",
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
                groups={productGroups}
                pathname={pathname}
                containerClassName="max-h-[calc(100vh-7rem)] w-72 overflow-y-auto border border-sy-hairline bg-sy-paper"
                itemClassName={dropdownItem}
                headClassName={dropdownHead}
              />
            </div>
          </div>

          <Link
            href="/products/mini-fw-ai"
            className={cn(
              "flex h-11 items-center text-nav transition-colors",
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
              href={doctrineHref(locale)}
              onFocus={() => setOpenMenu("doctrine")}
              className={cn(
                "flex h-11 items-center text-nav transition-colors",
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
                groups={doctrineGroups}
                pathname={pathname}
                containerClassName="w-64 border border-sy-hairline bg-sy-paper"
                itemClassName={dropdownItem}
              />
            </div>
          </div>

          <Link
            href="/about"
            className={cn(
              "flex h-11 items-center text-nav transition-colors",
              linkFocus,
              aboutActive ? "text-sy-ink" : "text-sy-muted hover:text-sy-ink"
            )}
          >
            {t("navigation.about")}
          </Link>
        </nav>

        <div className="flex items-center justify-self-end gap-8">
          <div className="hidden items-center gap-3 lg:flex xl:gap-6">
            <LocaleSwitch />
            <CartLink />
            <UserMenu />
            <Button asChild>
              <a href={DEMO_HREF}>{t("navigation.requestDemo")}</a>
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
          <Link href="/" className={linkFocus} onClick={closeMobile}>
            <Image
              src="/logo-sydeco-horizontal-2x.png"
              alt="Sydeco"
              width={132}
              height={32}
              className="h-8 w-auto"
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
                  "h-4 w-4 transition-transform duration-[var(--dur-state)]",
                  mobileProducts && "rotate-180"
                )}
              />
            </button>
            {mobileProducts && (
              <MenuList
                groups={productGroups}
                pathname={pathname}
                containerClassName="pb-3"
                itemClassName={sheetItem}
                headClassName={sheetHead}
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
              href={doctrineHref(locale)}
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
              groups={doctrineGroups}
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
            <a href={DEMO_HREF} onClick={closeMobile}>
              {t("navigation.requestDemo")}
            </a>
          </Button>
        </div>
      </dialog>
    </header>
  );
}
