import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach Field & Press Studio support for sizing help, order questions, or 30-day Print & Quality Guarantee requests. We reply within 1 business day.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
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
              Contact Us
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Customer Care · 1-Business-Day Response
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Contact Field &amp; Press Studio
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Have a question about sizing, shipping timelines, or an existing
              order? Send us a note below or email our team directly—every
              message is answered within one business day (Monday–Friday).
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 cols: Interactive Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          {/* Right 5 cols: Direct Email, Business Info & Quick Links */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            <section className="rounded-sm border border-border bg-surface-card p-6 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-tertiary">
                  Monitored Support Email
                </span>
                <a
                  href="mailto:support@fieldandpress.com"
                  className="font-headline text-headline-md text-on-surface underline underline-offset-4 hover:text-tertiary transition-colors duration-state-change"
                >
                  support@fieldandpress.com
                </a>
              </div>
              <p className="font-body text-body-sm text-on-surface-muted">
                Response window: within 1 business day (Monday–Friday, US
                business hours). For quality guarantee claims, please include
                your order number and a clear photo of the item.
              </p>
            </section>

            <section className="rounded-sm border border-border bg-surface-alt p-5 flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Studio Business Information
              </span>
              <p className="font-body text-body-sm text-on-surface">
                [Registered Business Legal Name &amp; Address — update before
                Stripe/GMC submission]
              </p>
              <p className="font-body text-body-sm text-on-surface-muted">
                All apparel is printed to order and shipped directly from our US
                fulfillment partners; do not send return packages to our mailing
                address without contacting support first.
              </p>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-headline-md text-on-surface">
                Helpful Quick Links
              </h2>
              <div className="flex flex-col gap-2">
                <Link
                  href="/track-order"
                  className="rounded-sm border border-border bg-surface-card px-4 py-3 font-body text-body-sm font-semibold text-on-surface hover:border-primary hover:text-tertiary transition-colors duration-state-change"
                >
                  Track Your Order →
                </Link>
                <Link
                  href="/shipping"
                  className="rounded-sm border border-border bg-surface-card px-4 py-3 font-body text-body-sm font-semibold text-on-surface hover:border-primary hover:text-tertiary transition-colors duration-state-change"
                >
                  Shipping &amp; Delivery →
                </Link>
                <Link
                  href="/returns"
                  className="rounded-sm border border-border bg-surface-card px-4 py-3 font-body text-body-sm font-semibold text-on-surface hover:border-primary hover:text-tertiary transition-colors duration-state-change"
                >
                  Returns &amp; Quality Guarantee →
                </Link>
                <Link
                  href="/size-guide"
                  className="rounded-sm border border-border bg-surface-card px-4 py-3 font-body text-body-sm font-semibold text-on-surface hover:border-primary hover:text-tertiary transition-colors duration-state-change"
                >
                  Size &amp; Fabric Guide →
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </article>
  );
}
