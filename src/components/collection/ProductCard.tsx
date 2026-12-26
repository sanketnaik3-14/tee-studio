"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  COLOR_SWATCHES,
  formatDesignFormatLabel,
  formatPrice,
  type ProductRecord,
  type ShirtColorFamily,
} from "@/lib/catalog-types";

interface ProductCardProps {
  product: ProductRecord;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const [selectedColor, setSelectedColor] = React.useState<ShirtColorFamily>(
    product.defaultColor
  );

  const productHref = `/products/${product.slug}${
    selectedColor !== product.defaultColor ? `?color=${selectedColor}` : ""
  }`;

  return (
    <article className="group flex flex-col gap-2 bg-surface h-full">
      <Link
        href={productHref}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Image
          src={product.primaryImage}
          alt={product.primaryImageAlt}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className="object-cover transition-all duration-surface-enter ease-surface-enter group-hover:scale-105 group-hover:opacity-0"
        />
        <Image
          src={product.hoverImage}
          alt={product.hoverImageAlt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className="object-cover opacity-0 transition-all duration-surface-enter ease-surface-enter group-hover:opacity-100 group-hover:scale-105"
        />
        <span className="absolute top-2 left-2 z-10 px-2 py-1 rounded-sm bg-surface text-on-surface border border-border font-label text-label-sm uppercase">
          {formatDesignFormatLabel(product.designFormat)}
        </span>
      </Link>

      <div className="flex flex-col gap-1 pt-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-body text-body-sm sm:text-body-md font-semibold text-on-surface group-hover:text-tertiary transition-colors duration-state-change text-balance">
            <Link href={productHref}>{product.title}</Link>
          </h3>
          <span className="font-body text-body-sm sm:text-body-md text-on-surface tabular-nums shrink-0">
            {formatPrice(product.priceCents)}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 pt-1"
          role="radiogroup"
          aria-label={`Available shirt colors for ${product.title}`}
        >
          {product.colors.map((colorId) => {
            const meta = COLOR_SWATCHES[colorId];
            if (!meta) return null;
            const isSelected = selectedColor === colorId;
            return (
              <button
                key={colorId}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={meta.label}
                title={meta.label}
                onClick={() => setSelectedColor(colorId)}
                className={`w-4 h-4 rounded-full border transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 ${
                  isSelected
                    ? "border-primary ring-1 ring-primary ring-offset-1"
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
    </article>
  );
}
