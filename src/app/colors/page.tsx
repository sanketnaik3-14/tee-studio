import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/collection/ProductCard";
import { getColorLookbookSections } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop by Blank Shirt Color",
  description:
    "Browse Field & Press Studio tees by Comfort Colors 1717 garment-dyed cotton shade—Washed Black, Warm Cream, Forest Green, Navy, Rust, Washed Charcoal, and Faded Espresso.",
  alternates: {
    canonical: "/colors",
  },
};

export default async function ColorsLookbookPage() {
  const sections = await getColorLookbookSections();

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
              Shirt Colors
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Comfort Colors 1717 · Pigment-Dyed Palette
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
              Shop by Blank Shirt Color
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Every edition is printed on 6.1 oz (207 GSM) garment-dyed 100%
              ring-spun US cotton. Browse by blank shade to preview how each dye
              pairs with matte water-based DTG ink.
            </p>
          </div>

          {/* Quick Jump Swatches */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {sections.map((section) => (
              <a
                key={section.color}
                href={`#color-${section.color}`}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-card px-3.5 py-1.5 font-label text-label-sm uppercase text-on-surface transition-colors duration-state-change hover:border-primary hover:text-tertiary"
              >
                <span
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 rounded-full border shrink-0 ${
                    section.lightSwatch ? "border-secondary" : "border-border"
                  }`}
                  style={{ backgroundColor: section.hex }}
                />
                <span>{section.label}</span>
                <span className="text-on-surface-muted tabular-nums">
                  ({section.count})
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Shade Lookbook Sections */}
      <div className="divide-y divide-border">
        {sections.map((section, sectionIdx) => (
          <section
            key={section.color}
            id={`color-${section.color}`}
            className={`scroll-mt-20 ${
              sectionIdx % 2 === 0 ? "bg-surface-alt" : "bg-surface"
            }`}
          >
            <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-14 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex items-start gap-4 max-w-prose">
                  <span
                    aria-hidden="true"
                    className={`mt-1 h-12 w-12 rounded-full border shrink-0 ${
                      section.lightSwatch ? "border-secondary" : "border-border"
                    }`}
                    style={{ backgroundColor: section.hex }}
                  />
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm uppercase text-tertiary tabular-nums">
                      {section.count}{" "}
                      {section.count === 1 ? "Design" : "Designs"} Available
                    </span>
                    <h2 className="font-headline text-headline-lg text-on-surface">
                      {section.label}
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-muted text-pretty">
                      {section.description}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/shop?color=${section.color}`}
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
