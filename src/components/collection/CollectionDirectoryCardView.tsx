import Image from "next/image";
import Link from "next/link";
import {
  COLOR_SWATCHES,
  formatArtStyleLabel,
  formatMoodLabel,
  type CollectionDirectoryCard,
} from "@/lib/catalog-types";

interface CollectionDirectoryCardViewProps {
  card: CollectionDirectoryCard;
}

export function CollectionDirectoryCardView({
  card,
}: CollectionDirectoryCardViewProps) {
  const motifLabels = (card.subThemes ?? [])
    .filter((st) => st.slug !== "all")
    .map((st) => st.label);

  const styleLabels = card.artStyles.map((s) => formatArtStyleLabel(s));
  const moodLabels = card.moods.map((m) => formatMoodLabel(m));
  const stylesAndMoods = [...styleLabels, ...moodLabels];

  return (
    <Link
      href={`/collections/${card.slug}`}
      className="group flex flex-col overflow-hidden rounded-sm border border-border bg-surface-card transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary h-full"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-surface-alt">
        <Image
          src={card.heroImage}
          alt={card.heroAlt}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-tertiary tabular-nums">
            {card.parentName ? `${card.parentName.toUpperCase()} · ` : ""}
            {card.activeProductCount}{" "}
            {card.activeProductCount === 1 ? "DESIGN" : "DESIGNS"}
          </span>
          <h3 className="font-headline text-headline-md text-on-surface group-hover:text-tertiary transition-colors duration-state-change">
            {card.name}
          </h3>
          <p className="font-body text-body-sm text-on-surface-muted line-clamp-2 text-pretty">
            {card.description}
          </p>
        </div>

        <dl className="mt-auto pt-3 border-t border-border flex flex-col gap-2 font-body text-body-sm">
          {motifLabels.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <dt className="font-label text-label-sm uppercase text-on-surface-muted shrink-0">
                Motifs:
              </dt>
              <dd className="text-on-surface">
                {motifLabels.slice(0, 3).join(" · ")}
              </dd>
            </div>
          )}

          {stylesAndMoods.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <dt className="font-label text-label-sm uppercase text-on-surface-muted shrink-0">
                Style &amp; Vibe:
              </dt>
              <dd className="text-on-surface">
                {stylesAndMoods.slice(0, 4).join(" · ")}
              </dd>
            </div>
          )}

          {card.colors.length > 0 && (
            <div className="flex items-center gap-2 pt-0.5">
              <dt className="font-label text-label-sm uppercase text-on-surface-muted shrink-0">
                Shades:
              </dt>
              <dd className="flex flex-wrap items-center gap-1.5">
                <span className="sr-only">
                  {card.colors
                    .map((c) => COLOR_SWATCHES[c]?.label ?? c)
                    .join(", ")}
                </span>
                {card.colors.map((colorId) => {
                  const meta = COLOR_SWATCHES[colorId];
                  if (!meta) return null;
                  return (
                    <span
                      key={colorId}
                      title={meta.label}
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 rounded-full border ${
                        meta.lightSwatch ? "border-secondary" : "border-border"
                      }`}
                      style={{ backgroundColor: meta.hex }}
                    />
                  );
                })}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </Link>
  );
}
