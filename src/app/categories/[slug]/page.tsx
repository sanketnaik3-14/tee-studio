import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/collection/CollectionView";
import {
  getCategoryBySlug,
  getLiveCategoriesForStaticParams,
  getLiveChildCollectionCards,
  getLiveSiblingCollections,
  getProductsByCollectionSlug,
} from "@/lib/catalog";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getLiveCategoriesForStaticParams();
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  return {
    title: category.name,
    description: category.description,
    alternates: {
      canonical: `/categories/${category.slug}`,
    },
  };
}

function CategoryPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading category">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-10 flex flex-col gap-6">
          <div className="h-3.5 w-48 rounded-sm bg-surface-alt animate-pulse" />
          <div className="flex flex-col gap-3 max-w-prose">
            <div className="h-10 w-64 rounded-sm bg-surface-alt animate-pulse" />
            <div className="h-5 w-full rounded-sm bg-surface-alt animate-pulse" />
          </div>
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

async function CategoryPageContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const [childCollectionCards, products, siblingCollections] =
    await Promise.all([
      getLiveChildCollectionCards(category.id),
      getProductsByCollectionSlug(category.slug),
      getLiveSiblingCollections(category.siblingSlugs ?? []),
    ]);

  return (
    <CollectionView
      collection={category}
      childCollectionCards={childCollectionCards}
      siblingCollections={siblingCollections}
      products={products}
      isCategoryPage
    />
  );
}

export default function CategorySlugPage({ params }: CategoryPageProps) {
  return (
    <React.Suspense fallback={<CategoryPageSkeleton />}>
      <CategoryPageContent paramsPromise={params} />
    </React.Suspense>
  );
}
