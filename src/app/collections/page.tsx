import * as React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CollectionView } from "@/components/collection/CollectionView";
import {
  DEFAULT_COLLECTION_FAQS,
  type CollectionRecord,
} from "@/lib/catalog-types";
import {
  getAllActiveProducts,
  getFlagshipCollections,
  getParentHubs,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop All Graphic Tees & Collections",
  description:
    "Browse all categories and curated graphic tee collections printed to order in the US on 6.1 oz (207 GSM) garment-dyed Comfort Colors 1717 cotton.",
};

const ALL_THEMES_COLLECTION: CollectionRecord = {
  id: "col-all",
  slug: "all",
  name: "Shop All Editions",
  parentId: null,
  status: "live",
  tagline: "Filter across every collection in one tap",
  description:
    "Explore original studio artwork across Bookish Shirts, Western Graphic Tees, Mothman & Cryptids, Outdoors, and Food & Drink—all printed to order in the US with water-based DTG inks on 6.1 oz (207 GSM) ring-spun US cotton.",
  heroImage: "/images/demo/hero-bookshop-forest.webp",
  heroAlt: "Field and Press Studio illustrated tees",
  faqs: DEFAULT_COLLECTION_FAQS,
};

export default async function AllCollectionsPage() {
  const [hubs, flagships, products] = await Promise.all([
    getParentHubs(),
    getFlagshipCollections(),
    getAllActiveProducts(),
  ]);

  return (
    <>
      {/* Categories Directory Strip */}
      <section className="border-b border-border bg-surface-alt">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-8 flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase text-tertiary">
                Categories
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Browse by Category
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
            {hubs.map((hub) => (
              <Link
                key={hub.id}
                href={`/collections/${hub.slug}`}
                className="group flex flex-col gap-2 rounded-sm border border-border bg-surface-card p-2 transition-colors duration-state-change hover:border-primary"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-surface-alt">
                  <Image
                    src={hub.heroImage}
                    alt={hub.heroAlt}
                    fill
                    sizes="(max-width: 640px) 50vw, 15vw"
                    className="object-cover transition-transform duration-surface-enter group-hover:scale-105"
                  />
                </div>
                <span className="font-label text-label-sm uppercase text-on-surface group-hover:text-tertiary">
                  {hub.navLabel ?? hub.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <React.Suspense
        fallback={
          <div className="mx-auto max-w-studio px-4 lg:px-6 py-16 font-body text-body-md text-on-surface-muted">
            Loading editions...
          </div>
        }
      >
        <CollectionView
          collection={ALL_THEMES_COLLECTION}
          siblingCollections={flagships}
          products={products}
        />
      </React.Suspense>
    </>
  );
}
