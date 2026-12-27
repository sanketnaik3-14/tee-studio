import * as React from "react";
import type { Metadata } from "next";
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

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const resolvedSearch = await searchParams;
  const filterKeys = ["category", "color", "format", "style", "mood", "fit"];
  const hasActiveFilters = filterKeys.some((key) =>
    Boolean(resolvedSearch[key])
  );

  return {
    title: "Shop All Graphic Tees",
    description:
      "Browse every Field & Press Studio tee in one scalable catalog. Filter by category, garment shade, print format, art style, and mood on Comfort Colors 1717 cotton.",
    alternates: {
      canonical: "/shop",
    },
    ...(hasActiveFilters ? { robots: { index: false, follow: true } } : {}),
  };
}

const SHOP_ALL_COLLECTION: CollectionRecord = {
  id: "col-all",
  slug: "all",
  name: "Shop All Tees",
  parentId: null,
  status: "live",
  tagline:
    "Cross-filter every active edition by category, shirt shade, print format, art style, and vibe.",
  description:
    "Explore every active Field & Press Studio graphic tee printed to order in the US on 6.1 oz (207 GSM) garment-dyed Comfort Colors 1717 cotton.",
  heroImage: "/images/demo/hero-bookshop-forest.webp",
  heroAlt: "Field and Press Studio graphic tees",
  faqs: DEFAULT_COLLECTION_FAQS,
};

function ShopCatalogSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading shop catalog">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-6 flex flex-col gap-3">
          <div className="h-3.5 w-32 rounded-sm bg-surface-alt animate-pulse" />
          <div className="h-10 w-60 rounded-sm bg-surface-alt animate-pulse" />
          <div className="h-4 w-96 max-w-full rounded-sm bg-surface-alt animate-pulse" />
        </div>
      </section>
      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-8 lg:py-10 flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          <div className="hidden lg:block w-sidebar shrink-0 h-96 rounded-sm border border-border bg-surface-alt animate-pulse" />
          <div className="flex-1 w-full grid grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="aspect-[4/5] w-full rounded-sm border border-border bg-surface-alt animate-pulse" />
                <div className="h-4 w-3/4 rounded-sm bg-surface-alt animate-pulse" />
                <div className="h-4 w-1/3 rounded-sm bg-surface-alt animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

async function ShopCatalogContent() {
  const [hubs, flagships, products] = await Promise.all([
    getParentHubs(),
    getFlagshipCollections(),
    getAllActiveProducts(),
  ]);

  return (
    <CollectionView
      collection={SHOP_ALL_COLLECTION}
      categories={hubs}
      siblingCollections={flagships}
      products={products}
      compactHeader
    />
  );
}

export default function ShopPage() {
  return (
    <React.Suspense fallback={<ShopCatalogSkeleton />}>
      <ShopCatalogContent />
    </React.Suspense>
  );
}
