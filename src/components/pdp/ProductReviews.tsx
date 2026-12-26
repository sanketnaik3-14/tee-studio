import Image from "next/image";
import type { ProductRecord } from "@/lib/catalog-types";

interface ProductReviewsProps {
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

export function ProductReviews({
  rating,
  reviewCount,
  fitConsensus,
  reviews,
}: ProductReviewsProps) {
  return (
    <section id="reviews" className="bg-surface-alt border-b border-border">
      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Fit Scale Summary */}
          <div className="lg:col-span-4 flex flex-col gap-4 bg-surface-card border border-border rounded-sm p-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-headline text-headline-md text-on-surface">
                Customer Fit &amp; Reviews
              </h2>
              <span className="font-label text-label-md uppercase text-on-surface tabular-nums">
                {rating.toFixed(1)} ★ ({reviewCount})
              </span>
            </div>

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
          </div>

          {/* Verified Buyer Review Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="bg-surface-card border border-border rounded-sm p-6 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm uppercase text-success">
                      {review.verified ? "Verified Buyer" : "Studio Reviewer"}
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
                  <div className="relative w-10 h-10 rounded-sm overflow-hidden border border-border shrink-0 bg-surface-alt">
                    <Image
                      src={review.photoSrc}
                      alt={review.photoAlt}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-body text-body-sm font-semibold text-on-surface">
                      {review.author}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-muted">
                      {review.location} · {review.height}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
