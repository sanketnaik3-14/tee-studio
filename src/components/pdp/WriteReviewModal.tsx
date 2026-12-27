"use client";

import * as React from "react";
import { CheckCircle2, Star, X } from "lucide-react";
import { ALL_SIZES, type SizeCode } from "@/lib/catalog-types";

interface WriteReviewModalProps {
  open: boolean;
  onClose: () => void;
  productId: string;
  productTitle: string;
}

export function WriteReviewModal({
  open,
  onClose,
  productId,
  productTitle,
}: WriteReviewModalProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const baseId = React.useId();

  const [authorName, setAuthorName] = React.useState("");
  const [reviewerEmail, setReviewerEmail] = React.useState("");
  const [rating, setRating] = React.useState(5);
  const [fitRating, setFitRating] = React.useState<
    "runs_small" | "true_to_size" | "runs_large"
  >("true_to_size");
  const [sizePurchased, setSizePurchased] = React.useState<SizeCode>("L");
  const [authorLocation, setAuthorLocation] = React.useState("");
  const [height, setHeight] = React.useState("");
  const [orderNumber, setOrderNumber] = React.useState("");
  const [body, setBody] = React.useState("");
  const [website, setWebsite] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    setErrorMessage(null);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      handleClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName,
          reviewerEmail,
          rating,
          fitRating,
          sizePurchased,
          authorLocation,
          height,
          orderNumber,
          body,
          website,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };

      if (!res.ok) {
        const firstFieldErr = payload.fieldErrors
          ? Object.values(payload.fieldErrors).flat().find(Boolean)
          : undefined;
        setErrorMessage(
          firstFieldErr ??
            payload.error ??
            "Unable to submit review. Please double-check your details."
        );
        return;
      }

      setSubmitted(true);
      setAuthorName("");
      setReviewerEmail("");
      setRating(5);
      setFitRating("true_to_size");
      setSizePurchased("L");
      setAuthorLocation("");
      setHeight("");
      setOrderNumber("");
      setBody("");
      setWebsite("");
    } catch {
      setErrorMessage("Network error while submitting review. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const nameId = `${baseId}-name`;
  const emailId = `${baseId}-email`;
  const sizeId = `${baseId}-size`;
  const fitId = `${baseId}-fit`;
  const locationId = `${baseId}-location`;
  const heightId = `${baseId}-height`;
  const orderId = `${baseId}-order`;
  const bodyId = `${baseId}-body`;
  const websiteId = `${baseId}-website`;
  const ratingLegendId = `${baseId}-rating-legend`;

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={handleBackdropClick}
      aria-labelledby={`${baseId}-title`}
      className="studio-dialog m-auto w-11/12 max-w-xl rounded-md border border-border bg-surface-card p-0 text-on-surface shadow-lg"
    >
      <div className="flex flex-col gap-5 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Share Your Fit &amp; Experience
            </span>
            <h3
              id={`${baseId}-title`}
              className="font-headline text-headline-md text-on-surface"
            >
              Write a Review
            </h3>
            <p className="font-body text-body-sm text-on-surface-muted">
              {productTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close review form"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-on-surface-muted transition-colors duration-state-change hover:bg-surface-alt hover:text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col items-start gap-4 py-4">
            <div className="flex items-center gap-2 text-success">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md uppercase">
                Review Received
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface text-pretty">
              Thank you — your review has been submitted and will appear once
              our studio confirms it isn&apos;t spam.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                handleClose();
              }}
              className="rounded-sm bg-primary px-5 py-2.5 font-label text-label-md uppercase tracking-wider text-on-primary hover:bg-tertiary transition-colors duration-state-change"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Star Rating */}
            <fieldset className="flex flex-col gap-2">
              <legend
                id={ratingLegendId}
                className="font-body text-body-sm font-semibold text-on-surface"
              >
                Overall Rating
              </legend>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const selected = star <= rating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                      aria-pressed={star === rating}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border bg-surface hover:border-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          selected
                            ? "fill-tertiary text-tertiary"
                            : "text-on-surface-muted"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                <span className="ml-2 font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
                  {rating} / 5
                </span>
              </div>
            </fieldset>

            {/* Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={nameId}
                  className="font-body text-body-sm font-semibold text-on-surface"
                >
                  Display Name *
                </label>
                <input
                  id={nameId}
                  name="authorName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Alex R."
                  className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={emailId}
                  className="font-body text-body-sm font-semibold text-on-surface"
                >
                  Email (private, never shown) *
                </label>
                <input
                  id={emailId}
                  name="reviewerEmail"
                  type="email"
                  required
                  maxLength={120}
                  value={reviewerEmail}
                  onChange={(e) => setReviewerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Size & Fit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={sizeId}
                  className="font-body text-body-sm font-semibold text-on-surface"
                >
                  Size Purchased *
                </label>
                <select
                  id={sizeId}
                  name="sizePurchased"
                  value={sizePurchased}
                  onChange={(e) =>
                    setSizePurchased(e.target.value as SizeCode)
                  }
                  className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  {ALL_SIZES.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={fitId}
                  className="font-body text-body-sm font-semibold text-on-surface"
                >
                  How Did It Fit? *
                </label>
                <select
                  id={fitId}
                  name="fitRating"
                  value={fitRating}
                  onChange={(e) =>
                    setFitRating(
                      e.target.value as
                        | "runs_small"
                        | "true_to_size"
                        | "runs_large"
                    )
                  }
                  className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="runs_small">Runs Small</option>
                  <option value="true_to_size">True to Size</option>
                  <option value="runs_large">Runs Large</option>
                </select>
              </div>
            </div>

            {/* Optional metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={locationId}
                  className="font-body text-body-sm text-on-surface-muted"
                >
                  Location (optional)
                </label>
                <input
                  id={locationId}
                  name="authorLocation"
                  type="text"
                  maxLength={80}
                  value={authorLocation}
                  onChange={(e) => setAuthorLocation(e.target.value)}
                  placeholder="Portland, OR"
                  className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={heightId}
                  className="font-body text-body-sm text-on-surface-muted"
                >
                  Height (optional)
                </label>
                <input
                  id={heightId}
                  name="height"
                  type="text"
                  maxLength={30}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder={'5\'9"'}
                  className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={orderId}
                  className="font-body text-body-sm text-on-surface-muted"
                >
                  Order # (optional)
                </label>
                <input
                  id={orderId}
                  name="orderNumber"
                  type="text"
                  maxLength={50}
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="FP-1042"
                  className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Review Body */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor={bodyId}
                className="font-body text-body-sm font-semibold text-on-surface"
              >
                Your Review *
              </label>
              <textarea
                id={bodyId}
                name="body"
                required
                minLength={15}
                maxLength={1000}
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share how the Comfort Colors cotton weight, fit, and water-based print held up..."
                className="rounded-sm border border-border bg-surface px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
              />
            </div>

            {/* Accessible Honeypot (invisible to humans, labeled for DOM/Axe hygiene) */}
            <div className="sr-only">
              <label htmlFor={websiteId}>Leave this field blank</label>
              <input
                id={websiteId}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-sm border border-error bg-surface-alt px-3 py-2 font-body text-body-sm text-error"
              >
                {errorMessage}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-sm border border-border bg-surface-card px-4 py-2.5 font-label text-label-md uppercase text-on-surface hover:border-primary transition-colors duration-state-change"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-sm bg-primary px-6 py-2.5 font-label text-label-md uppercase tracking-wider text-on-primary hover:bg-tertiary disabled:opacity-60 transition-colors duration-state-change"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
