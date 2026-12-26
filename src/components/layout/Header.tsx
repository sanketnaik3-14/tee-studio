"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/components/cart/CartProvider";
import { SearchModal } from "@/components/layout/SearchModal";
import {
  SUBJECT_HUB_NAV,
  type SubjectHubNavItem,
} from "@/lib/catalog-types";

export function Header() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isHubActive = (hub: SubjectHubNavItem) => {
    if (pathname === hub.href) return true;
    return hub.childSlugs.some((slug) => pathname === `/collections/${slug}`);
  };

  const isAllThemesActive = pathname === "/collections";

  return (
    <>
      <header className="sticky top-0 z-30 bg-surface border-b border-border">
        <div className="mx-auto max-w-studio px-4 lg:px-6 flex items-center justify-between gap-4 lg:gap-6 py-4">
          {/* Left: Mobile Menu Button + Serif Wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-sm text-on-surface hover:text-tertiary hover:bg-surface-alt transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <Link
              href="/"
              className="font-headline text-headline-md text-on-surface hover:text-tertiary transition-colors duration-state-change ease-state-change shrink-0"
            >
              Field &amp; Press
            </Link>
          </div>

          {/* Center: 7 Top-Level Subject Hubs + All Themes */}
          <nav
            aria-label="Primary Collections"
            className="hidden lg:flex items-center gap-5 xl:gap-6"
          >
            {SUBJECT_HUB_NAV.map((hub) => {
              const active = isHubActive(hub);
              return (
                <Link
                  key={hub.slug}
                  href={hub.href}
                  aria-current={active ? "page" : undefined}
                  className={`font-body text-body-sm transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? "font-semibold text-tertiary"
                      : "text-on-surface hover:text-tertiary"
                  }`}
                >
                  {hub.label}
                </Link>
              );
            })}
            <Link
              href="/collections"
              aria-current={isAllThemesActive ? "page" : undefined}
              className={`font-body text-body-sm transition-colors duration-state-change whitespace-nowrap ${
                isAllThemesActive
                  ? "font-semibold text-tertiary"
                  : pathname === "/"
                  ? "font-semibold text-on-surface hover:text-tertiary"
                  : "text-on-surface hover:text-tertiary"
              }`}
            >
              All Themes
            </Link>
          </nav>

          {/* Right: Instant Search + Shopping Bag */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open instant search"
              aria-expanded={searchOpen}
              className="inline-flex items-center justify-center w-10 h-10 rounded-sm text-on-surface hover:text-tertiary hover:bg-surface-alt transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag with ${itemCount} ${
                itemCount === 1 ? "item" : "items"
              }`}
              className="relative inline-flex items-center justify-center gap-1 px-2 h-10 rounded-sm text-on-surface hover:text-tertiary hover:bg-surface-alt transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-label-sm tabular-nums bg-primary text-on-primary px-1.5 py-0.5 rounded-full leading-none">
                {itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="left"
          className="w-4/5 max-w-xs bg-surface border-r border-border p-0 gap-0 flex flex-col"
        >
          <SheetHeader className="border-b border-border px-6 py-4">
            <SheetTitle className="font-headline text-headline-md text-on-surface">
              Field &amp; Press
            </SheetTitle>
            <SheetDescription className="font-label text-label-sm uppercase text-on-surface-muted">
              Browse Subject Hubs
            </SheetDescription>
          </SheetHeader>

          <nav aria-label="Mobile Collections" className="flex flex-col p-4 gap-1">
            {SUBJECT_HUB_NAV.map((hub) => {
              const active = isHubActive(hub);
              return (
                <Link
                  key={hub.slug}
                  href={hub.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-sm px-3 py-2.5 font-body text-body-md transition-colors duration-state-change ${
                    active
                      ? "bg-surface-alt font-semibold text-tertiary"
                      : "text-on-surface hover:bg-surface-alt hover:text-tertiary"
                  }`}
                >
                  {hub.label}
                </Link>
              );
            })}
            <Link
              href="/collections"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-sm px-3 py-2.5 font-body text-body-md transition-colors duration-state-change ${
                isAllThemesActive
                  ? "bg-surface-alt font-semibold text-tertiary"
                  : "font-semibold text-on-surface hover:bg-surface-alt hover:text-tertiary"
              }`}
            >
              All Themes
            </Link>
          </nav>

          <div className="mt-auto border-t border-border bg-surface-alt p-4 flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              Flagship Exhibitions
            </span>
            <Link
              href="/collections/bookish-shirts"
              onClick={() => setMobileMenuOpen(false)}
              className="font-body text-body-sm text-on-surface hover:text-tertiary"
            >
              Bookish Shirts (14)
            </Link>
            <Link
              href="/collections/western-graphic-tees"
              onClick={() => setMobileMenuOpen(false)}
              className="font-body text-body-sm text-on-surface hover:text-tertiary"
            >
              Western Graphic Tees (12)
            </Link>
            <Link
              href="/collections/mothman-shirts"
              onClick={() => setMobileMenuOpen(false)}
              className="font-body text-body-sm text-on-surface hover:text-tertiary"
            >
              Mothman &amp; Cryptids (10)
            </Link>
          </div>
        </SheetContent>
      </Sheet>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
