import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/collection/CollectionView";
import {
  getCollectionBySlug,
  getLiveCollectionsForStaticParams,
  getLiveSiblingCollections,
  getParentCollection,
  getProductsByCollectionSlug,
} from "@/lib/catalog";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateStaticParams() {
  return getLiveCollectionsForStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  const filterKeys = ["color", "format", "style", "mood", "fit", "subtheme"];
  const hasActiveFilters = filterKeys.some((key) =>
    Boolean(resolvedSearch[key])
  );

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
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  const [parentCollection, products, siblingCollections] = await Promise.all([
    getParentCollection(collection),
    getProductsByCollectionSlug(collection.slug),
    getLiveSiblingCollections(collection.siblingSlugs ?? []),
  ]);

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
