import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-surface-alt border-t border-border">
      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-border">
          <div className="flex flex-col gap-2">
            <h2 className="font-label text-label-md uppercase text-on-surface">
              Shop
            </h2>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/categories"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  All Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/collections"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  All Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/colors"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Shop by Color
                </Link>
              </li>
              <li>
                <Link
                  href="/moods"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Shop by Mood
                </Link>
              </li>
              <li>
                <Link
                  href="/styles"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Shop by Art Style
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Shop All Tees
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-label text-label-md uppercase text-on-surface">
              Fit &amp; Studio
            </h2>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/size-guide"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Size &amp; Fit Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/size-guide#care"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Fabric &amp; Print Care
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  About the Studio
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-label text-label-md uppercase text-on-surface">
              Customer Care
            </h2>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/shipping"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link
                  href="/returns"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Returns &amp; Quality Guarantee
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-label text-label-md uppercase text-on-surface">
              Policies
            </h2>
            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href="mailto:support@fieldandpress.com"
                  className="text-on-surface hover:text-tertiary transition-colors duration-state-change"
                >
                  support@fieldandpress.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Express Checkout Trust Strip */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-surface-muted">
            © 2026 Field &amp; Press Studio. Printed to Order in the US.
          </p>

          <div
            className="flex flex-wrap items-center gap-2"
            aria-label="Express Checkout methods"
          >
            <span className="font-label text-label-sm uppercase text-on-surface-muted mr-1">
              Express Checkout
            </span>
            <span className="px-2 py-1 rounded-sm border border-border bg-surface-card font-label text-label-sm text-on-surface">
              Apple Pay
            </span>
            <span className="px-2 py-1 rounded-sm border border-border bg-surface-card font-label text-label-sm text-on-surface">
              Google Pay
            </span>
            <span className="px-2 py-1 rounded-sm border border-border bg-surface-card font-label text-label-sm text-on-surface">
              Visa
            </span>
            <span className="px-2 py-1 rounded-sm border border-border bg-surface-card font-label text-label-sm text-on-surface">
              Mastercard
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
