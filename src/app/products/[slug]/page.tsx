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
    return { title: "Product Not Found" };
  }

  return {
    title: product.title,
    description: `${product.designConceptBody.slice(0, 155)}`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
  };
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
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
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
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-studio px-4 lg:px-6 py-16 font-body text-body-md text-on-surface-muted">
          Loading edition...
        </div>
      }
    >
      <ProductPageContent paramsPromise={params} />
    </React.Suspense>
  );
}
