import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex-1 bg-surface">
      <div className="mx-auto max-w-studio px-4 lg:px-6 py-16 lg:py-24 flex flex-col items-start gap-6 max-w-prose">
        <span className="font-label text-label-sm uppercase text-tertiary">
          404 · Edition Not Found
        </span>
        <h1 className="font-headline text-headline-display-mobile lg:text-headline-display text-on-surface text-balance">
          This print edition isn&apos;t in our archive
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted text-pretty">
          The collection or shirt you requested may have been archived, drafted,
          or moved. Explore our live small-batch exhibitions below.
        </p>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href="/collections"
            className="inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-primary transition-colors duration-state-change hover:bg-tertiary hover:text-on-tertiary"
          >
            Browse All Themes
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-sm border border-border bg-surface-card px-6 py-3.5 font-label text-label-md uppercase tracking-wider text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-surface-alt"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
