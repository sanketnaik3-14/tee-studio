import Image from "next/image";
import Link from "next/link";
import { DESIGN_FORMAT_OPTIONS, MOOD_OPTIONS } from "@/lib/catalog-types";
import { getFlagshipCollections } from "@/lib/catalog";

export default async function HomePage() {
  const flagships = await getFlagshipCollections();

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
                  INDEPENDENT PRINT STUDIO · HEAVYWEIGHT 240 GSM COTTON
                </span>

                <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
                  Original Illustrated Tees, Curated by Niche
                </h1>

                <p className="font-body text-body-lg text-on-surface-muted max-w-prose text-pretty">
                  Every edition features small-batch original artwork created
                  with independent illustrators, never stock clip art. Each
                  piece is screen-printed in the US on garment-dyed 240 GSM
                  combed cotton built to soften with every wash.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/collections"
                  className="inline-flex items-center justify-center bg-primary text-on-primary hover:bg-tertiary hover:text-on-tertiary px-6 py-3.5 rounded-sm font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Explore All Themes
                </Link>

                <Link
                  href="/#blank-standard"
                  className="inline-flex items-center justify-center bg-surface-card text-on-surface border border-border hover:border-primary hover:bg-surface-alt px-6 py-3.5 rounded-sm font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Our Fabric Standard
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

      {/* Flagship Collections Section (Curated Exhibitions) */}
      <section id="collections" className="bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Curated Exhibitions
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Flagship Collections
              </h2>
            </div>

            <Link
              href="/collections"
              className="font-label text-label-md uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              Browse 100+ Niche Themes →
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

      {/* Browse by Design Format & Vibe Strip */}
      <section
        aria-label="Browse by Design Format and Vibe"
        className="bg-surface-alt border-y border-border"
      >
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-1 shrink-0">
              <h2 className="font-headline text-headline-md text-on-surface">
                Browse by Format &amp; Vibe
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                Filter across all 100+ niches in one tap.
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
                240 GSM Combed Cotton
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Pre-shrunk relaxed &amp; boxy fits cut from substantial
                garment-dyed jersey.
              </p>
            </div>

            <div className="py-4 md:py-2 md:px-10 flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-tertiary">
                02 · Print Craft
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">
                Transparent US Printing
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Made to order in small runs, with real delivery dates shown
                before checkout.
              </p>
            </div>

            <div className="py-4 md:py-2 md:pl-10 flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-tertiary">
                03 · Fit Guarantee
              </span>
              <h3 className="font-headline text-headline-md text-on-surface">
                30-Day Hassle-Free Exchanges
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                Easy fit swaps with prepaid return labels and zero restocking
                fees.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
