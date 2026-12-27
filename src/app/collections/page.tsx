import type { Metadata } from "next";
import Link from "next/link";
import { CollectionDirectoryCardView } from "@/components/collection/CollectionDirectoryCardView";
import { getCollectionDirectoryCards } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Curated Collections Directory",
  description:
    "Explore Field & Press Studio's curated graphic tee collections—Bookish Shirts, Western Graphic Tees, Mothman & Cryptids—printed to order in the US on Comfort Colors 1717 cotton.",
  alternates: {
    canonical: "/collections",
  },
};

export default async function CollectionsDirectoryPage() {
  const collections = await getCollectionDirectoryCards();

  return (
    <div className="flex-1 bg-surface">
      {/* Directory Header */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-10 flex flex-col gap-5">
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

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-prose">
              <span className="font-label text-label-sm uppercase text-tertiary">
                {collections.length} Live Collections
              </span>
              <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
                Curated Collections Directory
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted text-pretty">
                Focused, themed collections of original studio artwork—each
                curated with at least six active designs and printed to order in
                the US on garment-dyed 6.1 oz Comfort Colors 1717 cotton.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                href="/categories"
                className="font-label text-label-md uppercase text-on-surface underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
              >
                Browse by Category →
              </Link>
              <Link
                href="/shop"
                className="font-label text-label-md uppercase text-on-surface-muted hover:text-tertiary transition-colors duration-state-change"
              >
                Shop All Tees →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Curated Collections Grid */}
      <section className="border-b border-border bg-surface-alt">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {collections.map((card) => (
              <CollectionDirectoryCardView key={card.id} card={card} />
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA to /shop */}
      <section className="bg-surface">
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
