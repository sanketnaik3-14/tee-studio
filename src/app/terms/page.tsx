import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing USD pricing, made-to-order US printing, intellectual property, and liability for Field & Press Studio.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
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
              Terms of Service
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Effective Date · December 2026
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Terms of Service
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              By accessing or purchasing from Field &amp; Press Studio, you
              agree to the terms below regarding pricing, made-to-order US
              fulfillment, and intellectual property.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-8 max-w-prose font-body text-body-md text-on-surface-muted text-pretty">
        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-on-surface">
            1. Pricing, Currency &amp; Taxes
          </h2>
          <p>
            All prices are listed in United States Dollars (USD). Standard US
            shipping is $4.95 flat rate, or free on orders of $50.00 or more,
            and applicable US sales tax is calculated at checkout. We reserve
            the right to correct typographical pricing errors prior to
            fulfillment.
          </p>
        </section>

        <section className="flex flex-col gap-2 pt-4 border-t border-border">
          <h2 className="font-headline text-headline-md text-on-surface">
            2. Made-to-Order Acceptance &amp; Fulfillment
          </h2>
          <p>
            Every apparel item is custom-printed to order in the United States
            after your order is confirmed. By completing checkout, you
            acknowledge our{" "}
            <Link
              href="/shipping"
              className="text-on-surface underline underline-offset-4 hover:text-tertiary"
            >
              Shipping &amp; Delivery timelines
            </Link>{" "}
            and{" "}
            <Link
              href="/returns"
              className="text-on-surface underline underline-offset-4 hover:text-tertiary"
            >
              Returns &amp; 30-Day Quality Guarantee
            </Link>
            , including standard ±1.5&quot; garment-dyed production tolerances
            and subtle pigment-dye variations natural to Comfort Colors 1717
            cotton blanks.
          </p>
        </section>

        <section className="flex flex-col gap-2 pt-4 border-t border-border">
          <h2 className="font-headline text-headline-md text-on-surface">
            3. Intellectual Property
          </h2>
          <p>
            All original graphic designs, editorial copy, photography, and brand
            elements displayed on this storefront are the intellectual property
            of Field &amp; Press Studio or its licensors. You may not copy,
            reproduce, redistribute, or commercially exploit our artwork or
            product imagery without prior written permission.
          </p>
        </section>

        <section className="flex flex-col gap-2 pt-4 border-t border-border">
          <h2 className="font-headline text-headline-md text-on-surface">
            4. Limitation of Liability
          </h2>
          <p>
            To the fullest extent permitted by applicable law, Field &amp; Press
            Studio is not liable for indirect, incidental, or consequential
            damages arising from your use of the storefront or carrier delays
            outside our reasonable control. Our total liability for any order
            claim shall not exceed the purchase price you paid for the affected
            item.
          </p>
        </section>

        <section className="flex flex-col gap-2 pt-4 border-t border-border">
          <h2 className="font-headline text-headline-md text-on-surface">
            5. Governing Law &amp; Contact
          </h2>
          <p>
            These Terms are governed by the laws of{" "}
            <span className="text-on-surface font-medium">
              [Governing Jurisdiction — update upon entity confirmation]
            </span>
            , without regard to conflict-of-law principles. Questions about
            these terms may be sent to{" "}
            <a
              href="mailto:support@fieldandpress.com"
              className="text-on-surface underline underline-offset-4 hover:text-tertiary"
            >
              support@fieldandpress.com
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
