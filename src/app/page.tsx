import Image from "next/image";
import Link from "next/link";
import { DESIGN_FORMAT_OPTIONS, MOOD_OPTIONS } from "@/lib/catalog-types";
import { getFlagshipCollections, getParentHubs } from "@/lib/catalog";

export default async function HomePage() {
  const [flagships, categories] = await Promise.all([
    getFlagshipCollections(),
    getParentHubs(),
  ]);

  return (
    <>
      {/* Hero Section (Split Editorial Layout) */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Editorial Statement & Actions */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  CURATED PRINT STUDIO · 6.1 OZ GARMENT-DYED US COTTON
                </span>

                <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
                  Original Graphic Tees, Curated by Theme
                </h1>

                <p className="font-body text-body-lg text-on-surface-muted max-w-prose text-pretty">
                  Original studio artwork curated across focused themes—never
                  generic stock clip art. Each tee is printed to order in the US
                  with water-based DTG inks on garment-dyed 6.1 oz (207 GSM)
                  ring-spun US cotton (Comfort Colors 1717).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/collections"
                  className="inline-flex items-center justify-center bg-primary text-on-primary hover:bg-tertiary hover:text-on-tertiary px-6 py-3.5 rounded-sm font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Browse All Collections
                </Link>

                <Link
                  href="/size-guide"
                  className="inline-flex items-center justify-center bg-surface-card text-on-surface border border-border hover:border-primary hover:bg-surface-alt px-6 py-3.5 rounded-sm font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Size &amp; Fabric Guide
                </Link>
              </div>
            </div>

            {/* Right Column: Equal-Height 50/50 Editorial Pair */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4 lg:gap-6 items-start">
              <figure className="flex flex-col gap-1.5">
                <Link
                  href="/products/indie-bookshop-botanical-tee"
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt block group"
                >
                  <Image
                    src="/images/demo/hero-bookshop-forest.webp"
                    alt="Person wearing a forest-green illustrated bookshop graphic tee in warm window light"
                    fill
                    priority
                    sizes="(max-width: 1023px) 48vw, 28vw"
                    className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                  />
                </Link>
                <figcaption className="font-label text-label-sm uppercase text-on-surface-muted">
                  Edition 014 · Bookish Botanical (Forest)
                </figcaption>
              </figure>

              <figure className="flex flex-col gap-1.5">
                <Link
                  href="/products/point-pleasant-mothman-field-guide-tee"
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt block group"
                >
                  <Image
                    src="/images/demo/mothman-pdp-model.webp"
                    alt="Model outdoors near misty pine trees wearing a washed-charcoal heavyweight tee with a cream linocut Mothman field-guide illustration"
                    fill
                    sizes="(max-width: 1023px) 48vw, 28vw"
                    className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                  />
                </Link>
                <figcaption className="font-label text-label-sm uppercase text-on-surface-muted">
                  Edition 001 · Point Pleasant Mothman (Charcoal)
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Shop by Category Strip (Level 1 Categories) */}
      <section
        aria-label="Shop by Category"
        className="border-b border-border bg-surface-alt"
      >
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Shop by Category
                </h2>
                <span className="font-label text-label-sm uppercase text-on-surface-muted">
                  {categories.length} Categories
                </span>
              </div>
              <Link
                href="/collections"
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-tertiary transition-colors duration-state-change"
              >
                Shop All →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/collections/${category.slug}`}
                  className="group flex items-center justify-between gap-2 rounded-sm border border-border bg-surface-card px-3 py-2.5 transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="font-body text-body-sm font-medium text-on-surface group-hover:text-tertiary transition-colors duration-state-change truncate">
                    {category.navLabel ?? category.name}
                  </span>
                  <span className="font-label text-label-sm tabular-nums text-on-surface-muted shrink-0">
                    {category.displayCount ?? 6}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections Section (Level 2 Collections) */}
      <section id="collections" className="bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Curated Collections
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Featured Collections
              </h2>
            </div>

            <Link
              href="/collections"
              className="font-label text-label-md uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              Browse All Collections →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {flagships.map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="group flex flex-col gap-4 bg-surface h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt">
                  <Image
                    src={collection.heroImage}
                    alt={collection.heroAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                  />
                </div>
                <header className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-headline text-headline-md text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                      {collection.name}
                    </h3>
                    <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums shrink-0">
                      {collection.displayCount ?? 6} Original Designs
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    {collection.tagline}
                  </p>
                </header>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Filter by Print Style & Vibe Strip */}
      <section
        aria-label="Filter by Print Style and Vibe"
        className="bg-surface-alt border-y border-border"
      >
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-1 shrink-0">
              <h2 className="font-headline text-headline-md text-on-surface">
                Filter by Print Style &amp; Vibe
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                Filter across every collection in one tap.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-6">
              {/* Format Group */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-sm uppercase text-on-surface-muted mr-1">
                  Format
                </span>
                {DESIGN_FORMAT_OPTIONS.map((opt) => (
                  <Link
                    key={opt.value}
                    href={`/collections?format=${opt.value}`}
                    className="inline-flex items-center px-4 py-2 rounded-full bg-surface-card text-on-surface border border-border hover:border-primary hover:text-tertiary font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>

              <div
                className="hidden sm:block w-px h-6 bg-border"
                aria-hidden="true"
              />

              {/* Mood Group */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-sm uppercase text-on-surface-muted mr-1">
                  Mood
                </span>
                {MOOD_OPTIONS.map((opt) => (
                  <Link
                    key={opt.value}
                    href={`/collections?mood=${opt.value}`}
                    className="inline-flex items-center px-4 py-2 rounded-full bg-surface-card text-on-surface border border-border hover:border-primary hover:text-tertiary font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {opt.shortLabel}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Trust & Craft Section (The Blank Standard) */}
      <section id="blank-standard" className="bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="py-4 md:py-2 md:pr-10 flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-tertiary">
                01 · The Blank Standard
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">
                6.1 oz Garment-Dyed US Cotton
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Comfort Colors 1717 (207 GSM) pre-shrunk ring-spun cotton with a
                relaxed unisex fit and soft broken-in feel.
              </p>
            </div>

            <div className="py-4 md:py-2 md:px-10 flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-tertiary">
                02 · US Print &amp; Dispatch
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">
                Water-Based US DTG Print
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Made to order in the US (2–5 biz days production + 3–5 biz days
                US transit; $4.95 flat or free over $50).
              </p>
            </div>

            <div className="py-4 md:py-2 md:pl-10 flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-tertiary">
                03 · Quality Guarantee
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">
                30-Day Print &amp; Quality Guarantee
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Free replacement or full refund on any misprint, damage, or
                defect within 30 days of delivery.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
