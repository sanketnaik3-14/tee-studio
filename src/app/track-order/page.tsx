import type { Metadata } from "next";
import Link from "next/link";
import { TrackOrderForm } from "@/components/orders/TrackOrderForm";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check US print-to-order production status and carrier tracking updates for your Field & Press Studio order.",
  alternates: {
    canonical: "/track-order",
  },
};

export default function TrackOrderPage() {
  return (
    <article className="flex-1 bg-surface">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-10 flex flex-col gap-4">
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
              Track Your Order
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Guest Order Status
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Track Your Order
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Enter your order number and checkout email to look up your US
              print-to-order status. You&apos;ll also receive an automatic
              tracking email the moment your package ships.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-6">
            <TrackOrderForm />
          </div>

          <aside className="lg:col-span-6 flex flex-col gap-5 rounded-sm border border-border bg-surface-alt p-6">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-tertiary">
                How Tracking Works
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                From US Press to Your Door
              </h2>
            </div>

            <ol className="flex flex-col gap-4 border-t border-border pt-4 font-body text-body-sm text-on-surface-muted">
              <li className="flex flex-col gap-0.5">
                <strong className="font-label text-label-sm uppercase text-on-surface">
                  1 · Order Confirmed
                </strong>
                <span>
                  Your order enters our US print queue and you receive an order
                  number by email.
                </span>
              </li>
              <li className="flex flex-col gap-0.5">
                <strong className="font-label text-label-sm uppercase text-on-surface">
                  2 · Printed to Order (2–5 Business Days)
                </strong>
                <span>
                  Your Comfort Colors 1717 tee is printed with water-based DTG
                  inks and inspected before bagging.
                </span>
              </li>
              <li className="flex flex-col gap-0.5">
                <strong className="font-label text-label-sm uppercase text-on-surface">
                  3 · US Carrier Transit (3–5 Business Days)
                </strong>
                <span>
                  Once dispatched, live tracking links are emailed directly to
                  you. Live self-service webhook tracking activates here once
                  checkout opens.
                </span>
              </li>
            </ol>

            <div className="pt-4 border-t border-border flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="font-label text-label-sm uppercase text-on-surface underline underline-offset-4 hover:text-tertiary"
              >
                Need Help? Contact Us →
              </Link>
              <Link
                href="/shipping"
                className="font-label text-label-sm uppercase text-on-surface-muted underline underline-offset-4 hover:text-tertiary"
              >
                Full Shipping Policy →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
