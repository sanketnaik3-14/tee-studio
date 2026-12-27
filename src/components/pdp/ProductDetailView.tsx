"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { useEstimatedDeliveryRange } from "@/components/shared/useEstimatedDeliveryRange";
import { ProductGallery } from "@/components/pdp/ProductGallery";
import { ProductBuyBox } from "@/components/pdp/ProductBuyBox";
import { ProductReviews } from "@/components/pdp/ProductReviews";
import { SizeGuideModal } from "@/components/pdp/SizeGuideModal";
import {
  COLOR_SWATCHES,
  formatArtStyleLabel,
  formatPrice,
  getCollectionHref,
  type CollectionRecord,
  type ProductRecord,
  type ShirtColorFamily,
  type SizeCode,
} from "@/lib/catalog-types";

interface ProductDetailViewProps {
  product: ProductRecord;
  primaryCollection?: CollectionRecord;
  parentCollection?: CollectionRecord;
  similarProducts: ProductRecord[];
}

export function ProductDetailView({
  product,
  primaryCollection,
  parentCollection,
  similarProducts,
}: ProductDetailViewProps) {
  const searchParams = useSearchParams();
  const { addItem } = useCart();
  const estimatedDelivery = useEstimatedDeliveryRange();

  const initialColorParam = searchParams.get("color") as ShirtColorFamily | null;
  const validInitialColor =
    initialColorParam && product.colors.includes(initialColorParam)
      ? initialColorParam
      : product.defaultColor;

  const [selectedColor, setSelectedColor] =
    React.useState<ShirtColorFamily>(validInitialColor);
  const [selectedSize, setSelectedSize] = React.useState<SizeCode>("L");
  const [sizeGuideOpen, setSizeGuideOpen] = React.useState<boolean>(false);

  const selectedColorMeta =
    COLOR_SWATCHES[selectedColor] ?? COLOR_SWATCHES[product.defaultColor];

  const handleAddToCart = React.useCallback(() => {
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      priceCents: product.priceCents,
      color: selectedColor,
      colorLabel: selectedColorMeta.label,
      size: selectedSize,
      image: product.primaryImage,
      imageAlt: product.primaryImageAlt,
    });
  }, [
    addItem,
    product.id,
    product.slug,
    product.title,
    product.priceCents,
    product.primaryImage,
    product.primaryImageAlt,
    selectedColor,
    selectedColorMeta.label,
    selectedSize,
  ]);

  const similarEyebrow = parentCollection?.name ?? "Studio Archive";
  const artStyleLabel = formatArtStyleLabel(product.artStyle);

  return (
    <div className="pb-20 lg:pb-0">
      {/* Breadcrumb Bar */}
      <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-4">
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
          {parentCollection && (
            <>
              <Link
                href={`/categories/${parentCollection.slug}`}
                className="hover:text-tertiary transition-colors duration-state-change"
              >
                {parentCollection.name}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          {primaryCollection && (
            <>
              <Link
                href={getCollectionHref(primaryCollection)}
                className="hover:text-tertiary transition-colors duration-state-change"
              >
                {primaryCollection.name}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="text-on-surface" aria-current="page">
            {product.title}
          </span>
        </nav>
      </div>

      {/* Above-the-Fold 2-Column Split (60% Left Media Gallery / 40% Right Sticky Buy Box) */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pb-10 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <ProductGallery gallery={product.gallery} />

            <ProductBuyBox
              product={product}
              primaryCollection={primaryCollection}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              onSelectColor={setSelectedColor}
              onSelectSize={setSelectedSize}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
              onAddToCart={handleAddToCart}
            />
          </div>
        </div>
      </section>

      {/* 60/40 Asymmetric Editorial Story & Technical Proof Split */}
      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left 7 Columns: Editorial Story Placard */}
            <div className="lg:col-span-7 flex flex-col divide-y divide-border">
              <div className="pb-6 flex flex-col gap-2">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  01 · The Story &amp; Inspiration
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {product.designConceptHeading}
                </h2>
                <p className="font-body text-body-md text-on-surface-muted text-pretty max-w-prose">
                  {product.designConceptBody}
                </p>
              </div>

              <div className="py-6 flex flex-col gap-2">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  02 · How It Looks &amp; Feels
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {product.lookAndFeelHeading ??
                    "Garment-Dyed 6.1 oz Cotton & Matte Water-Based Ink"}
                </h2>
                <p className="font-body text-body-md text-on-surface-muted text-pretty max-w-prose">
                  {product.lookAndFeelBody ??
                    "Printed to order in the US on 6.1 oz (207 GSM) ring-spun US cotton (Comfort Colors 1717) with matte water-based DTG inks that settle into the cotton weave rather than sitting heavy on top."}
                </p>
              </div>

              <div className="pt-6 flex flex-col gap-2">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  03 · Who It&apos;s For &amp; Styling
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {product.whoItsForHeading}
                </h2>
                <p className="font-body text-body-md text-on-surface-muted text-pretty max-w-prose">
                  {product.whoItsForBody}
                </p>
              </div>
            </div>

            {/* Right 5 Columns: Technical Proof Card */}
            <aside className="lg:col-span-5 rounded-sm border border-border bg-surface-alt p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  Technical Proof
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Garment &amp; Print Specifications
                </h2>
              </div>

              <dl className="border-t border-border divide-y divide-border font-body text-body-sm">
                <div className="py-3 flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                    Blank &amp; Weight
                  </dt>
                  <dd className="text-on-surface font-medium">
                    Comfort Colors 1717 · 6.1 oz (207 GSM) 100% ring-spun US
                    cotton
                  </dd>
                </div>
                <div className="py-3 flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                    Fit &amp; Shrinkage
                  </dt>
                  <dd className="text-on-surface font-medium">
                    Garment-dyed relaxed unisex · Pre-shrunk (true to size)
                  </dd>
                </div>
                <div className="py-3 flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                    Print &amp; Feel
                  </dt>
                  <dd className="text-on-surface font-medium">
                    Water-based US DTG · Matte ink that softens into the cotton
                  </dd>
                </div>
                <div className="py-3 flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                    Print Scale
                  </dt>
                  <dd className="text-on-surface font-medium">
                    Standard front chest graphic (approx. 10–12 in wide,
                    proportional to size)
                  </dd>
                </div>
                <div className="py-3 flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                    Care
                  </dt>
                  <dd className="text-on-surface font-medium">
                    Cold wash max 30°C/90°F inside out · No bleach · Tumble dry
                    low
                  </dd>
                </div>
                <div className="pt-3 flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm uppercase text-on-surface-muted">
                    US Production
                  </dt>
                  <dd className="text-on-surface font-medium">
                    Printed to order in the US · 30-Day Print &amp; Quality
                    Guarantee
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* Reviews & Fit Scale Module */}
      <ProductReviews
        productId={product.id}
        productTitle={product.title}
        rating={product.rating}
        reviewCount={product.reviewCount}
        fitConsensus={product.fitConsensus}
        reviews={product.reviews}
      />

      {/* Visually Similar Tees Shelf */}
      <section className="bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                {similarEyebrow}
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Visually Similar Tees
              </h2>
            </div>
            <Link
              href={
                primaryCollection
                  ? `${getCollectionHref(primaryCollection)}?style=${product.artStyle}`
                  : `/shop?style=${product.artStyle}`
              }
              className="font-label text-label-md uppercase text-on-surface hover:text-tertiary transition-colors duration-state-change"
            >
              View All {artStyleLabel} →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
            {similarProducts.map((sim) => (
              <Link
                key={sim.id}
                href={`/products/${sim.slug}`}
                className="group flex flex-col gap-2 h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt">
                  <Image
                    src={sim.primaryImage}
                    alt={sim.primaryImageAlt}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-body text-body-sm sm:text-body-md font-semibold text-on-surface group-hover:text-tertiary transition-colors duration-state-change text-balance">
                    {sim.title}
                  </h3>
                  <span className="font-body text-body-sm text-on-surface tabular-nums shrink-0">
                    {formatPrice(sim.priceCents)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky Mobile Add-to-Cart Bar (visible on < lg / 390px viewports) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-border bg-surface/95 backdrop-blur-xs px-4 py-3 shadow-sm">
        <div className="mx-auto max-w-studio flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-body text-body-sm font-semibold text-on-surface">
              {selectedColorMeta.label} · Size {selectedSize}
            </p>
            <p className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
              {formatPrice(product.priceCents)} · Est. {estimatedDelivery}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="shrink-0 rounded-sm bg-primary px-5 py-3 font-label text-label-md uppercase tracking-wider text-on-primary hover:bg-tertiary transition-colors duration-state-change"
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* Accessible Native <dialog> Size Guide Modal */}
      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        blankFit={product.blankFit}
        modelNote={product.modelNote}
      />
    </div>
  );
}
