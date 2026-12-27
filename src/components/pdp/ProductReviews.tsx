"use client";

import * as React from "react";
import Image from "next/image";
import { WriteReviewModal } from "@/components/pdp/WriteReviewModal";
import type { ProductRecord } from "@/lib/catalog-types";

interface ProductReviewsProps {
  productId: string;
  productTitle: string;
  rating: ProductRecord["rating"];
  reviewCount: ProductRecord["reviewCount"];
  fitConsensus: ProductRecord["fitConsensus"];
  reviews: ProductRecord["reviews"];
}

const FIT_STOPS: ProductRecord["fitConsensus"][] = [
  "Runs Small",
  "True to Size",
  "Runs Large",
];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ProductReviews({
  productId,
  productTitle,
  rating,
  reviewCount,
  fitConsensus,
  reviews,
}: ProductReviewsProps) {
  const [modalOpen, setModalOpen] = React.useState(false);

  return (
    <section id="reviews" className="bg-surface-alt border-b border-border">
      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Fit Scale Summary & Write Review Action */}
          <div className="lg:col-span-4 flex flex-col gap-4 bg-surface-card border border-border rounded-sm p-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-headline text-headline-md text-on-surface">
                Customer Fit &amp; Reviews
              </h2>
              {reviewCount > 0 && (
                <span className="font-label text-label-md uppercase text-on-surface tabular-nums shrink-0">
                  {rating.toFixed(1)} ★ ({reviewCount})
                </span>
              )}
            </div>

            {reviewCount > 0 ? (
              <div className="flex flex-col gap-2 pt-1">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">
                  Fit Scale
                </span>
                <div
                  className="relative flex items-center justify-between py-2"
                  role="img"
                  aria-label={`Fit consensus: ${fitConsensus}`}
                >
                  <div
                    className="absolute left-0 right-0 h-px bg-border"
                    aria-hidden="true"
                  />
                  {FIT_STOPS.map((stop) => {
                    const isActive = stop === fitConsensus;
                    return (
                      <span
                        key={stop}
                        title={stop}
                        aria-hidden="true"
                        className={
                          isActive
                            ? "relative w-4 h-4 rounded-full bg-primary ring-2 ring-surface-card"
                            : "relative w-2 h-2 rounded-full bg-border"
                        }
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between font-label text-label-sm text-on-surface-muted">
                  {FIT_STOPS.map((stop) => (
                    <span
                      key={stop}
                      className={
                        stop === fitConsensus
                          ? "text-on-surface font-semibold"
                          : undefined
                      }
                    >
                      {stop}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="font-body text-body-sm text-on-surface-muted">
                Comfort Colors 1717 runs relaxed unisex true to size. Be the
                first to leave a fit note.
              </p>
            )}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-1 inline-flex w-full items-center justify-center rounded-sm border border-border bg-surface px-4 py-2.5 font-label text-label-md uppercase tracking-wider text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Write a Review
            </button>
          </div>

          {/* Approved Review Cards OR Honest Empty State */}
          <div className="lg:col-span-8">
            {reviewCount > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {reviews.map((review) => {
                  const metaParts = [review.location, review.height].filter(
                    Boolean
                  );
                  return (
                    <article
                      key={review.id}
                      className="bg-surface-card border border-border rounded-sm p-6 flex flex-col justify-between gap-4 h-full"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-label text-label-sm uppercase ${
                              review.verifiedBuyer
                                ? "text-success"
                                : "text-on-surface-muted"
                            }`}
                          >
                            {review.verifiedBuyer
                              ? "Verified Buyer"
                              : "Customer Review"}
                          </span>
                          <span className="font-label text-label-sm text-on-surface-muted tabular-nums">
                            {review.fitLabel}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-on-surface text-pretty">
                          &ldquo;{review.quote}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-4 pt-2 border-t border-border">
                        {review.photoSrc ? (
                          <div className="relative w-10 h-10 rounded-sm overflow-hidden border border-border shrink-0 bg-surface-alt">
                            <Image
                              src={review.photoSrc}
                              alt={review.photoAlt ?? `Photo by ${review.author}`}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-surface-alt font-label text-label-sm text-on-surface-muted"
                          >
                            {getInitials(review.author)}
                          </div>
                        )}
                        <div className="flex flex-col">
                          <span className="font-body text-body-sm font-semibold text-on-surface">
                            {review.author}
                          </span>
                          {metaParts.length > 0 && (
                            <span className="font-body text-body-sm text-on-surface-muted">
                              {metaParts.join(" · ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-sm border border-border bg-surface-card p-8 flex flex-col items-start gap-4">
                <p className="font-body text-body-md text-on-surface-muted text-pretty">
                  No customer reviews yet — ordered this tee? Share how the
                  Comfort Colors cotton fits and feels.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="rounded-sm bg-primary px-5 py-2.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary"
                >
                  Write a Review
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <WriteReviewModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        productId={productId}
        productTitle={productTitle}
      />
    </section>
  );
}
