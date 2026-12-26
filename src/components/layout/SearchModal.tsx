"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { formatPrice, type SearchResponse } from "@/lib/catalog-types";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const POPULAR_THEMES = [
  {
    href: "/collections/bookish-shirts",
    label: "Bookish Shirts · 14 Designs",
  },
  {
    href: "/collections/western-graphic-tees",
    label: "Western Graphic Tees · 12 Designs",
  },
  {
    href: "/collections/mothman-shirts",
    label: "Mothman & Cryptids · 10 Designs",
  },
];

const EMPTY_RESULTS: SearchResponse = {
  collections: [],
  products: [],
};

export function SearchModal({ open, onClose }: SearchModalProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResponse>(EMPTY_RESULTS);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as SearchResponse;
          setResults(data);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults(EMPTY_RESULTS);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, query.trim() ? 150 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="studio-search-title"
      className="studio-dialog m-0 mx-auto mt-10 sm:mt-16 w-11/12 max-w-2xl rounded-md border border-border bg-surface-card p-0 text-on-surface shadow-lg"
    >
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="studio-search-title"
            className="font-label text-label-sm uppercase text-on-surface-muted"
          >
            Search Field &amp; Press Editions
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-on-surface-muted transition-colors duration-state-change hover:bg-surface-alt hover:text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center rounded-sm border border-border bg-surface transition-colors duration-state-change focus-within:border-primary"
        >
          <Search
            className="ml-3 h-4 w-4 shrink-0 text-on-surface-muted"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="studio-search-input"
            name="q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search Field & Press prints"
            placeholder="Search 100+ niche themes (e.g. Bookish, Mothman, Rodeo)..."
            className="w-full border-none bg-transparent px-3 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:ring-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="mr-2 rounded-sm px-2 py-1 font-label text-label-sm uppercase text-on-surface-muted hover:text-tertiary"
            >
              Clear
            </button>
          )}
        </form>

        {/* Popular Themes Quick Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Popular:
          </span>
          {POPULAR_THEMES.map((theme) => (
            <Link
              key={theme.href}
              href={theme.href}
              onClick={onClose}
              className="rounded-sm bg-surface-alt px-2 py-1 font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-tertiary"
            >
              {theme.label}
            </Link>
          ))}
        </div>

        {/* Live Server Search Results */}
        <div
          aria-live="polite"
          className="max-h-96 overflow-y-auto border-t border-border pt-4 flex flex-col gap-5"
        >
          {results.collections.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Collections
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.collections.map((col) => (
                  <Link
                    key={col.id}
                    href={`/collections/${col.slug}`}
                    onClick={onClose}
                    className="group flex items-center justify-between gap-3 rounded-sm border border-border bg-surface p-2 transition-colors duration-state-change hover:border-primary"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-sm border border-border bg-surface-alt">
                        <Image
                          src={col.heroImage}
                          alt={col.heroAlt}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-body text-body-sm font-semibold text-on-surface group-hover:text-tertiary">
                          {col.name}
                        </p>
                        <p className="truncate font-body text-body-sm text-on-surface-muted">
                          {col.tagline}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-on-surface-muted group-hover:text-tertiary"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {results.products.length > 0 ? (
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                {query.trim() ? "Matching Editions" : "Featured Editions"}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.products.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={onClose}
                    className="group flex items-center gap-3 rounded-sm border border-border bg-surface p-2 transition-colors duration-state-change hover:border-primary"
                  >
                    <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-sm border border-border bg-surface-alt">
                      <Image
                        src={product.primaryImage}
                        alt={product.primaryImageAlt}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-body-sm font-semibold text-on-surface group-hover:text-tertiary">
                        {product.title}
                      </p>
                      <p className="font-body text-body-sm tabular-nums text-on-surface-muted">
                        {formatPrice(product.priceCents)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : isLoading ? (
            <p className="py-6 text-center font-body text-body-sm text-on-surface-muted">
              Searching studio archive...
            </p>
          ) : (
            <p className="py-6 text-center font-body text-body-sm text-on-surface-muted">
              No editions matched &ldquo;{query}&rdquo;. Try searching Bookish,
              Mothman, or Rodeo.
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
