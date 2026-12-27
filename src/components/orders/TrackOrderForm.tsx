"use client";

import * as React from "react";
import Link from "next/link";
import { PackageSearch } from "lucide-react";

export function TrackOrderForm() {
  const baseId = React.useId();

  const [orderNumber, setOrderNumber] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [notFoundInfo, setNotFoundInfo] = React.useState<{
    orderNumber: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setNotFoundInfo(null);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        orderNumber?: string;
        fieldErrors?: Record<string, string[] | undefined>;
      };

      if (res.status === 404) {
        setNotFoundInfo({
          orderNumber: payload.orderNumber ?? orderNumber.trim().toUpperCase(),
          message:
            payload.message ??
            "We couldn't find an order matching that order number and email.",
        });
        return;
      }

      if (!res.ok) {
        const firstFieldErr = payload.fieldErrors
          ? Object.values(payload.fieldErrors).flat().find(Boolean)
          : undefined;
        setErrorMessage(
          firstFieldErr ??
            payload.error ??
            "Unable to look up that order. Please double-check your details."
        );
        return;
      }
    } catch {
      setErrorMessage("Network error while looking up your order. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const orderId = `${baseId}-order-number`;
  const emailId = `${baseId}-email`;

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-sm border border-border bg-surface-card p-6 flex flex-col gap-4"
      >
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <PackageSearch
            className="h-5 w-5 text-tertiary shrink-0"
            aria-hidden="true"
          />
          <h2 className="font-headline text-headline-md text-on-surface">
            Guest Order Lookup
          </h2>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor={orderId}
            className="font-body text-body-sm font-semibold text-on-surface"
          >
            Order Number *
          </label>
          <input
            id={orderId}
            name="orderNumber"
            type="text"
            required
            minLength={3}
            maxLength={50}
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="FP-1042"
            className="rounded-sm border border-border bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor={emailId}
            className="font-body text-body-sm font-semibold text-on-surface"
          >
            Email Used at Checkout *
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="rounded-sm border border-border bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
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

        <div className="pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary hover:text-on-tertiary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {submitting ? "Checking..." : "Look Up Order"}
          </button>
        </div>
      </form>

      {notFoundInfo && (
        <div
          role="status"
          className="rounded-sm border border-border bg-surface-alt p-5 flex flex-col gap-3"
        >
          <span className="font-label text-label-sm uppercase text-tertiary">
            Order Not Found · {notFoundInfo.orderNumber}
          </span>
          <p className="font-body text-body-sm text-on-surface text-pretty">
            {notFoundInfo.message}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/contact"
              className="font-label text-label-sm uppercase text-on-surface underline underline-offset-4 hover:text-tertiary"
            >
              Contact Support →
            </Link>
            <Link
              href="/shipping"
              className="font-label text-label-sm uppercase text-on-surface-muted underline underline-offset-4 hover:text-tertiary"
            >
              Shipping Timelines →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
