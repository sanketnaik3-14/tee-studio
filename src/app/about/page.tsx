import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About the Studio",
  description:
    "Field & Press Studio is a curated graphic tee gallery printed to order in the US on Comfort Colors 1717 garment-dyed 6.1 oz ring-spun cotton.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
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
              About the Studio
            </span>
          </nav>

          <div className="flex flex-col gap-2 max-w-prose">
            <span className="font-label text-label-sm uppercase text-tertiary">
              Field &amp; Press Studio
            </span>
            <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface">
              Curated Graphic Tees, Without the Clutter
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted text-pretty">
              Field &amp; Press Studio was created for people who love specific
              worlds—indie bookstores, regional folklore, desert Americana,
              botanical field guides, and quiet weekend hobbies—but are tired of
              thin blanks and generic novelty clip art.
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-studio px-4 lg:px-6 py-10 lg:py-16 flex flex-col gap-10 max-w-prose">
        <section className="flex flex-col gap-3">
          <span className="font-label text-label-sm uppercase text-tertiary">
            01 · Our Curated Gallery Approach
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Organized Like a Museum Shop
          </h2>
          <p className="font-body text-body-md text-on-surface-muted text-pretty">
            Instead of flooding thousands of auto-generated designs into an
            unsearchable feed, we curate focused collections organized into
            clear categories—from Bookish Shirts and Western Graphic Tees to
            Mothman &amp; Cryptids—and let you filter across print style,
            format, mood, and garment dye color in seconds.
          </p>
        </section>

        <section className="flex flex-col gap-3 pt-6 border-t border-border">
          <span className="font-label text-label-sm uppercase text-tertiary">
            02 · The Blank &amp; Print Standard
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Comfort Colors 1717 &amp; Water-Based US DTG
          </h2>
          <div className="flex flex-col gap-3 font-body text-body-md text-on-surface-muted text-pretty">
            <p>
              Great artwork only lasts when the shirt beneath it feels right. We
              standardize our apparel line on the{" "}
              <strong className="text-on-surface">
                Comfort Colors 1717 (6.1 oz / 207 GSM) 100% ring-spun US cotton
              </strong>{" "}
              garment-dyed tee—chosen for its substantial drape, soft broken-in
              hand feel, and structured ribbed collar.
            </p>
            <p>
              Every order is printed to order in the United States using matte
              water-based DTG inks via our Printify Choice fulfillment network.
              Printing to order eliminates deadstock waste while keeping
              delivery transparent (2–5 business days production plus 3–5
              business days standard US transit).
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-4 pt-6 border-t border-border">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/collections"
              className="inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary hover:text-on-tertiary"
            >
              Browse All Collections
            </Link>
            <Link
              href="/size-guide"
              className="inline-flex items-center justify-center rounded-sm border border-border bg-surface-card px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-surface-alt"
            >
              Read Size &amp; Care Guide
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
