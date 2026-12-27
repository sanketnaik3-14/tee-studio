import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Returns & 30-Day Quality Guarantee",
  description:
    "Field & Press Studio's 30-day Print & Quality Guarantee: free reprint or full refund for damaged, misprinted, or wrong items, plus transparent made-to-order policy.",
  alternates: {
    canonical: "/returns",
  },
};

export default function ReturnsPage() {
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
              Returns &amp; Quality Guarantee
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              30-Day Print &amp; Quality Guarantee
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Returns &amp; Quality Guarantee
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Every shirt is printed individually to order in the United States.
              We stand behind print accuracy and garment integrity with a
              straightforward 30-day guarantee—no return shipping hoops when
              something arrives flawed.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-10 max-w-prose">
        <section className="flex flex-col gap-3">
          <span className="font-label text-label-sm uppercase text-tertiary">
            01 · Covered Free Reprint or Full Refund
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            30-Day Print &amp; Quality Guarantee
          </h2>
          <div className="flex flex-col gap-3 font-body text-body-md text-on-surface-muted text-pretty">
            <p>
              If your tee arrives with any production or fulfillment defect,
              contact us within{" "}
              <strong className="text-on-surface">30 days of delivery</strong>{" "}
              for a free reprint or a full refund—whichever you prefer. No
              return shipment is required.
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-2">
              <li>
                <strong className="text-on-surface">
                  Damaged or Defective Garment:
                </strong>{" "}
                Holes, torn seams, stains, or shipping transit damage.
              </li>
              <li>
                <strong className="text-on-surface">
                  Misprints &amp; Print Alignment:
                </strong>{" "}
                Blurry/smudged ink, missing color channels, or graphics visibly
                off-center by more than 0.5&quot;.
              </li>
              <li>
                <strong className="text-on-surface">
                  Wrong Item Received:
                </strong>{" "}
                Incorrect design, shirt color, or size compared to your order
                confirmation.
              </li>
            </ul>
            <p className="rounded-sm border border-border bg-surface-alt px-4 py-3 text-body-sm">
              <strong className="text-on-surface">How to file a claim:</strong>{" "}
              Email{" "}
              <a
                href="mailto:support@fieldandpress.com"
                className="text-on-surface underline underline-offset-4 hover:text-tertiary"
              >
                support@fieldandpress.com
              </a>{" "}
              within 30 days of delivery with your order number and a clear
              photo of the garment laying flat showing the issue (and size
              label, if applicable). We respond within 1 business day.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-3 pt-6 border-t border-border">
          <span className="font-label text-label-sm uppercase text-tertiary">
            02 · Made-to-Order Policy
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Size &amp; Color Changes
          </h2>
          <div className="flex flex-col gap-3 font-body text-body-md text-on-surface-muted text-pretty">
            <p>
              Because each Field &amp; Press shirt is custom-printed to order
              specifically for your chosen design, garment dye color, and size,
              we do not hold warehouse inventory for traditional size or color
              exchanges and cannot accept returns for buyer&apos;s remorse or
              ordering the wrong size.
            </p>
            <p>
              To help you order with confidence the first time, every product
              page includes exact flat chest and length measurements (in inches
              and centimeters) for the Comfort Colors 1717 blank. Review our{" "}
              <Link
                href="/size-guide"
                className="text-on-surface underline underline-offset-4 hover:text-tertiary"
              >
                Size &amp; Fabric Guide
              </Link>{" "}
              before placing your order—and remember that natural garment-dyed
              blanks may vary by up to ±1.5&quot; and carry subtle pigment-dye
              shading variations unique to Comfort Colors 1717.
            </p>
            <p>
              If you ordered the wrong size by mistake and need to reorder, reach
              out to{" "}
              <a
                href="mailto:support@fieldandpress.com"
                className="text-on-surface underline underline-offset-4 hover:text-tertiary"
              >
                support@fieldandpress.com
              </a>{" "}
              and we will do our best to help with a one-time courtesy discount
              on your replacement size.
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-3 pt-6 border-t border-border">
          <span className="font-label text-label-sm uppercase text-tertiary">
            03 · Cancellations &amp; Shipping Addresses
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Order Edits &amp; Incorrect Addresses
          </h2>
          <div className="flex flex-col gap-3 font-body text-body-md text-on-surface-muted text-pretty">
            <p>
              <strong className="text-on-surface">
                Quick Cancellation Window:
              </strong>{" "}
              Orders enter our US production queue shortly after confirmation.
              Email us immediately if you need to adjust a size, color, or
              address—if production has not yet started, we can cancel or edit
              the order at no cost.
            </p>
            <p>
              <strong className="text-on-surface">
                Incorrect or Undeliverable Addresses:
              </strong>{" "}
              Customers are responsible for entering an accurate, deliverable US
              shipping address at checkout. Orders returned to our fulfillment
              facility due to an insufficient or incorrect address require a new
              shipping payment to reship and are not eligible for free
              replacement.
            </p>
          </div>
        </section>
      </div>
    </article>
  );
}
