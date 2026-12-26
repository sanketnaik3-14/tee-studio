import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/collection/CollectionView";
import {
  COLLECTIONS,
  PRODUCTS,
  getCollectionBySlug,
  getParentCollection,
  getProductsByCollectionSlug,
} from "@/lib/mock-catalog";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export function generateStaticParams() {
  return COLLECTIONS.filter((c) => c.status === "live").map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({
  params,
  searchParams,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const collection = getCollectionBySlug(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  const filterKeys = ["color", "format", "style", "mood", "fit", "subtheme"];
  const hasActiveFilters = filterKeys.some((key) => Boolean(resolvedSearch[key]));

  return {
    title: collection.name,
    description: collection.description,
    alternates: {
      canonical: `/collections/${collection.slug}`,
    },
    ...(hasActiveFilters ? { robots: { index: false, follow: true } } : {}),
  };
}

async function CollectionPageContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const collection = getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  const parentCollection = getParentCollection(collection);
  const directProducts = getProductsByCollectionSlug(collection.slug);
  // DEMO-ONLY: remove once PostgreSQL enforces status = 'live' AND product_count >= 6
  const products =
    directProducts.length >= 6
      ? directProducts
      : [
          ...directProducts,
          ...PRODUCTS.filter(
            (p) => !directProducts.some((d) => d.id === p.id)
          ),
        ].slice(0, Math.max(6, directProducts.length));

  const siblingCollections = (collection.siblingSlugs ?? [])
    .map((s) => getCollectionBySlug(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <CollectionView
      collection={collection}
      parentCollection={parentCollection}
      siblingCollections={siblingCollections}
      products={products}
    />
  );
}

export default function CollectionSlugPage({ params }: CollectionPageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-16 font-body text-body-md text-on-surface-muted">
          Loading collection...
        </div>
      }
    >
      <CollectionPageContent paramsPromise={params} />
    </React.Suspense>
  );
}
