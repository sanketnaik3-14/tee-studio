import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Field & Press Studio collects, uses, and protects your personal information for US apparel orders, plus your California and US state privacy rights.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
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
              Privacy Policy
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Effective Date · December 2026
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Privacy Policy
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Field &amp; Press Studio respects your privacy. This plain-English
              policy explains what information we collect when you browse or
              place a US order, which service providers process it, and how you
              can access or delete your data.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-8 max-w-prose font-body text-body-md text-on-surface-muted text-pretty">
        <section className="flex flex-col gap-2">
          <h2 className="font-headline text-headline-md text-on-surface">
            1. Information We Collect
          </h2>
          <p>
            When you place an order or contact our studio, we collect only the
            details necessary to fulfill your request: your name, US shipping
            and billing addresses, email address, order line items, and support
            correspondence. Payment card numbers are tokenized and processed
            directly by our PCI-compliant payment processor—we never store full
            credit card numbers on our servers.
          </p>
        </section>

        <section className="flex flex-col gap-2 pt-4 border-t border-border">
          <h2 className="font-headline text-headline-md text-on-surface">
            2. Third-Party Service Providers
          </h2>
          <p>
            We do not sell your personal information. We share only the minimum
            order details required with trusted processors that operate our
            storefront and US fulfillment:
          </p>
          <ul className="list-disc pl-5 flex flex-col gap-1.5">
            <li>
              <strong className="text-on-surface">Payment Processor:</strong>{" "}
              Handles encrypted checkout, Apple Pay / Google Pay, fraud checks,
              and refunds.
            </li>
            <li>
              <strong className="text-on-surface">
                Printify US Fulfillment Network:
              </strong>{" "}
              Receives your name, shipping address, and garment specifications
              strictly to print and ship your order within the United States.
            </li>
            <li>
              <strong className="text-on-surface">
                Transactional Email Provider:
              </strong>{" "}
              Sends order confirmations, shipping tracking updates, and customer
              support replies.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2 pt-4 border-t border-border">
          <h2 className="font-headline text-headline-md text-on-surface">
            3. Cookies &amp; Browser Storage
          </h2>
          <p>
            We use browser <code className="text-on-surface">localStorage</code>{" "}
            to keep items in your shopping bag between page visits and essential
            cookies to keep checkout secure and reliable. You can clear browser
            storage or disable non-essential cookies in your browser settings at
            any time.
          </p>
        </section>

        <section className="flex flex-col gap-2 pt-4 border-t border-border">
          <h2 className="font-headline text-headline-md text-on-surface">
            4. Your California &amp; US State Privacy Rights
          </h2>
          <p>
            Residents of California (under the CCPA/CPRA) and other US states
            with consumer privacy statutes have the right to request access to
            the personal information we hold about them, request correction of
            inaccurate details, or request deletion of their personal data
            (subject to legal tax and accounting retention obligations). We will
            never discriminate against you for exercising your privacy rights.
          </p>
          <p>
            To submit an access, correction, or deletion request, email{" "}
            <a
              href="mailto:support@fieldandpress.com"
              className="text-on-surface underline underline-offset-4 hover:text-tertiary"
            >
              support@fieldandpress.com
            </a>{" "}
            with the subject line &ldquo;Privacy Request.&rdquo; We verify
            requests via the email address associated with your order and reply
            promptly.
          </p>
        </section>
      </div>
    </article>
  );
}
