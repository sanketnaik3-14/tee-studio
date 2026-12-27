"use client";

import * as React from "react";
import Link from "next/link";
import { ShieldCheck, Truck } from "lucide-react";
import { useEstimatedDeliveryRange } from "@/components/shared/useEstimatedDeliveryRange";
import {
  COLOR_SWATCHES,
  formatArtStyleLabel,
  formatDesignFormatLabel,
  formatPrice,
  type CollectionRecord,
  type ProductRecord,
  type ShirtColorFamily,
  type SizeCode,
} from "@/lib/catalog-types";

interface ProductBuyBoxProps {
  product: ProductRecord;
  primaryCollection?: CollectionRecord;
  selectedColor: ShirtColorFamily;
  selectedSize: SizeCode;
  onSelectColor: (color: ShirtColorFamily) => void;
  onSelectSize: (size: SizeCode) => void;
  onOpenSizeGuide: () => void;
  onAddToCart: () => void;
}

export function ProductBuyBox({
  product,
  primaryCollection,
  selectedColor,
  selectedSize,
  onSelectColor,
  onSelectSize,
  onOpenSizeGuide,
  onAddToCart,
}: ProductBuyBoxProps) {
  const estimatedDelivery = useEstimatedDeliveryRange();
  const [expressNotice, setExpressNotice] = React.useState<string | null>(null);

  const selectedColorMeta =
    COLOR_SWATCHES[selectedColor] ?? COLOR_SWATCHES[product.defaultColor];

  return (
    <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6">
      {/* Title, Micro-tags, Price & Rating */}
      <div className="flex flex-col gap-2 border-b border-border pb-6">
        <span className="font-label text-label-sm uppercase text-tertiary">
          {(primaryCollection?.name ?? "Studio Edition").toUpperCase()} ·{" "}
          {formatDesignFormatLabel(product.designFormat).toUpperCase()} ·{" "}
          {formatArtStyleLabel(product.artStyle).toUpperCase()}
        </span>

        <h1 className="font-headline text-headline-lg text-on-surface text-balance">
          {product.title}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="font-body text-headline-md font-semibold text-on-surface tabular-nums">
            {formatPrice(product.priceCents)}
          </span>
          {product.reviewCount > 0 && (
            <a
              href="#reviews"
              className="inline-flex items-center gap-1 font-body text-body-sm text-on-surface-muted hover:text-tertiary transition-colors duration-state-change"
            >
              <span className="text-on-surface font-semibold tabular-nums">
                {product.rating.toFixed(1)} ★
              </span>
              <span>
                ({product.reviewCount}{" "}
                {product.reviewCount === 1 ? "review" : "reviews"}) ·{" "}
                {product.fitConsensus}
              </span>
            </a>
          )}
        </div>
      </div>

      {/* Shirt Color Picker */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-body text-body-sm font-semibold text-on-surface">
            Color:{" "}
            <span className="font-normal text-on-surface-muted">
              {selectedColorMeta.label}
            </span>
          </span>
        </div>

        <div
          className="flex items-center gap-2.5"
          role="radiogroup"
          aria-label="Select shirt color"
        >
          {product.colors.map((colorId) => {
            const meta = COLOR_SWATCHES[colorId];
            if (!meta) return null;
            const checked = selectedColor === colorId;
            return (
              <button
                key={colorId}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={meta.label}
                title={meta.label}
                onClick={() => onSelectColor(colorId)}
                className={`w-6 h-6 rounded-full border transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  checked
                    ? "border-primary ring-2 ring-primary ring-offset-2"
                    : meta.lightSwatch
                    ? "border-secondary hover:border-primary"
                    : "border-border hover:border-primary"
                }`}
                style={{ backgroundColor: meta.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Clickable Size Selector (5 rectangular buttons in a single row) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-body text-body-sm font-semibold text-on-surface">
            Select Size
          </span>
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="font-body text-body-sm text-on-surface underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
          >
            Size Guide (in / cm)
          </button>
        </div>

        <div
          className="grid grid-cols-5 gap-2"
          role="radiogroup"
          aria-label="Select size"
        >
          {product.sizes.map((size) => {
            const selected = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelectSize(size)}
                className={`min-h-11 py-3 rounded-sm border font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  selected
                    ? "border-primary bg-primary text-on-primary"
                    : "border-border bg-surface-card text-on-surface hover:border-primary"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary CTA & Express Trust Checkout */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onAddToCart}
          className="w-full inline-flex items-center justify-center bg-primary text-on-primary hover:bg-tertiary hover:text-on-tertiary px-6 py-4 rounded-sm font-label text-label-md uppercase tracking-wider transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Add to Cart — {formatPrice(product.priceCents)}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onAddToCart();
              setExpressNotice("Added for Apple Pay express checkout.");
            }}
            className="py-2.5 px-4 rounded-sm border border-border bg-surface-card hover:border-primary font-label text-label-md text-on-surface transition-colors duration-state-change"
          >
            Apple Pay
          </button>
          <button
            type="button"
            onClick={() => {
              onAddToCart();
              setExpressNotice("Added for Google Pay express checkout.");
            }}
            className="py-2.5 px-4 rounded-sm border border-border bg-surface-card hover:border-primary font-label text-label-md text-on-surface transition-colors duration-state-change"
          >
            Google Pay
          </button>
        </div>

        {expressNotice && (
          <p
            role="status"
            className="text-center font-body text-body-sm text-success"
          >
            {expressNotice}
          </p>
        )}

        <p className="text-center font-body text-body-sm text-on-surface-muted">
          Guest checkout available · Secure encrypted payment
        </p>
      </div>

      {/* Upfront Shipping & Quality Guarantee Box */}
      <div className="bg-surface-alt border border-border rounded-sm p-4 flex flex-col gap-2.5">
        <div className="flex items-start gap-2.5">
          <Truck
            className="h-4 w-4 mt-0.5 text-on-surface shrink-0"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-0.5 font-body text-body-sm">
            <p className="text-on-surface font-semibold">
              US Shipping: $4.95{" "}
              <span className="font-normal text-success">(Free over $50)</span>
            </p>
            <p className="text-on-surface">
              Estimated Delivery:{" "}
              <span className="font-semibold">{estimatedDelivery}</span>{" "}
              <span className="text-on-surface-muted">
                (2–5 biz days US print + 3–5 biz days transit)
              </span>
            </p>
          </div>
        </div>

        <div className="pt-2.5 border-t border-border flex items-start gap-2.5 font-body text-body-sm text-on-surface">
          <ShieldCheck
            className="h-4 w-4 mt-0.5 text-on-surface shrink-0"
            aria-hidden="true"
          />
          <span>
            <Link
              href="/returns"
              className="font-semibold underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
            >
              30-Day Print &amp; Quality Guarantee
            </Link>{" "}
            <span className="text-on-surface-muted">
              — free replacement or refund on any misprint, damage, or defect.
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
