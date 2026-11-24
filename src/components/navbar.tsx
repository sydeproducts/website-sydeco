"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import { useState, useEffect } from "react";
import Image from "next/image";
import { Menu, X, ChevronDown } from "lucide-react";
import { useTranslations } from 'next-intl';
import LanguageSwitcher from './language-switcher';
import ThemeToggle from './theme-toggle';
import UserMenu from './user-menu';

export default function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProductsDropdownOpen, setIsProductsDropdownOpen] = useState(false);
  const [isAIDropdownOpen, setIsAIDropdownOpen] = useState(false);
  const [isAIDoctrineDropdownOpen, setIsAIDoctrineDropdownOpen] = useState(false);
  const [isMiniDropdownOpen, setIsMiniDropdownOpen] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);

  const navLinks = [
    { name: t('navigation.home'), href: "/" },
    { name: t('navigation.about'), href: "/about" },
    { name: t('navigation.blog'), href: "/blog" },
    { name: t('navigation.services'), href: "/services" },
  ];

  const aiDoctrineLinks = [
    { name: "English Version", href: "/ai-doctrine/foundational-doctrine-constitution-new-intelligences-en" },
    { name: "Version Française", href: "/ai-doctrine/constitution-nouvelles-intelligences-fr" },
  ];

  const productLinks = [
    { name: t('navigation.allProducts'), href: "/products" },
    { name: "All MiniFW-AI", href: "/products/mini-fw-ai" },
    { name: t('products.all-in-one'), href: "/products/all-in-one" },
    { name: t('products.archangel'), href: "/products/archangel" },
    { name: t('products.sydecloud'), href: "/products/sydecloud" },
    { name: t('products.ritapi'), href: "/products/ritapi" },
    { name: "RitAPI V-Sentinel", href: "/products/ritapi-v-sentinel" },
    { name: t('products.legaldocverifier'), href: "/products/legal-doc-verifier" },
    { name: t('products.contractriskanalyzer'), href: "/products/contract-risk-analyzer" },
    { name: t('products.riskipso'), href: "/products/riskipso" },
  ];

  const aiProductLinks = [
    { name: "Sydeco LightML Engine", href: "/products/sydeco-light-machine-learning-engine" },
    { name: "Sydeco Deep Learning Machine", href: "/products/sydeco-deep-learning-machine" },
  ];

  const miniProductLinks = [
    { name: "MiniFW-AI Establishments", href: "/products/mini-fw-ai-establishments" },
    { name: "MiniFW-AI Financial", href: "/products/mini-fw-ai-financial" },
    { name: "MiniFW-AI Government", href: "/products/mini-fw-ai-government" },
    { name: "MiniFW-AI Hospital", href: "/products/mini-fw-ai-hospital" },
    { name: "MiniFW-AI Legal", href: "/products/mini-fw-ai-legal" },
    { name: "MiniFW-AI School", href: "/products/mini-fw-ai-school" },
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMouseEnter = () => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
    setIsProductsDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    const timeout = setTimeout(() => {
      setIsProductsDropdownOpen(false);
      setIsAIDropdownOpen(false);
      setIsMiniDropdownOpen(false);
      setIsAIDoctrineDropdownOpen(false);
    }, 150); // 150ms delay
    setHoverTimeout(timeout);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }
    };
  }, [hoverTimeout]);

  return (
    <nav className="fixed top-11 left-0 right-0 z-50 w-full">
      <div className="container mx-auto px-8 lg:px-16 xl:px-24">
        <div className="relative">
          {/* Glassmorphism background */}
          <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border border-white/20 dark:border-gray-700/50 rounded-2xl shadow-lg"></div>
          
          {/* Content */}
          <div className="relative flex items-center justify-between h-16 px-6">
            {/* Logo */}
            <Link href="/" className="flex items-center group">
              <Image
                src="/logo-sydeco.png"
                alt="Sydeco"
                width={120}
                height={40}
                className="h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
                priority
              />
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href === "/" && pathname === "/");
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={cn(
                      "relative px-3 py-2 text-sm font-medium transition-all duration-200 hover:text-gray-900 dark:hover:text-white drop-shadow-sm",
                      isActive
                        ? "text-gray-900 dark:text-white font-semibold"
                        : "text-gray-700 dark:text-gray-200"
                    )}
                  >
                    {link.name}
                    {isActive && (
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gray-900 dark:bg-white rounded-full"></div>
                    )}
                  </Link>
                );
              })}


              {/* Products Dropdown */}
              <div className="relative"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}>
                <button
                  className={cn(
                    "relative px-3 py-2 text-sm font-medium transition-all duration-200 hover:text-gray-900 dark:hover:text-white drop-shadow-sm flex items-center space-x-1",
                    pathname.startsWith("/products")
                      ? "text-gray-900 dark:text-white font-semibold"
                      : "text-gray-700 dark:text-gray-200"
                  )}
                >
                  <span>Products</span>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform duration-200",
                    isProductsDropdownOpen ? "rotate-180" : ""
                  )} />
                  {pathname.startsWith("/products") && (
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gray-900 dark:bg-white rounded-full"></div>
                  )}
                </button>

                {/* Dropdown Menu */}
                {isProductsDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border border-white/20 dark:border-gray-700/50 rounded-lg shadow-lg overflow-hidden">
                    {/* Product links with AI group after 'All Products' */}
                    {productLinks.map((product, index) => {
                      const isActive = pathname === product.href;
                      const isMiniActive = miniProductLinks.some((mini) => pathname === mini.href);
                      return (
                        <div key={product.name}>
                          <Link
                            href={product.href}
                            className={cn(
                              "block px-4 py-3 text-sm transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
                              isActive
                                ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                                : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                            )}
                          >
                            {product.name}
                          </Link>
                          {product.href === "/products/archangel" && (
                            <>
                              <button
                                type="button"
                                className={cn(
                                  "w-full flex items-center justify-between px-4 py-3 text-sm transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50 border-t border-gray-200/40 dark:border-gray-800/40",
                                  isMiniActive
                                    ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                                    : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                                )}
                                onClick={() => setIsMiniDropdownOpen(!isMiniDropdownOpen)}
                              >
                                <span>MiniFW-AI</span>
                                <ChevronDown className={cn("w-4 h-4 transition-transform", isMiniDropdownOpen ? "rotate-180" : "")} />
                              </button>
                              {isMiniDropdownOpen && (
                                <div className="pb-2">
                                  {miniProductLinks.map((mini) => {
                                    const miniActive = pathname === mini.href;
                                    return (
                                      <Link
                                        key={mini.name}
                                        href={mini.href}
                                        className={cn(
                                          "block px-6 py-2 text-sm transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
                                          miniActive
                                            ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                                            : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                                        )}
                                      >
                                        {mini.name}
                                      </Link>
                                    );
                                  })}
                                </div>
                              )}
                            </>
                          )}
                          {index === 0 && (
                            <>
                              <button
                                type="button"
                                className={cn(
                                  "w-full flex items-center justify-between px-4 py-3 text-sm transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50 border-t border-gray-200/40 dark:border-gray-800/40",
                                  pathname.includes("sydeco-light-machine-learning-engine") || pathname.includes("sydeco-deep-learning-machine")
                                    ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                                    : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                                )}
                                onClick={() => setIsAIDropdownOpen(!isAIDropdownOpen)}
                              >
                                <span>Artificial Intelligence</span>
                                <ChevronDown className={cn("w-4 h-4 transition-transform", isAIDropdownOpen ? "rotate-180" : "")} />
                              </button>
                              {isAIDropdownOpen && (
                                <div className="pb-2">
                                  {aiProductLinks.map((ai) => {
                                    const aiActive = pathname === ai.href;
                                    return (
                                      <Link
                                        key={ai.name}
                                        href={ai.href}
                                        className={cn(
                                          "block px-6 py-2 text-sm transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
                                          aiActive
                                            ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                                            : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                                        )}
                                      >
                                        {ai.name}
                                      </Link>
                                    );
                                  })}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* AI Doctrine Dropdown */}
              <div className="relative"
                onMouseEnter={() => {
                  if (hoverTimeout) {
                    clearTimeout(hoverTimeout);
                    setHoverTimeout(null);
                  }
                  setIsAIDoctrineDropdownOpen(true);
                }}
                onMouseLeave={handleMouseLeave}>
                <button
                  className={cn(
                    "relative px-3 py-2 text-sm font-medium transition-all duration-200 hover:text-gray-900 dark:hover:text-white drop-shadow-sm flex items-center space-x-1",
                    pathname.startsWith("/ai-doctrine")
                      ? "text-gray-900 dark:text-white font-semibold"
                      : "text-gray-700 dark:text-gray-200"
                  )}
                >
                  <span>AI Doctrine</span>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform duration-200",
                    isAIDoctrineDropdownOpen ? "rotate-180" : ""
                  )} />
                  {pathname.startsWith("/ai-doctrine") && (
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gray-900 dark:bg-white rounded-full"></div>
                  )}
                </button>

                {/* AI Doctrine Dropdown Menu */}
                {isAIDoctrineDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border border-white/20 dark:border-gray-700/50 rounded-lg shadow-lg overflow-hidden">
                    {aiDoctrineLinks.map((doc) => {
                      const isActive = pathname === doc.href;
                      return (
                        <Link
                          key={doc.name}
                          href={doc.href}
                          className={cn(
                            "block px-4 py-3 text-sm transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
                            isActive
                              ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                              : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                          )}
                        >
                          {doc.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            {/* Theme Toggle & Language Switcher */}
            <div className="hidden md:flex items-center space-x-2">
              <ThemeToggle />
              <LanguageSwitcher />
              <UserMenu />
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white drop-shadow-sm"
                onClick={toggleMobileMenu}
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed top-28 left-0 right-0 z-40">
          <div className="container mx-auto px-8">
            <div className="relative">
              {/* Glassmorphism background */}
              <div className="absolute inset-0 bg-white/95 backdrop-blur-lg border border-white/20 rounded-2xl shadow-lg dark:bg-gray-900/95 dark:border-gray-700/50"></div>

              {/* Mobile Menu Content */}
              <div className="relative py-6 px-6">
                <nav className="space-y-4">
                  {navLinks.map((link) => {
                    const isActive = pathname === link.href || (link.href === "/" && pathname === "/");
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        className={cn(
                          "block px-4 py-3 text-base font-medium rounded-lg transition-all duration-200 drop-shadow-sm",
                          isActive
                            ? "text-white bg-blue-500 shadow-md font-semibold"
                            : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
                        )}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.name}
                      </Link>
                    );
                  })}

                  {/* Mobile Products Section */}
                  <div className="space-y-2">
                    <button
                      className={cn(
                        "w-full flex items-center justify-between px-4 py-3 text-base font-medium rounded-lg transition-all duration-200 drop-shadow-sm text-left",
                        pathname.startsWith("/products")
                          ? "text-white bg-blue-500 shadow-md font-semibold"
                          : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
                      )}
                      onClick={() => setIsProductsDropdownOpen(!isProductsDropdownOpen)}
                    >
                      <span>{t('navigation.products')}</span>
                      <ChevronDown className={cn(
                        "w-4 h-4 transition-transform duration-200",
                        isProductsDropdownOpen ? "rotate-180" : ""
                      )} />
                    </button>

                    {/* Mobile Products Dropdown */}
                    {isProductsDropdownOpen && (
                      <div className="ml-4 space-y-1">
                        {productLinks.map((product, index) => {
                          const isActive = pathname === product.href;
                          return (
                            <div key={product.name}>
                              <Link
                                href={product.href}
                                className={cn(
                                  "block px-4 py-2 text-sm rounded-lg transition-all duration-200",
                                  isActive
                                    ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/30 dark:hover:bg-gray-800/30"
                                )}
                                onClick={() => setIsMobileMenuOpen(false)}
                              >
                                {product.name}
                              </Link>
                              {product.href === "/products/archangel" && (
                                <MobileMiniDropdown
                                  pathname={pathname}
                                  onNavigate={() => setIsMobileMenuOpen(false)}
                                  miniProductLinks={miniProductLinks}
                                />
                              )}
                              {index === 0 && (
                                <MobileAIDropdown
                                  pathname={pathname}
                                  onNavigate={() => setIsMobileMenuOpen(false)}
                                  aiProductLinks={aiProductLinks}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Mobile AI Doctrine Section */}
                  <div className="space-y-2">
                    <button
                      className={cn(
                        "w-full flex items-center justify-between px-4 py-3 text-base font-medium rounded-lg transition-all duration-200 drop-shadow-sm text-left",
                        pathname.startsWith("/ai-doctrine")
                          ? "text-white bg-blue-500 shadow-md font-semibold"
                          : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
                      )}
                      onClick={() => setIsAIDoctrineDropdownOpen(!isAIDoctrineDropdownOpen)}
                    >
                      <span>AI Doctrine</span>
                      <ChevronDown className={cn(
                        "w-4 h-4 transition-transform duration-200",
                        isAIDoctrineDropdownOpen ? "rotate-180" : ""
                      )} />
                    </button>

                    {/* Mobile AI Doctrine Dropdown */}
                    {isAIDoctrineDropdownOpen && (
                      <div className="ml-4 space-y-1">
                        {aiDoctrineLinks.map((doc) => {
                          const isActive = pathname === doc.href;
                          return (
                            <Link
                              key={doc.name}
                              href={doc.href}
                              className={cn(
                                "block px-4 py-2 text-sm rounded-lg transition-all duration-200",
                                isActive
                                  ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                                  : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/30 dark:hover:bg-gray-800/30"
                              )}
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              {doc.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Mobile Theme & Language Switcher */}
                  <div className="mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/50 flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                      Settings
                    </span>
                    <div className="flex items-center space-x-2">
                      <ThemeToggle />
                      <LanguageSwitcher />
                    </div>
                  </div>

                  {/* Mobile Auth */}
                  <div className="mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                    <UserMenu />
                  </div>
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

function MobileMiniDropdown({
  pathname,
  onNavigate,
  miniProductLinks
}: {
  pathname: string;
  onNavigate: () => void;
  miniProductLinks: { name: string; href: string }[];
}) {
  const [open, setOpen] = useState(false);
  const isMiniActive = miniProductLinks.some((product) => pathname === product.href);

  return (
    <div className="mt-2">
      <button
        className={cn(
          "w-full flex items-center justify-between px-4 py-2 text-sm rounded-lg transition-all duration-200 text-left",
          isMiniActive
            ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
            : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/30 dark:hover:bg-gray-800/30"
        )}
        onClick={() => setOpen(!open)}
      >
        <span>MiniFW-AI</span>
        <ChevronDown className={cn("w-4 h-4 transition-transform", open ? "rotate-180" : "")} />
      </button>
      {open && (
        <div className="ml-4 mt-1 space-y-1">
          {miniProductLinks.map((product) => {
            const isActive = pathname === product.href;
            return (
              <Link
                key={product.name}
                href={product.href}
                className={cn(
                  "block px-4 py-2 text-sm rounded-lg transition-all duration-200",
                  isActive
                    ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/30 dark:hover:bg-gray-800/30"
                )}
                onClick={onNavigate}
              >
                {product.name}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MobileAIDropdown({
  pathname,
  onNavigate,
  aiProductLinks
}: {
  pathname: string;
  onNavigate: () => void;
  aiProductLinks: { name: string; href: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button
        className={cn(
          "w-full flex items-center justify-between px-4 py-2 text-sm rounded-lg transition-all duration-200 text-left",
          pathname.includes("sydeco-light-machine-learning-engine") || pathname.includes("sydeco-deep-learning-machine")
            ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
            : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/30 dark:hover:bg-gray-800/30"
        )}
        onClick={() => setOpen(!open)}
      >
        <span>Artificial Intelligence</span>
        <ChevronDown className={cn("w-4 h-4 transition-transform", open ? "rotate-180" : "")} />
      </button>
      {open && (
        <div className="ml-4 mt-1 space-y-1">
          {aiProductLinks.map((product) => {
            const isActive = pathname === product.href;
            return (
              <Link
                key={product.name}
                href={product.href}
                className={cn(
                  "block px-4 py-2 text-sm rounded-lg transition-all duration-200",
                  isActive
                    ? "text-blue-500 bg-blue-50/50 dark:bg-blue-900/20 font-medium"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/30 dark:hover:bg-gray-800/30"
                )}
                onClick={onNavigate}
              >
                {product.name}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
