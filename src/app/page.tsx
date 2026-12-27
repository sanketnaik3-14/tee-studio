import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Truck, PackageCheck } from "lucide-react";
import {
  COLLECTION_FILTER_COLORS,
  COLOR_SWATCHES,
  formatCategoryCountLabel,
  type DesignFormat,
  type Mood,
} from "@/lib/catalog-types";
import {
  getCategoryDirectoryCards,
  getFlagshipCollections,
  getHomepageFacetCounts,
} from "@/lib/catalog";

const PRINT_FORMAT_CARDS: {
  value: DesignFormat;
  label: string;
  description: string;
  image: string;
  imageAlt: string;
}[] = [
  {
    value: "graphic_only",
    label: "Graphic Only",
    description: "Pure artwork — zero text overlays",
    image: "/images/demo/bookish-midnight-apothecary.webp",
    imageAlt:
      "Model wearing a washed-black tee with an illustrated apothecary graphic and no text",
  },
  {
    value: "graphic_and_text",
    label: "Graphic + Text",
    description: "Illustrated emblems & field-guide typography",
    image: "/images/demo/collection-western-rodeo.webp",
    imageAlt:
      "Model wearing a rust Western graphic tee combining vintage rodeo artwork and lettering",
  },
  {
    value: "text_only",
    label: "Text Only",
    description: "Editorial letterpress & quiet type",
    image: "/images/demo/bookish-annotated-margins.webp",
    imageAlt:
      "Model wearing a navy typographic tee with minimalist editorial lettering",
  },
];

const VIBE_CARDS: {
  value: Mood;
  label: string;
  description: string;
  image: string;
  imageAlt: string;
}[] = [
  {
    value: "cozy-wholesome",
    label: "Cozy & Wholesome",
    description: "Warm botanicals, bookshops & slow mornings",
    image: "/images/demo/bookish-pressed-ferns.webp",
    imageAlt:
      "Model wearing a warm-cream botanical pressed ferns tee in soft daylight",
  },
  {
    value: "dry-humor",
    label: "Dry Humor",
    description: "Understated wit & dry club emblems",
    image: "/images/demo/bookish-rainy-bookshop.webp",
    imageAlt:
      "Model wearing a washed-black indie bookshop and coffee club graphic tee",
  },
  {
    value: "dark-folklore",
    label: "Dark & Folklore",
    description: "Cryptids, nocturnal engravings & regional lore",
    image: "/images/demo/collection-mothman-slate.webp",
    imageAlt:
      "Model wearing a slate-charcoal Mothman engraving tee in misty pine forest",
  },
];

