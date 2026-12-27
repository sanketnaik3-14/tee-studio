import type { Metadata } from "next";
import Link from "next/link";
import {
  COMFORT_COLORS_1717_MEASUREMENTS,
  GARMENT_CARE_SUMMARY,
  GARMENT_TOLERANCE_NOTE,
} from "@/lib/catalog-types";

export const metadata: Metadata = {
  title: "Size & Fabric Care Guide",
  description:
    "Comfort Colors 1717 flat garment measurements in inches and centimeters, relaxed unisex fit notes, and water-based DTG washing instructions.",
  alternates: {
    canonical: "/size-guide",
  },
};

export default function SizeGuidePage() {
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
              Size &amp; Fabric Guide
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Comfort Colors 1717 · 6.1 oz (207 GSM) US Cotton
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Size &amp; Fabric Care Guide
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Every Field &amp; Press tee is printed to order in the US on the
              garment-dyed Comfort Colors 1717 relaxed unisex heavyweight blank.
              Compare the flat garment dimensions below against a favorite tee
              you already own.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-12">
        {/* Measurement Table */}
        <section className="max-w-prose flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-tertiary">
              01 · Flat Garment Measurements
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Comfort Colors 1717 Size Chart (in / cm)
            </h2>
          </div>

          <div className="overflow-x-auto rounded-sm border border-border bg-surface-card">
            <table className="w-full text-left font-body text-body-sm border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-alt font-label text-label-sm uppercase text-on-surface-muted">
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Chest Width (in / cm)</th>
                  <th className="px-4 py-3">Body Length (in / cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                {COMFORT_COLORS_1717_MEASUREMENTS.map((row) => (
                  <tr key={row.size}>
                    <td className="px-4 py-3 font-semibold text-on-surface">
                      {row.size}
                    </td>
                    <td className="px-4 py-3 text-on-surface">
                      {row.chestIn} / {row.chestCm} cm
                    </td>
                    <td className="px-4 py-3 text-on-surface">
                      {row.lengthIn} / {row.lengthCm} cm
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="rounded-sm border border-border bg-surface-alt px-4 py-3 font-body text-body-sm text-on-surface-muted">
            {GARMENT_TOLERANCE_NOTE}
          </p>
        </section>

        {/* How to Measure & Fit Notes */}
        <section className="max-w-prose flex flex-col gap-4 pt-8 border-t border-border">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-tertiary">
              02 · Fit &amp; How to Measure
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Finding Your Relaxed Unisex Fit
            </h2>
          </div>

          <div className="flex flex-col gap-3 font-body text-body-md text-on-surface-muted text-pretty">
            <p>
              Comfort Colors 1717 tees are cut in a classic relaxed unisex
              silhouette that runs true to size for most wearers. For a roomier,
              oversized drape, size up one from your usual unisex size.
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-2">
              <li>
                <strong className="text-on-surface">Chest Width:</strong> Lay a
                favorite tee flat on a table and measure straight across the
                chest 1&quot; below the armhole from left seam to right seam.
              </li>
              <li>
                <strong className="text-on-surface">Body Length:</strong>{" "}
                Measure straight down from the highest point of the shoulder
                seam beside the collar to the bottom hem.
              </li>
              <li>
                <strong className="text-on-surface">Pre-Shrunk Jersey:</strong>{" "}
                Garment-dyed 100% ring-spun US cotton is already washed during
                the dye process, so minimal shrinkage occurs when cared for
                properly.
              </li>
            </ul>
          </div>
        </section>

        {/* Care Instructions (#care anchor) */}
        <section
          id="care"
          className="scroll-mt-24 max-w-prose flex flex-col gap-4 pt-8 border-t border-border"
        >
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-tertiary">
              03 · Fabric &amp; Print Care
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Caring for Water-Based DTG Prints
            </h2>
          </div>

          <p className="font-body text-body-md text-on-surface-muted text-pretty">
            We print with breathable, matte water-based DTG inks cured directly
            into 6.1 oz (207 GSM) ring-spun US cotton. Follow these care steps
            to keep both the garment dye and artwork crisp for years:
          </p>

          <div className="rounded-sm border border-border bg-surface-alt p-5 flex flex-col gap-3">
            <p className="font-label text-label-md uppercase text-on-surface">
              {GARMENT_CARE_SUMMARY}
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-1.5 font-body text-body-sm text-on-surface-muted">
              <li>
                Machine wash cold (max 30°C / 90°F), turned inside out, with
                similar pigment-dyed colors.
              </li>
              <li>Use gentle, non-chlorine detergent; do not use bleach.</li>
              <li>Tumble dry on low heat or hang dry away from direct heat.</li>
              <li>Do not dry-clean, and do not iron directly over the print.</li>
            </ul>
          </div>

          <p className="font-body text-body-sm text-on-surface-muted">
            Still unsure between two sizes?{" "}
            <Link
              href="/contact"
              className="text-on-surface underline underline-offset-4 hover:text-tertiary"
            >
              Contact our studio team
            </Link>{" "}
            before ordering—we&apos;re happy to help you pick the right fit.
          </p>
        </section>
      </div>
    </article>
  );
}
