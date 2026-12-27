import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatCategoryCountLabel } from "@/lib/catalog-types";
import { getCategoryDirectoryCards } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Browse by Category",
  description:
    "Explore Field & Press Studio's 7 subject categories—Hobbies, Outdoors, Animals, Folklore & Art, Food & Drink, Identity, and Americana—printed on Comfort Colors 1717 cotton.",
  alternates: {
    canonical: "/categories",
  },
};

export default async function CategoriesDirectoryPage() {
  const categories = await getCategoryDirectoryCards();

  return (
    <div className="flex-1 bg-surface">
      {/* Header */}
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
              Categories
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-prose">
              <span className="font-label text-label-sm uppercase text-tertiary">
                {categories.length} Top-Level Categories
              </span>
              <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
                Browse by Category
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted text-pretty">
                Start with a broad subject area to discover curated themed
                collections and original studio graphic tees printed to order in
                the US on 6.1 oz Comfort Colors 1717 cotton.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                href="/collections"
                className="font-label text-label-md uppercase text-on-surface underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
              >
                Explore Curated Collections →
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

      {/* 7 Visual Category Cards */}
      <section className="border-b border-border bg-surface-alt">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-sm border border-border bg-surface-card transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary h-full"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-surface-alt">
                  <Image
                    src={cat.heroImage}
                    alt={cat.heroAlt}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <span className="font-label text-label-sm uppercase text-tertiary tabular-nums">
                    {formatCategoryCountLabel(
                      cat.liveChildCollectionCount,
                      cat.activeProductCount
                    )}
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                    {cat.name}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-muted text-pretty">
                    {cat.description}
                  </p>
                  <span className="mt-auto pt-3 font-label text-label-sm uppercase text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                    Browse {cat.navLabel ?? cat.name} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Cross-Links */}
      <section className="bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-12 lg:py-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-1 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              More Ways to Browse
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Looking for a specific theme or shade?
            </h2>
            <p className="font-body text-body-md text-on-surface-muted">
              Browse focused themed collections or cross-filter every active
              shirt in one scalable catalog.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/collections"
              className="inline-flex items-center justify-center rounded-sm border border-border bg-surface-card px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-surface-alt"
            >
              Explore Curated Collections →
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary hover:text-on-tertiary"
            >
              Shop All Tees →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
