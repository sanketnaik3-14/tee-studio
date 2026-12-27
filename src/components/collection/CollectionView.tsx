"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ProductCard } from "@/components/collection/ProductCard";
import { CollectionDirectoryCardView } from "@/components/collection/CollectionDirectoryCardView";
import {
  CollectionFilters,
  type CollectionFacetCounts,
} from "@/components/collection/CollectionFilters";
import { CollectionFaq } from "@/components/collection/CollectionFaq";
import {
  ART_STYLE_OPTIONS,
  BLANK_FIT_OPTIONS,
  COLLECTION_FILTER_COLORS,
  COLOR_SWATCHES,
  DEFAULT_COLLECTION_FAQS,
  DESIGN_FORMAT_OPTIONS,
  MOOD_OPTIONS,
  type ArtStyle,
  type BlankFit,
  type CollectionDirectoryCard,
  type CollectionRecord,
  type DesignFormat,
  type Mood,
  type ProductRecord,
  type ShirtColorFamily,
} from "@/lib/catalog-types";

type SortOption = "featured" | "newest" | "price-asc" | "price-desc";
type FilterFacetKey =
  | "category"
  | "subtheme"
  | "color"
  | "format"
  | "style"
  | "mood"
  | "fit";

const PAGE_SIZE = 24;

interface CollectionViewProps {
  collection: CollectionRecord;
  parentCollection?: CollectionRecord;
  childCollectionCards?: CollectionDirectoryCard[];
  categories?: CollectionRecord[];
  siblingCollections: CollectionRecord[];
  products: ProductRecord[];
  compactHeader?: boolean;
  isCategoryPage?: boolean;
}

function parseListParam<T extends string>(
  params: URLSearchParams,
  key: string,
  allowed: readonly T[]
): T[] {
  const raw = params.get(key);
  if (!raw) return [];
  const allowedSet = new Set<string>(allowed);
  return raw
    .split(",")
    .map((v) => v.trim())
    .filter((v): v is T => allowedSet.has(v));
}

