import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/collection/ProductCard";
import { getMoodLookbookSections } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop by Mood & Vibe",
  description:
    "Explore Field & Press Studio graphic tees by mood and aesthetic vibe—Cozy & Wholesome, Dry Humor, and Dark & Folklore—on Comfort Colors 1717 cotton.",
  alternates: {
    canonical: "/moods",
  },
};

export default async function MoodsLookbookPage() {
  const sections = await getMoodLookbookSections();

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
              Mood &amp; Vibe
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Editorial Mood Lookbook
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
              Shop by Mood &amp; Vibe
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Whether you gravitate toward cozy botanical bookshops, dry club
              wit, or eerie Appalachian folklore, explore our catalog by the
              feeling each design brings to your wardrobe.
            </p>
          </div>
        </div>
      </section>

      {/* Mood Lookbook Sections */}
      <div className="divide-y divide-border">
        {sections.map((section, sectionIdx) => (
          <section
            key={section.mood}
            id={`mood-${section.mood}`}
            className={`scroll-mt-20 ${
              sectionIdx % 2 === 0 ? "bg-surface-alt" : "bg-surface"
            }`}
          >
            <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-14 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex flex-col gap-1 max-w-prose">
                  <span className="font-label text-label-sm uppercase text-tertiary tabular-nums">
                    {section.count}{" "}
                    {section.count === 1 ? "Design" : "Designs"}
                  </span>
                  <h2 className="font-headline text-headline-lg text-on-surface">
                    {section.label}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-muted text-pretty">
                    {section.description}
                  </p>
                </div>

                <Link
                  href={`/shop?mood=${section.mood}`}
                  className="shrink-0 font-label text-label-md uppercase text-on-surface underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
                >
                  Shop all {section.label} tees →
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
                {section.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
