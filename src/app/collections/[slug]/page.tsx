import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/collection/CollectionView";
import {
  getCollectionBySlug,
  getLiveChildCollectionCards,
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
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  const resolvedSearch = await searchParams;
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

function CollectionPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading collection">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-10 flex flex-col gap-6">
          <div className="h-3.5 w-48 rounded-sm bg-surface-alt animate-pulse" />
          <div className="flex flex-col gap-3 max-w-prose">
            <div className="h-10 w-64 rounded-sm bg-surface-alt animate-pulse" />
            <div className="h-5 w-full rounded-sm bg-surface-alt animate-pulse" />
            <div className="h-5 w-4/5 rounded-sm bg-surface-alt animate-pulse" />
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 w-40 rounded-sm border border-border bg-surface-alt animate-pulse"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface border-b border-border">
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-8 lg:py-10 flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          <div className="hidden lg:block w-sidebar shrink-0 h-96 rounded-sm border border-border bg-surface-alt animate-pulse" />
          <div className="flex-1 w-full flex flex-col gap-6">
            <div className="h-10 w-full border-b border-border" />
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <div className="aspect-[4/5] w-full rounded-sm border border-border bg-surface-alt animate-pulse" />
                  <div className="h-4 w-3/4 rounded-sm bg-surface-alt animate-pulse" />
                  <div className="h-4 w-1/3 rounded-sm bg-surface-alt animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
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

  const [parentCollection, childCollectionCards, products, siblingCollections] =
    await Promise.all([
      getParentCollection(collection),
      collection.parentId === null
        ? getLiveChildCollectionCards(collection.id)
        : Promise.resolve([]),
      getProductsByCollectionSlug(collection.slug),
      getLiveSiblingCollections(collection.siblingSlugs ?? []),
    ]);

  return (
    <CollectionView
      collection={collection}
      parentCollection={parentCollection}
      childCollectionCards={childCollectionCards}
      siblingCollections={siblingCollections}
      products={products}
    />
  );
}

export default function CollectionSlugPage({ params }: CollectionPageProps) {
  return (
    <React.Suspense fallback={<CollectionPageSkeleton />}>
      <CollectionPageContent paramsPromise={params} />
    </React.Suspense>
  );
}