export function CollectionView({
  collection,
  parentCollection,
  childCollectionCards,
  categories,
  siblingCollections,
  products,
  compactHeader = false,
  isCategoryPage = false,
}: CollectionViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const [paginationState, setPaginationState] = React.useState<{
    key: string;
    count: number;
  }>({ key: paramsKey, count: PAGE_SIZE });

  const visibleCount =
    paginationState.key === paramsKey ? paginationState.count : PAGE_SIZE;

  const faqs = collection.faqs ?? DEFAULT_COLLECTION_FAQS;

  // Derive filter state strictly from URL search params
  const activeSubTheme = searchParams.get("subtheme") ?? "all";
  const selectedCategories = React.useMemo(
    () =>
      categories && categories.length > 0
        ? parseListParam<string>(
            searchParams,
            "category",
            categories.map((c) => c.slug)
          )
        : [],
    [searchParams, categories]
  );
  const selectedColors = React.useMemo(
    () =>
      parseListParam<ShirtColorFamily>(
        searchParams,
        "color",
        Object.keys(COLOR_SWATCHES) as ShirtColorFamily[]
      ),
    [searchParams]
  );
  const selectedFormats = React.useMemo(
    () =>
      parseListParam<DesignFormat>(
        searchParams,
        "format",
        DESIGN_FORMAT_OPTIONS.map((o) => o.value)
      ),
    [searchParams]
  );
  const selectedStyles = React.useMemo(
    () =>
      parseListParam<ArtStyle>(
        searchParams,
        "style",
        ART_STYLE_OPTIONS.map((o) => o.value)
      ),
    [searchParams]
  );
  const selectedMoods = React.useMemo(
    () =>
      parseListParam<Mood>(
        searchParams,
        "mood",
        MOOD_OPTIONS.map((o) => o.value)
      ),
    [searchParams]
  );
  const selectedFits = React.useMemo(
    () =>
      parseListParam<BlankFit>(
        searchParams,
        "fit",
        BLANK_FIT_OPTIONS.map((o) => o.value)
      ),
    [searchParams]
  );
  const sortBy = (searchParams.get("sort") as SortOption) || "featured";

  const updateParams = React.useCallback(
    (mutate: (next: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams.toString());
      mutate(next);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const toggleMultiParam = React.useCallback(
    (key: string, value: string, current: string[]) => {
      updateParams((next) => {
        const exists = current.includes(value);
        const updated = exists
          ? current.filter((v) => v !== value)
          : [...current, value];
        if (updated.length === 0) {
          next.delete(key);
        } else {
          next.set(key, updated.join(","));
        }
      });
    },
    [updateParams]
  );

  const setSubTheme = React.useCallback(
    (slug: string) => {
      updateParams((next) => {
        if (slug === "all") {
          next.delete("subtheme");
        } else {
          next.set("subtheme", slug);
        }
      });
    },
    [updateParams]
  );

  const setSortBy = React.useCallback(
    (nextSort: SortOption) => {
      updateParams((next) => {
        if (nextSort === "featured") {
          next.delete("sort");
        } else {
          next.set("sort", nextSort);
        }
      });
    },
    [updateParams]
  );

  const clearAllFilters = React.useCallback(() => {
    updateParams((next) => {
      next.delete("category");
      next.delete("subtheme");
      next.delete("color");
      next.delete("format");
      next.delete("style");
      next.delete("mood");
      next.delete("fit");
    });
  }, [updateParams]);

  // Filter predicate supporting excluding one facet group for live cross-facet counts
  const matchesFilters = React.useCallback(
    (product: ProductRecord, excludeFacet?: FilterFacetKey) => {
      if (
        excludeFacet !== "category" &&
        selectedCategories.length > 0 &&
        !selectedCategories.some((slug) => product.categorySlugs.includes(slug))
      ) {
        return false;
      }
      if (
        excludeFacet !== "subtheme" &&
        activeSubTheme !== "all" &&
        product.subThemeSlug !== activeSubTheme
      ) {
        return false;
      }
      if (
        excludeFacet !== "color" &&
        selectedColors.length > 0 &&
        !selectedColors.some((c) => product.colors.includes(c))
      ) {
        return false;
      }
      if (
        excludeFacet !== "format" &&
        selectedFormats.length > 0 &&
        !selectedFormats.includes(product.designFormat)
      ) {
        return false;
      }
      if (
        excludeFacet !== "style" &&
        selectedStyles.length > 0 &&
        !selectedStyles.includes(product.artStyle)
      ) {
        return false;
      }
      if (
        excludeFacet !== "mood" &&
        selectedMoods.length > 0 &&
        !selectedMoods.some((m) => product.moods.includes(m))
      ) {
        return false;
      }
      if (
        excludeFacet !== "fit" &&
        selectedFits.length > 0 &&
        !selectedFits.includes(product.blankFit)
      ) {
        return false;
      }
      return true;
    },
    [
      selectedCategories,
      activeSubTheme,
      selectedColors,
      selectedFormats,
      selectedStyles,
      selectedMoods,
      selectedFits,
    ]
  );

  const filteredProducts = React.useMemo(() => {
    const list = products.filter((p) => matchesFilters(p));
    switch (sortBy) {
      case "newest":
        return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      case "price-asc":
        return [...list].sort((a, b) => a.priceCents - b.priceCents);
      case "price-desc":
        return [...list].sort((a, b) => b.priceCents - a.priceCents);
      default:
        return [...list].sort((a, b) => a.featuredRank - b.featuredRank);
    }
  }, [products, matchesFilters, sortBy]);

  // Live cross-facet counts (each dimension respects all active filters in OTHER dimensions)
  const facetCounts = React.useMemo<CollectionFacetCounts>(() => {
    const categoryPool = products.filter((p) => matchesFilters(p, "category"));
    const subThemePool = products.filter((p) => matchesFilters(p, "subtheme"));
    const colorPool = products.filter((p) => matchesFilters(p, "color"));
    const formatPool = products.filter((p) => matchesFilters(p, "format"));
    const stylePool = products.filter((p) => matchesFilters(p, "style"));
    const moodPool = products.filter((p) => matchesFilters(p, "mood"));
    const fitPool = products.filter((p) => matchesFilters(p, "fit"));

    const categoryCounts: Record<string, number> = {};
    if (categories) {
      for (const cat of categories) {
        categoryCounts[cat.slug] = categoryPool.filter((p) =>
          p.categorySlugs.includes(cat.slug)
        ).length;
      }
    }

    const colors: Record<string, number> = {};
    for (const c of COLLECTION_FILTER_COLORS) {
      colors[c] = colorPool.filter((p) => p.colors.includes(c)).length;
    }

    const formats: Record<string, number> = {};
    for (const opt of DESIGN_FORMAT_OPTIONS) {
      formats[opt.value] = formatPool.filter(
        (p) => p.designFormat === opt.value
      ).length;
    }

    const styles: Record<string, number> = {};
    for (const opt of ART_STYLE_OPTIONS) {
      styles[opt.value] = stylePool.filter(
        (p) => p.artStyle === opt.value
      ).length;
    }

    const moods: Record<string, number> = {};
    for (const opt of MOOD_OPTIONS) {
      moods[opt.value] = moodPool.filter((p) =>
        p.moods.includes(opt.value)
      ).length;
    }

    const fits: Record<string, number> = {};
    for (const opt of BLANK_FIT_OPTIONS) {
      fits[opt.value] = fitPool.filter((p) => p.blankFit === opt.value).length;
    }

    const subThemes: Record<string, number> = { all: subThemePool.length };
    if (collection.subThemes) {
      for (const st of collection.subThemes) {
        if (st.slug !== "all") {
          subThemes[st.slug] = subThemePool.filter(
            (p) => p.subThemeSlug === st.slug
          ).length;
        }
      }
    }

    return {
      categories: categoryCounts,
      colors,
      formats,
      styles,
      moods,
      fits,
      subThemes,
    };
  }, [products, matchesFilters, collection.subThemes, categories]);

  // Active dismissible filter pills
  const activePills = React.useMemo(() => {
    const pills: { id: string; label: string; onRemove: () => void }[] = [];

    if (categories) {
      for (const catSlug of selectedCategories) {
        const cat = categories.find((c) => c.slug === catSlug);
        pills.push({
          id: `category-${catSlug}`,
          label: `Category: ${cat?.navLabel ?? cat?.name ?? catSlug}`,
          onRemove: () =>
            toggleMultiParam("category", catSlug, selectedCategories),
        });
      }
    }

    if (activeSubTheme !== "all" && collection.subThemes) {
      const sub = collection.subThemes.find((s) => s.slug === activeSubTheme);
      if (sub) {
        pills.push({
          id: `subtheme-${sub.slug}`,
          label: `Theme: ${sub.label}`,
          onRemove: () => setSubTheme("all"),
        });
      }
    }

    for (const c of selectedColors) {
      const meta = COLOR_SWATCHES[c];
      pills.push({
        id: `color-${c}`,
        label: `Color: ${meta?.label ?? c}`,
        onRemove: () => toggleMultiParam("color", c, selectedColors),
      });
    }

    for (const f of selectedFormats) {
      const opt = DESIGN_FORMAT_OPTIONS.find((o) => o.value === f);
      pills.push({
        id: `format-${f}`,
        label: `Format: ${opt?.label ?? f}`,
        onRemove: () => toggleMultiParam("format", f, selectedFormats),
      });
    }

    for (const s of selectedStyles) {
      const opt = ART_STYLE_OPTIONS.find((o) => o.value === s);
      pills.push({
        id: `style-${s}`,
        label: `Style: ${opt?.label ?? s}`,
        onRemove: () => toggleMultiParam("style", s, selectedStyles),
      });
    }

    for (const m of selectedMoods) {
      const opt = MOOD_OPTIONS.find((o) => o.value === m);
      pills.push({
        id: `mood-${m}`,
        label: `Mood: ${opt?.shortLabel ?? m}`,
        onRemove: () => toggleMultiParam("mood", m, selectedMoods),
      });
    }

    for (const fit of selectedFits) {
      const opt = BLANK_FIT_OPTIONS.find((o) => o.value === fit);
      pills.push({
        id: `fit-${fit}`,
        label: `Fit: ${opt?.label ?? fit}`,
        onRemove: () => toggleMultiParam("fit", fit, selectedFits),
      });
    }

    return pills;
  }, [
    activeSubTheme,
    categories,
    selectedCategories,
    collection.subThemes,
    selectedColors,
    selectedFormats,
    selectedStyles,
    selectedMoods,
    selectedFits,
    setSubTheme,
    toggleMultiParam,
  ]);

  const filterPanelProps = {
    categories,
    selectedCategories,
    selectedColors,
    selectedFormats,
    selectedStyles,
    selectedMoods,
    selectedFits,
    facetCounts,
    onToggleCategory: (v: string) =>
      toggleMultiParam("category", v, selectedCategories),
    onToggleColor: (v: ShirtColorFamily) =>
      toggleMultiParam("color", v, selectedColors),
    onToggleFormat: (v: DesignFormat) =>
      toggleMultiParam("format", v, selectedFormats),
    onToggleStyle: (v: ArtStyle) =>
      toggleMultiParam("style", v, selectedStyles),
    onToggleMood: (v: Mood) => toggleMultiParam("mood", v, selectedMoods),
    onToggleFit: (v: BlankFit) => toggleMultiParam("fit", v, selectedFits),
  };

  const paginatedProducts = filteredProducts.slice(0, visibleCount);
  const hasMoreProducts = filteredProducts.length > paginatedProducts.length;

  return (
    <>
      {/* Breadcrumb & Collection Header */}
      <section className="border-b border-border bg-surface">
        <div
          className={`mx-auto max-w-studio px-4 lg:px-6 flex flex-col ${
            compactHeader ? "pt-6 pb-6 gap-3" : "pt-6 pb-10 gap-6"
          }`}
        >
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1 font-label text-label-sm uppercase text-on-surface-muted"
          >
            <Link
              href="/"
              className="hover:text-tertiary transition-colors duration-state-change"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            {isCategoryPage ? (
              <>
                <Link
                  href="/categories"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Categories
                </Link>
                <span aria-hidden="true">/</span>
              </>
            ) : parentCollection ? (
              <>
                <Link
                  href="/categories"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Categories
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/categories/${parentCollection.slug}`}
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  {parentCollection.name}
                </Link>
                <span aria-hidden="true">/</span>
              </>
            ) : (
              collection.slug !== "all" && (
                <>
                  <Link
                    href="/collections"
                    className="hover:text-tertiary transition-colors duration-state-change"
                  >
                    Collections
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )
            )}
            <span className="text-on-surface" aria-current="page">
              {collection.name}
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
                {collection.name}
              </h1>
              <span className="font-label text-label-md uppercase text-on-surface-muted tabular-nums">
                ({products.length} {products.length === 1 ? "design" : "designs"})
              </span>
            </div>
            {!compactHeader ? (
              <p className="font-body text-body-md sm:text-body-lg text-on-surface-muted text-pretty">
                {collection.description}
              </p>
            ) : (
              <p className="font-body text-body-md text-on-surface-muted text-pretty">
                {collection.tagline}
              </p>
            )}
          </div>

          {/* Level 2 Child Collections Strip on Parent Category Pages */}
          {childCollectionCards && childCollectionCards.length > 0 ? (
            <div
              className="flex flex-col gap-4 pt-4 border-t border-border"
              role="region"
              aria-label={`Collections in ${collection.name}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Collections in {collection.name}
                </h2>
                <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
                  {childCollectionCards.length}{" "}
                  {childCollectionCards.length === 1
                    ? "Collection"
                    : "Collections"}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {childCollectionCards.map((card) => (
                  <CollectionDirectoryCardView key={card.id} card={card} />
                ))}
              </div>
            </div>
          ) : (
            isCategoryPage && (
              <p className="rounded-sm border border-border bg-surface-alt px-4 py-3 font-body text-body-sm text-on-surface-muted">
                Dedicated themed collections for {collection.name} are in
                progress — browse all current {collection.name} tees below.
              </p>
            )
          )}

          {/* Visual Sub-Theme Strip */}
          {collection.subThemes && collection.subThemes.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-3 pt-1"
              role="region"
              aria-label={`Sub-themes in ${collection.name}`}
            >
              {collection.subThemes.map((sub) => {
                const pressed = activeSubTheme === sub.slug;
                const count = facetCounts.subThemes[sub.slug] ?? 0;
                const disabled = count === 0 && !pressed;
                return (
                  <button
                    key={sub.slug}
                    type="button"
                    aria-pressed={pressed}
                    disabled={disabled}
                    onClick={() => setSubTheme(sub.slug)}
                    className={`inline-flex items-center gap-2 pr-4 p-1 rounded-sm border transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed ${
                      pressed
                        ? "border-primary bg-primary text-on-primary"
                        : "border-border bg-surface-card text-on-surface hover:border-primary"
                    }`}
                  >
                    <span className="relative w-10 h-10 rounded-sm overflow-hidden shrink-0 bg-surface-alt">
                      <Image
                        src={sub.thumbnail}
                        alt={sub.thumbnailAlt}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                    <span className="font-label text-label-md whitespace-nowrap">
                      {sub.label}{" "}
                      <span
                        className={`tabular-nums ${
                          pressed ? "opacity-80" : "text-on-surface-muted"
                        }`}
                      >
                        ({count})
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Main 2-Column Catalog Layout */}
      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-8 lg:py-10 flex flex-col gap-6">
          {(isCategoryPage ||
            (childCollectionCards && childCollectionCards.length > 0)) && (
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
              <h2 className="font-headline text-headline-lg text-on-surface">
                All {collection.name} Designs
              </h2>
              <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "Design" : "Designs"}
              </span>
            </div>
          )}
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          {/* Desktop Left Filter Sidebar (260px wide) */}
          <aside
            aria-label="Filter collection"
            className="hidden lg:flex w-sidebar shrink-0 bg-surface-alt border border-border rounded-sm p-6 flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h2 className="font-label text-label-md uppercase text-on-surface">
                Filters
              </h2>
              <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
                {filteredProducts.length} Shown
              </span>
            </div>

            <CollectionFilters {...filterPanelProps} />
          </aside>

          {/* Right Product Catalog Column */}
          <div className="flex-1 w-full flex flex-col gap-6">
            {/* Top Utility Bar (Desktop & Mobile) */}
            <div className="flex flex-col gap-3 pb-4 border-b border-border">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 rounded-sm border border-border bg-surface-card px-3 py-2 font-label text-label-md uppercase text-on-surface hover:border-primary transition-colors duration-state-change"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Filters
                    {activePills.length > 0 ? ` (${activePills.length})` : ""}
                  </span>
                </button>

                {/* Desktop Active Pills Row */}
                <div className="hidden lg:flex flex-wrap items-center gap-2">
                  {activePills.length > 0 ? (
                    <>
                      {activePills.map((pill) => (
                        <span
                          key={pill.id}
                          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-alt text-on-surface border border-border font-label text-label-md"
                        >
                          <span>{pill.label}</span>
                          <button
                            type="button"
                            onClick={pill.onRemove}
                            aria-label={`Remove ${pill.label} filter`}
                            className="inline-flex items-center text-on-surface-muted hover:text-tertiary"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        className="font-body text-body-sm text-on-surface-muted hover:text-tertiary underline underline-offset-4 transition-colors duration-state-change"
                      >
                        Clear all
                      </button>
                    </>
                  ) : (
                    <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                      Showing all {filteredProducts.length} designs
                    </span>
                  )}
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <label
                    htmlFor="collection-sort-select"
                    className="font-label text-label-sm uppercase text-on-surface-muted"
                  >
                    Sort by:
                  </label>
                  <select
                    id="collection-sort-select"
                    name="sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="bg-surface-card border border-border rounded-sm py-1.5 pl-2.5 pr-8 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest Editions</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Mobile Active Dismissible Filter Pills (always visible above grid) */}
              {activePills.length > 0 && (
                <div className="flex lg:hidden flex-wrap items-center gap-2">
                  {activePills.map((pill) => (
                    <span
                      key={pill.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-alt text-on-surface border border-border font-label text-label-sm"
                    >
                      <span>{pill.label}</span>
                      <button
                        type="button"
                        onClick={pill.onRemove}
                        aria-label={`Remove ${pill.label} filter`}
                        className="inline-flex items-center text-on-surface-muted hover:text-tertiary"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="font-body text-body-sm text-on-surface-muted hover:text-tertiary underline underline-offset-4"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {/* Product Card Grid: 2 columns on mobile (390px), 3 columns on desktop (1440px) */}
            {filteredProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 items-stretch">
                  {paginatedProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      priority={index < 3}
                    />
                  ))}
                </div>

                {/* Pagination status & Load More (24 per page) */}
                {(hasMoreProducts || filteredProducts.length > PAGE_SIZE) && (
                  <div className="mt-4 flex flex-col items-center gap-3 border-t border-border pt-6">
                    <p className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
                      Showing 1–{paginatedProducts.length} of{" "}
                      {filteredProducts.length} designs
                    </p>
                    {hasMoreProducts && (
                      <button
                        type="button"
                        onClick={() =>
                          setPaginationState({
                            key: paramsKey,
                            count: visibleCount + PAGE_SIZE,
                          })
                        }
                        className="rounded-sm border border-border bg-surface-card px-6 py-3 font-label text-label-md uppercase tracking-wider text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-surface-alt"
                      >
                        Load More Designs
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-sm border border-border bg-surface-alt px-6 py-12 text-center flex flex-col items-center gap-3">
                <p className="font-headline text-headline-md text-on-surface">
                  No designs match that combination
                </p>
                <p className="font-body text-body-sm text-on-surface-muted max-w-md">
                  Try removing one of your active filters to explore more
                  illustrations in {collection.name}.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-2 rounded-sm bg-primary px-5 py-2.5 font-label text-label-md uppercase tracking-wider text-on-primary hover:bg-tertiary transition-colors duration-state-change"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
        </div>
      </section>

      {/* Mobile Filter Drawer Sheet */}
      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent
          side="left"
          className="w-5/6 max-w-sm bg-surface border-r border-border p-0 gap-0 flex flex-col"
        >
          <SheetHeader className="border-b border-border px-6 py-4">
            <SheetTitle className="font-headline text-headline-md text-on-surface">
              Filter {collection.name}
            </SheetTitle>
            <SheetDescription className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
              {filteredProducts.length} matching designs
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto bg-surface-alt px-6 py-6">
            <CollectionFilters {...filterPanelProps} />
          </div>

          <div className="border-t border-border bg-surface px-6 py-4 flex items-center gap-3">
            {activePills.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="rounded-sm border border-border bg-surface-card px-4 py-3 font-label text-label-md uppercase text-on-surface hover:border-primary"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="flex-1 rounded-sm bg-primary px-4 py-3 font-label text-label-md uppercase tracking-wider text-on-primary hover:bg-tertiary transition-colors duration-state-change"
            >
              Show {filteredProducts.length} Designs
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Below the Grid: Collapsible FAQ & Sibling Collection Strip */}
      <CollectionFaq
        faqs={faqs}
        parentCollection={parentCollection}
        siblingCollections={siblingCollections}
      />
    </>
  );
}
