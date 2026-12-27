import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/collection/ProductCard";
import { getStyleLookbookSections } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop by Art Style",
  description:
    "Browse Field & Press Studio tees by illustration and printmaking style—Botanical / Field Guide, Woodblock Engraving, and Retro 70s–90s.",
  alternates: {
    canonical: "/styles",
  },
};

export default async function StylesLookbookPage() {
  const sections = await getStyleLookbookSections();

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
              Art Styles
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Illustration &amp; Printmaking Direction
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
              Shop by Art Style
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Explore our archive by visual craft—from botanical natural-history
              plates and carved linocut engravings to sun-faded mid-century
              broadsides.
            </p>
          </div>
        </div>
      </section>

      {/* Style Lookbook Sections */}
      <div className="divide-y divide-border">
        {sections.map((section, sectionIdx) => (
          <section
            key={section.style}
            id={`style-${section.style}`}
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
                  href={`/shop?style=${section.style}`}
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
