"use client";

import * as React from "react";
import Image from "next/image";
import { PauseCircle, PlayCircle } from "lucide-react";
import type { ProductGalleryImage } from "@/lib/catalog-types";

interface ProductGalleryProps {
  gallery: ProductGalleryImage[];
}

export function ProductGallery({ gallery }: ProductGalleryProps) {
  const [activeSlot, setActiveSlot] = React.useState(0);
  const [loopPlaying, setLoopPlaying] = React.useState(true);

  const isOddCount = gallery.length % 2 === 1;

  return (
    <div className="lg:col-span-7 flex flex-col gap-3 lg:gap-4">
      {/* Unified responsive gallery: mounts every slot once (no duplicate preload) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {gallery.map((media, idx) => {
          const isLeadWide = isOddCount && idx === 0;
          const visibilityClass =
            idx === activeSlot ? "block" : "hidden lg:block";
          const spanClass = isLeadWide ? "lg:col-span-2" : "";
          const sizes = isLeadWide
            ? "(max-width: 1023px) 100vw, 58vw"
            : "(max-width: 1023px) 100vw, 29vw";

          if (media.kind === "on-model") {
            return (
              <figure
                key={`${media.src}-${idx}`}
                className={`relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt ${visibilityClass} ${spanClass}`}
              >
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  priority={idx === 0}
                  sizes={sizes}
                  className="object-cover"
                />
                {media.caption && (
                  <figcaption className="absolute bottom-2 left-2 right-2 sm:right-auto px-2.5 py-1 rounded-sm bg-surface text-on-surface border border-border font-body text-body-sm">
                    {media.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          if (media.kind === "fit-loop") {
            return (
              <figure
                key={`${media.src}-${idx}`}
                className={`relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt ${visibilityClass} ${spanClass}`}
              >
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  sizes={sizes}
                  className={`object-cover transition-transform duration-surface-enter ${
                    loopPlaying ? "animate-fit-loop" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setLoopPlaying((prev) => !prev)}
                  aria-pressed={!loopPlaying}
                  className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface text-on-surface border border-border font-label text-label-sm uppercase hover:text-tertiary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {loopPlaying ? (
                    <PauseCircle
                      className="h-4 w-4 text-tertiary shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <PlayCircle
                      className="h-4 w-4 text-tertiary shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {loopPlaying ? "5s Fit Loop · Pause" : "5s Fit Loop · Play"}
                  </span>
                </button>
              </figure>
            );
          }

          return (
            <figure
              key={`${media.src}-${idx}`}
              className={`relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-surface-alt ${visibilityClass} ${spanClass}`}
            >
              <Image
                src={media.src}
                alt={media.alt}
                fill
                priority={idx === 0}
                sizes={sizes}
                className="object-cover"
              />
            </figure>
          );
        })}
      </div>

      {/* Mobile-only compact horizontal thumbnail strip underneath */}
      {gallery.length > 1 && (
        <div
          className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="Gallery thumbnails"
        >
          {gallery.map((media, idx) => (
            <button
              key={`thumb-${media.src}-${idx}`}
              type="button"
              onClick={() => setActiveSlot(idx)}
              aria-label={`View gallery image ${idx + 1}: ${media.alt}`}
              aria-current={activeSlot === idx ? "true" : undefined}
              className={`relative aspect-[4/5] w-16 shrink-0 rounded-sm overflow-hidden bg-surface-alt transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                activeSlot === idx
                  ? "border-2 border-primary"
                  : "border border-border hover:border-primary"
              }`}
            >
              <Image
                src={media.src}
                alt={media.alt}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
