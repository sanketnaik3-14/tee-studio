import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description:
    "US-only print-to-order shipping rates, production timelines (2–5 business days), transit windows (3–5 business days), and lost-package coverage.",
  alternates: {
    canonical: "/shipping",
  },
};

export default function ShippingPage() {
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
              Shipping &amp; Delivery
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              US-Only Fulfillment · Printed to Order
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Shipping &amp; Delivery
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Every Field &amp; Press graphic tee is printed to order in the
              United States through our vetted US print partners (Printify
              Choice). We currently ship exclusively to United States addresses.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-10 max-w-prose">
        <section className="flex flex-col gap-3">
          <span className="font-label text-label-sm uppercase text-tertiary">
            01 · Rates &amp; Free Shipping Threshold
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Simple Flat-Rate US Shipping
          </h2>
          <dl className="rounded-sm border border-border bg-surface-card divide-y divide-border font-body text-body-sm">
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
              <dt className="text-on-surface-muted">Standard US Shipping</dt>
              <dd className="font-semibold text-on-surface tabular-nums">
                $4.95 flat rate
              </dd>
            </div>
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
              <dt className="text-on-surface-muted">Orders $50.00 and above</dt>
              <dd className="font-semibold text-success">FREE US Shipping</dd>
            </div>
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
              <dt className="text-on-surface-muted">Fulfillment Region</dt>
              <dd className="font-semibold text-on-surface">
                United States only (50 US states &amp; DC)
              </dd>
            </div>
          </dl>
        </section>

        <section className="flex flex-col gap-3 pt-6 border-t border-border">
          <span className="font-label text-label-sm uppercase text-tertiary">
            02 · Production &amp; Transit Timeline
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            When Your Order Arrives
          </h2>
          <div className="flex flex-col gap-3 font-body text-body-md text-on-surface-muted text-pretty">
            <p>
              Because each shirt is individually printed to order rather than
              pulled from an overproduced warehouse, total delivery time
              combines production and carrier transit:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-2">
              <li>
                <strong className="text-on-surface">
                  US Print-to-Order Production:
                </strong>{" "}
                2–5 business days (Monday–Friday, excluding US federal
                holidays).
              </li>
              <li>
                <strong className="text-on-surface">
                  Standard US Carrier Transit:
                </strong>{" "}
                3–5 business days once dispatched, with live tracking emailed to
                you automatically.
              </li>
              <li>
                <strong className="text-on-surface">
                  Total Estimated Window:
                </strong>{" "}
                Typically 5–10 business days (displayed as a specific calendar
                date range on every product page and inside your bag).
              </li>
            </ul>
          </div>
        </section>

        <section className="flex flex-col gap-3 pt-6 border-t border-border">
          <span className="font-label text-label-sm uppercase text-tertiary">
            03 · Delay Notice &amp; Lost Packages
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Our Delay &amp; Delivery Commitments
          </h2>
          <div className="flex flex-col gap-3 font-body text-body-md text-on-surface-muted text-pretty">
            <p>
              <strong className="text-on-surface">
                FTC Delay Notification:
              </strong>{" "}
              If an unexpected production or blank-stock delay ever prevents us
              from shipping your order within our stated timeline, we will
              notify you promptly by email with a revised shipping estimate and
              offer you the option to wait or cancel for a prompt full refund.
            </p>
            <p>
              <strong className="text-on-surface">
                Lost-in-Transit Window:
              </strong>{" "}
              If a shipped order has not been delivered within{" "}
              <strong className="text-on-surface">30 calendar days</strong> of
              its dispatch date (or tracking stops updating with no delivery
              confirmation), email{" "}
              <a
                href="mailto:support@fieldandpress.com"
                className="text-on-surface underline underline-offset-4 hover:text-tertiary"
              >
                support@fieldandpress.com
              </a>{" "}
              with your order number. We will confirm the address and send a
              free replacement or issue a full refund.
            </p>
            <p>
              Please double-check your shipping address at checkout—see our{" "}
              <Link
                href="/returns"
                className="text-on-surface underline underline-offset-4 hover:text-tertiary"
              >
                Returns &amp; Quality Guarantee
              </Link>{" "}
              for details on incorrect or undeliverable addresses.
            </p>
          </div>
        </section>
      </div>
    </article>
  );
}
