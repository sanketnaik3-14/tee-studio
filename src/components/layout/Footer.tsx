import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-surface-alt border-t border-border">
      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-border">
          <div className="flex flex-col gap-2">
            <h4 className="font-label text-label-md uppercase text-on-surface">
              Collections Directory
            </h4>
            <ul className="flex flex-col gap-1 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/collections/bookish-shirts"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Bookish Shirts
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/western-graphic-tees"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Western Graphic Tees
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/mothman-shirts"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Mothman &amp; Cryptids
                </Link>
              </li>
              <li>
                <Link
                  href="/collections"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  All 100+ Niche Themes
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="font-label text-label-md uppercase text-on-surface">
              Fabric &amp; Sizing
            </h4>
            <ul className="flex flex-col gap-1 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/#blank-standard"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  240 GSM Combed Jersey
                </Link>
              </li>
              <li>
                <Link
                  href="/products/point-pleasant-mothman-field-guide-tee"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Flat Garment Measurements
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/bookish-shirts?fit=boxy-heavyweight"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Relaxed vs. Boxy Fit Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/bookish-shirts#studio-notes"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Water-Based Ink Care
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="font-label text-label-md uppercase text-on-surface">
              Shipping &amp; 30-Day Returns
            </h4>
            <ul className="flex flex-col gap-1 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/#blank-standard"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  US Production &amp; Dispatch
                </Link>
              </li>
              <li>
                <Link
                  href="/products/point-pleasant-mothman-field-guide-tee"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Estimated Delivery Dates
                </Link>
              </li>
              <li>
                <Link
                  href="/#blank-standard"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  30-Day Fit Exchanges
                </Link>
              </li>
              <li>
                <Link
                  href="/collections"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Track an Edition
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="font-label text-label-md uppercase text-on-surface">
              About the Studio
            </h4>
            <ul className="flex flex-col gap-1 font-body text-body-sm text-on-surface-muted">
              <li>
                <Link
                  href="/collections"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Independent Illustrators
                </Link>
              </li>
              <li>
                <Link
                  href="/#blank-standard"
                  className="hover:text-tertiary transition-colors duration-state-change"
                >
                  Our Print Studio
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
            © 2026 Field &amp; Press Studio. Independent Print Apparel.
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