export default async function HomePage() {
  const [flagships, categories, facetCounts] = await Promise.all([
    getFlagshipCollections(),
    getCategoryDirectoryCards(),
    getHomepageFacetCounts(),
  ]);

  return (
    <>
      {/* Band 1: 50/50 Editorial Hero */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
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
                  Browse Collections
                </Link>

                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center bg-surface-card text-on-surface border border-border hover:border-primary hover:bg-surface-alt px-6 py-3.5 rounded-sm font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Shop All Tees
                </Link>
              </div>
            </div>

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

      {/* Band 2: Browse by Category (7 Visual Photo Cards) */}
      <section
        aria-label="Browse by Category"
        className="border-b border-border bg-surface-alt"
      >
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-14 flex flex-col gap-6">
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
              href="/categories"
              className="font-label text-label-md uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              All Categories →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4 items-stretch">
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
                    sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 14vw"
                    className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <h3 className="font-body text-body-sm font-semibold text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                    {cat.navLabel ?? cat.name}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-muted line-clamp-2 text-pretty">
                    {cat.tagline}
                  </p>
                  <span className="mt-auto pt-1.5 font-label text-label-sm uppercase text-tertiary tabular-nums">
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

      {/* Band 3: Featured Collections */}
      <section id="collections" className="border-b border-border bg-surface">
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
                      {collection.displayCount ?? 6} Designs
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

      {/* Band 4: Two Separate Visual Discovery Rows (Print Format & Vibe) */}
      <section
        aria-label="Shop by Print Format and Vibe"
        className="border-b border-border bg-surface-alt"
      >
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-12">
          {/* Row A: Shop by Print Format */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  How the art is composed
                </span>
                <h2 className="font-headline text-headline-lg text-on-surface">
                  Shop by Print Format
                </h2>
              </div>
              <Link
                href="/shop"
                className="font-label text-label-sm uppercase text-on-surface-muted hover:text-tertiary transition-colors duration-state-change"
              >
                All Formats →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 items-stretch">
              {PRINT_FORMAT_CARDS.map((card) => (
                <Link
                  key={card.value}
                  href={`/shop?format=${card.value}`}
                  className="group flex items-center gap-4 rounded-sm border border-border bg-surface-card p-3 transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary h-full"
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm border border-border bg-surface-alt">
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-surface-enter group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-headline text-headline-md text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                        {card.label}
                      </h3>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-muted">
                      {card.description}
                    </p>
                    <span className="pt-0.5 font-label text-label-sm uppercase text-tertiary tabular-nums">
                      {facetCounts.formats[card.value]} Designs
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Row B: Shop by Vibe */}
          <div className="flex flex-col gap-5 pt-8 border-t border-border">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  The mood of the tee
                </span>
                <h2 className="font-headline text-headline-lg text-on-surface">
                  Shop by Vibe
                </h2>
              </div>
              <Link
                href="/moods"
                className="font-label text-label-sm uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change"
              >
                Explore All Moods →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 items-stretch">
              {VIBE_CARDS.map((card) => (
                <Link
                  key={card.value}
                  href={`/shop?mood=${card.value}`}
                  className="group flex items-center gap-4 rounded-sm border border-border bg-surface-card p-3 transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary h-full"
                >
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm border border-border bg-surface-alt">
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-surface-enter group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <h3 className="font-headline text-headline-md text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                      {card.label}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-muted">
                      {card.description}
                    </p>
                    <span className="pt-0.5 font-label text-label-sm uppercase text-tertiary tabular-nums">
                      {facetCounts.moods[card.value]} Designs
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: The Comfort Colors 1717 & Shirt Color Standard */}
      <section id="blank-standard" className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: The Canvas & Print Scale */}
            <div className="lg:col-span-6 flex flex-col gap-5 rounded-sm border border-border bg-surface-alt p-6">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  The Canvas &amp; Print Scale
                </span>
                <h2 className="font-headline text-headline-lg text-on-surface">
                  Built on Comfort Colors 1717
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="relative aspect-[4/5] w-full sm:w-40 shrink-0 overflow-hidden rounded-sm border border-border bg-surface-card">
                  <Image
                    src="/images/demo/mothman-pdp-collar-detail.webp"
                    alt="Close-up detail of heavyweight Comfort Colors 1717 ribbed collar and ring-spun US cotton jersey"
                    fill
                    sizes="(max-width: 639px) 100vw, 160px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 w-full flex flex-col gap-3">
                  <dl className="divide-y divide-border font-body text-body-sm">
                    <div className="pb-2.5 flex flex-col gap-0.5">
                      <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                        Blank
                      </dt>
                      <dd className="text-on-surface font-medium">
                        Comfort Colors 1717 · 6.1 oz (207 GSM) 100% ring-spun US
                        cotton
                      </dd>
                    </div>
                    <div className="py-2.5 flex flex-col gap-0.5">
                      <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                        Fit &amp; Sizes
                      </dt>
                      <dd className="text-on-surface font-medium">
                        Relaxed unisex (S – 2XL, pre-shrunk, true to size)
                      </dd>
                    </div>
                    <div className="pt-2.5 flex flex-col gap-0.5">
                      <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                        Print Scale
                      </dt>
                      <dd className="text-on-surface font-medium">
                        Water-based US DTG · standard front chest print (~10–12
                        in wide)
                      </dd>
                    </div>
                  </dl>
                  <div className="pt-2.5 border-t border-border">
                    <Link
                      href="/size-guide"
                      className="font-label text-label-sm uppercase text-tertiary hover:underline underline-offset-4"
                    >
                      Full Size &amp; Care Guide →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Shop by Shirt Color */}
            <div className="lg:col-span-6 flex flex-col gap-5 rounded-sm border border-border bg-surface-card p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm uppercase text-tertiary">
                    Pigment-Dyed Palette
                  </span>
                  <h2 className="font-headline text-headline-lg text-on-surface">
                    Shop by Shirt Color
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Pick a garment-dyed blank shade to filter every matching tee.
                  </p>
                </div>
                <Link
                  href="/colors"
                  className="font-label text-label-sm uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change shrink-0"
                >
                  Explore All Colors →
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {COLLECTION_FILTER_COLORS.map((colorId) => {
                  const meta = COLOR_SWATCHES[colorId];
                  const count = facetCounts.colors[colorId] ?? 0;
                  return (
                    <Link
                      key={colorId}
                      href={`/shop?color=${colorId}`}
                      className="group flex items-center gap-3 rounded-sm border border-border bg-surface p-3 transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span
                        className={`h-8 w-8 rounded-full border shrink-0 transition-transform duration-state-change group-hover:scale-105 ${
                          meta.lightSwatch
                            ? "border-secondary"
                            : "border-border"
                        }`}
                        style={{ backgroundColor: meta.hex }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex flex-col">
                        <span className="truncate font-body text-body-sm font-semibold text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
                          {meta.label}
                        </span>
                        <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
                          {count} {count === 1 ? "Design" : "Designs"}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Policy Micro-Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border rounded-sm border border-border bg-surface-alt">
            <Link
              href="/shipping"
              className="group flex items-center gap-3 px-5 py-4 font-body text-body-sm text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              <PackageCheck
                className="h-4 w-4 shrink-0 text-tertiary"
                aria-hidden="true"
              />
              <span>
                Printed in the US (2–5 biz days + 3–5 biz days transit)
              </span>
            </Link>

            <Link
              href="/shipping"
              className="group flex items-center gap-3 px-5 py-4 font-body text-body-sm text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              <Truck
                className="h-4 w-4 shrink-0 text-tertiary"
                aria-hidden="true"
              />
              <span>Flat $4.95 US Shipping (Free over $50)</span>
            </Link>

            <Link
              href="/returns"
              className="group flex items-center gap-3 px-5 py-4 font-body text-body-sm text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-tertiary"
                aria-hidden="true"
              />
              <span>30-Day Print &amp; Quality Guarantee</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Band 6: Behind Field & Press */}
      <section className="bg-surface-alt">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-12 lg:py-16">
          <div className="max-w-prose flex flex-col gap-4">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Behind Field &amp; Press
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Curated Graphic Apparel, Made Without Waste
            </h2>
            <p className="font-body text-body-md text-on-surface-muted text-pretty">
              Field &amp; Press Studio creates focused collections around niche
              passions—bookish botanicals, regional folklore, and vintage
              Americana—using original studio artwork and zero recycled stock
              clip art. Every shirt is printed to order in the United States on
              heavyweight garment-dyed cotton so we never overproduce deadstock
              inventory. We keep our catalog calm, transparent, and built to
              wear for years.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href="/about"
                className="font-label text-label-md uppercase text-on-surface underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
              >
                About the Studio →
              </Link>
              <Link
                href="/contact"
                className="font-label text-label-md uppercase text-on-surface underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
              >
                Contact Us →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
