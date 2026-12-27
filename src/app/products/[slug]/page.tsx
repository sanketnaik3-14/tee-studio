import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/pdp/ProductDetailView";
import {
  getActiveProductSlugsForStaticParams,
  getCollectionBySlug,
  getParentCollection,
  getProductBySlug,
  getSimilarProducts,
} from "@/lib/catalog";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export async function generateStaticParams() {
  return getActiveProductSlugsForStaticParams();
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return {
    title: product.title,
    description: `${product.designConceptBody.slice(0, 155)}`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
  };
}

function ProductPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading edition">
      <div className="mx-auto max-w-studio px-4 lg:px-6 pt-6 pb-4">
        <div className="h-3.5 w-64 rounded-sm bg-surface-alt animate-pulse" />
      </div>

      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-studio px-4 lg:px-6 pb-10 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className={`aspect-[4/5] w-full rounded-sm border border-border bg-surface-alt animate-pulse ${
                    i === 0 ? "block" : "hidden lg:block"
                  }`}
                />
              ))}
            </div>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-3 border-b border-border pb-6">
                <div className="h-3.5 w-56 rounded-sm bg-surface-alt animate-pulse" />
                <div className="h-9 w-4/5 rounded-sm bg-surface-alt animate-pulse" />
                <div className="h-6 w-24 rounded-sm bg-surface-alt animate-pulse" />
              </div>

              <div className="flex flex-col gap-2">
                <div className="h-4 w-32 rounded-sm bg-surface-alt animate-pulse" />
                <div className="flex gap-2.5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-6 h-6 rounded-full bg-surface-alt animate-pulse"
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="h-4 w-full rounded-sm bg-surface-alt animate-pulse" />
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-11 rounded-sm border border-border bg-surface-alt animate-pulse"
                    />
                  ))}
                </div>
              </div>

              <div className="h-14 w-full rounded-sm bg-surface-alt animate-pulse" />
              <div className="h-24 w-full rounded-sm border border-border bg-surface-alt animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

async function ProductPageContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [primaryCollection, similarProducts] = await Promise.all([
    getCollectionBySlug(product.primaryCollectionSlug),
    getSimilarProducts(product),
  ]);

  const parentCollection = primaryCollection
    ? await getParentCollection(primaryCollection)
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.designConceptBody,
    image: product.gallery.map((g) =>
      g.src.startsWith("http") ? g.src : `${SITE_URL}${g.src}`
    ),
    brand: {
      "@type": "Brand",
      name: "Field & Press Studio",
    },
    sku: product.id,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (product.priceCents / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: `${SITE_URL}/products/${product.slug}`,
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />
      <ProductDetailView
        product={product}
        primaryCollection={primaryCollection}
        parentCollection={parentCollection}
        similarProducts={similarProducts}
      />
    </>
  );
}

export default function ProductSlugPage({ params }: ProductPageProps) {
  return (
    <React.Suspense fallback={<ProductPageSkeleton />}>
      <ProductPageContent paramsPromise={params} />
    </React.Suspense>
  );
}
