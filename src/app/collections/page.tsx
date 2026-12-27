import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CollectionDirectoryCardView } from "@/components/collection/CollectionDirectoryCardView";
import { formatCategoryCountLabel } from "@/lib/catalog-types";
import {
  getCategoryDirectoryCards,
  getCollectionDirectoryCards,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections & Categories Directory",
  description:
    "Explore Field & Press Studio's visual directory of categories and curated graphic tee collections printed to order in the US on Comfort Colors 1717 cotton.",
  alternates: {
    canonical: "/collections",
  },
};

export default async function CollectionsDirectoryPage() {
  const [categories, collections] = await Promise.all([
    getCategoryDirectoryCards(),
    getCollectionDirectoryCards(),
  ]);

  return (
    <div className="flex-1 bg-surface">
      {/* Directory Header */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-10 flex flex-col gap-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 font-label text-label-sm uppercase text-on-surface-muted"
          >
            <Link
              href="/"
              className="hover:text-tertiary transition-colors duration-state-change"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-on-surface" aria-current="page">
              Collections
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Visual Directory
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
              Curated Collections &amp; Categories
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Explore our catalog by broad subject category or dive straight
              into a focused collection—every tee is printed to order in the US
              on garment-dyed 6.1 oz Comfort Colors 1717 cotton.
            </p>
          </div>
        </div>
      </section>

      {/* Band 1: Browse by Category (7 Visual Category Cards) */}
      <section className="border-b border-border bg-surface-alt">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-tertiary">
                {categories.length} Categories
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Browse by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-label text-label-md uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              Shop All Tees →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-sm border border-border bg-surface-card transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary h-full"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-surface-alt">
                  <Image
                    src={cat.heroImage}
                    alt={cat.heroAlt}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-headline text-headline-md text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                      {cat.navLabel ?? cat.name}
                    </h3>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-muted line-clamp-2">
                    {cat.tagline}
                  </p>
                  <span className="mt-auto pt-2 font-label text-label-sm uppercase text-tertiary tabular-nums">
                    {formatCategoryCountLabel(
                      cat.liveChildCollectionCount,
                      cat.activeProductCount
                    )}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Band 2: Curated Collections Directory (Live Collections with Metadata) */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              {collections.length} Live Collections
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Curated Collections Directory
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {collections.map((card) => (
              <CollectionDirectoryCardView key={card.id} card={card} />
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA to /shop */}
      <section className="bg-surface-alt">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-12 lg:py-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-1 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Direct Catalog
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Prefer to filter every shirt in one grid?
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Jump directly into the full catalog and cross-filter by category,
              garment shade, print format, art style, and vibe.
            </p>
          </div>

          <Link
            href="/shop"
            className="shrink-0 inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary hover:text-on-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Shop All Designs →
          </Link>
        </div>
      </section>
    </div>
  );
}
