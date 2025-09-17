"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, ChevronDown } from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Blog", href: "/blog" },
  { name: "Services", href: "/services" },
];

const productLinks = [
  { name: "All Products", href: "/products" },
  { name: "Archangel", href: "/products/archangel" },
  { name: "Sydecloud", href: "/products/sydecloud" },
  { name: "RitAPI", href: "/products/ritapi" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProductsDropdownOpen, setIsProductsDropdownOpen] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);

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
    <nav className="fixed top-2 left-0 right-0 z-50 w-full">
      <div className="container mx-auto px-8 lg:px-16 xl:px-24">
        <div className="relative">
          {/* Glassmorphism background */}
          <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border border-white/20 dark:border-gray-700/50 rounded-2xl shadow-lg"></div>
          
          {/* Content */}
          <div className="relative flex items-center justify-between h-16 px-6">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2 group">
              {/* <div className="flex items-center justify-center w-8 h-8 bg-orange-400 rounded-lg">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
              </div> */}
              <span className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-orange-500 transition-colors duration-300 drop-shadow-sm">
                Sydeco
              </span>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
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
                  <div className="absolute top-full left-0 mt-1 w-56 bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border border-white/20 dark:border-gray-700/50 rounded-lg shadow-lg overflow-hidden">
                    {productLinks.map((product) => {
                      const isActive = pathname === product.href;
                      return (
                        <Link
                          key={product.name}
                          href={product.href}
                          className={cn(
                            "block px-4 py-3 text-sm transition-all duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50",
                            isActive
                              ? "text-orange-500 bg-orange-50/50 dark:bg-orange-900/20 font-medium"
                              : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white"
                          )}
                        >
                          {product.name}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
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
        <div className="md:hidden fixed top-20 left-0 right-0 z-40">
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
                            ? "text-white bg-orange-500 shadow-md font-semibold"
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
                          ? "text-white bg-orange-500 shadow-md font-semibold"
                          : "text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
                      )}
                      onClick={() => setIsProductsDropdownOpen(!isProductsDropdownOpen)}
                    >
                      <span>Products</span>
                      <ChevronDown className={cn(
                        "w-4 h-4 transition-transform duration-200",
                        isProductsDropdownOpen ? "rotate-180" : ""
                      )} />
                    </button>

                    {/* Mobile Products Dropdown */}
                    {isProductsDropdownOpen && (
                      <div className="ml-4 space-y-1">
                        {productLinks.map((product) => {
                          const isActive = pathname === product.href;
                          return (
                            <Link
                              key={product.name}
                              href={product.href}
                              className={cn(
                                "block px-4 py-2 text-sm rounded-lg transition-all duration-200",
                                isActive
                                  ? "text-orange-500 bg-orange-50/50 dark:bg-orange-900/20 font-medium"
                                  : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100/30 dark:hover:bg-gray-800/30"
                              )}
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              {product.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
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
