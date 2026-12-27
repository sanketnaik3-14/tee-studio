import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import {
  and,
  asc,
  cosineDistance,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
  ne,
  or,
} from "drizzle-orm";
import { db } from "@/db";
import {
  collections,
  productCollections,
  productVariants,
  products,
  reviews,
  type CollectionRow,
  type ProductRow,
  type ProductVariantRow,
  type ReviewRow,
} from "@/db/schema";
import {
  ALL_SIZES,
  type CollectionRecord,
  type ProductRecord,
  type ProductReview,
  type SearchResponse,
  type ShirtColorFamily,
  type SizeCode,
} from "@/lib/catalog-types";

const MIN_LIVE_COLLECTION_PRODUCTS = 6;

const SIZE_ORDER = new Map<SizeCode, number>(
  ALL_SIZES.map((size, idx) => [size, idx])
);

function escapeIlikePattern(raw: string): string {
  return raw.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function mapCollectionRow(
  row: CollectionRow,
  displayCount?: number
): CollectionRecord {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    navLabel: row.navLabel ?? undefined,
    parentId: row.parentId,
    status: row.status === "live" ? "live" : "draft",
    tagline: row.tagline,
    description: row.description,
    heroImage: row.heroImage,
    heroAlt: row.heroAlt,
    displayCount,
    featuredOnHome: row.featuredOnHome,
    subThemes: row.subThemesJson ?? undefined,
    faqs: row.faqsJson ?? undefined,
    siblingSlugs: row.siblingSlugs,
  };
}

function mapReviewRow(row: ReviewRow): ProductReview {
  return {
    id: row.id,
    author: row.author,
    location: row.location,
    height: row.height,
    sizePurchased: row.sizePurchased,
    fitLabel: row.fitLabel,
    rating: row.rating,
    quote: row.quote,
    photoSrc: row.photoSrc,
    photoAlt: row.photoAlt,
    verified: row.verified,
  };
}

/**
 * Hydrates ProductRow[] into full ProductRecord[] using batched IN queries (0 N+1s).
 */
async function hydrateProducts(rows: ProductRow[]): Promise<ProductRecord[]> {
  if (rows.length === 0) return [];

  const productIds = rows.map((r) => r.id);

  const [joinRows, variantRows, reviewRows] = await Promise.all([
    db
      .select({
        productId: productCollections.productId,
        collectionSlug: collections.slug,
      })
      .from(productCollections)
      .innerJoin(
        collections,
        eq(productCollections.collectionId, collections.id)
      )
      .where(inArray(productCollections.productId, productIds)),
    db
      .select()
      .from(productVariants)
      .where(inArray(productVariants.productId, productIds)),
    db
      .select()
      .from(reviews)
      .where(inArray(reviews.productId, productIds))
      .orderBy(asc(reviews.createdAt)),
  ]);

  const slugsByProduct = new Map<string, string[]>();
  for (const j of joinRows) {
    const list = slugsByProduct.get(j.productId) ?? [];
    list.push(j.collectionSlug);
    slugsByProduct.set(j.productId, list);
  }

  const variantsByProduct = new Map<string, ProductVariantRow[]>();
  for (const v of variantRows) {
    const list = variantsByProduct.get(v.productId) ?? [];
    list.push(v);
    variantsByProduct.set(v.productId, list);
  }

  const reviewsByProduct = new Map<string, ProductReview[]>();
  for (const r of reviewRows) {
    const list = reviewsByProduct.get(r.productId) ?? [];
    list.push(mapReviewRow(r));
    reviewsByProduct.set(r.productId, list);
  }

  return rows.map((row) => {
    const prodVariants = variantsByProduct.get(row.id) ?? [];

    // Preserve defaultColor first, then unique colors in stable order
    const seenColors = new Set<ShirtColorFamily>();
    const colors: ShirtColorFamily[] = [];
    if (prodVariants.some((v) => v.shirtColorFamily === row.defaultColor)) {
      seenColors.add(row.defaultColor);
      colors.push(row.defaultColor);
    }
    for (const v of prodVariants) {
      if (!seenColors.has(v.shirtColorFamily)) {
        seenColors.add(v.shirtColorFamily);
        colors.push(v.shirtColorFamily);
      }
    }
    if (colors.length === 0) {
      colors.push(row.defaultColor);
    }

    const seenSizes = new Set<SizeCode>();
    for (const v of prodVariants) {
      seenSizes.add(v.size);
    }
    const sizes: SizeCode[] =
      seenSizes.size > 0
        ? Array.from(seenSizes).sort(
            (a, b) => (SIZE_ORDER.get(a) ?? 99) - (SIZE_ORDER.get(b) ?? 99)
          )
        : ALL_SIZES;

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      priceCents: row.priceCents,
      primaryCollectionSlug: row.primaryCollectionSlug,
      collectionSlugs: slugsByProduct.get(row.id) ?? [row.primaryCollectionSlug],
      subThemeSlug: row.subThemeSlug ?? undefined,
      designFormat: row.designFormat,
      artStyle: row.artStyle,
      moods: row.moods,
      blankFit: row.blankFit,
      colors,
      defaultColor: row.defaultColor,
      sizes,
      primaryImage: row.primaryImage,
      primaryImageAlt: row.primaryImageAlt,
      hoverImage: row.hoverImage,
      hoverImageAlt: row.hoverImageAlt,
      gallery: row.galleryJson,
      modelNote: row.modelNote,
      rating: row.rating,
      reviewCount: row.reviewCount,
      fitConsensus: row.fitConsensus,
      designConceptHeading: row.designConceptHeading,
      designConceptBody: row.designConceptBody,
      lookAndFeelHeading: row.lookAndFeelHeading ?? undefined,
      lookAndFeelBody: row.lookAndFeelBody ?? undefined,
      whoItsForHeading: row.whoItsForHeading,
      whoItsForBody: row.whoItsForBody,
      specs: row.specsJson,
      reviews: reviewsByProduct.get(row.id) ?? [],
      similarSlugs: row.similarSlugs,
      createdAt: row.createdAt.toISOString().slice(0, 10),
      featuredRank: row.featuredRank,
    };
  });
}

/**
 * Returns every status = 'live' collection with >= 6 active products
 * (Parent Hubs count active products across themselves + child collections).
 */
export async function getLiveCollectionsWithCounts(): Promise<
  (CollectionRecord & { activeProductCount: number })[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const [allCollections, activeLinks] = await Promise.all([
    db.select().from(collections).orderBy(asc(collections.sortOrder)),
    db
      .select({
        collectionId: productCollections.collectionId,
        productId: productCollections.productId,
      })
      .from(productCollections)
      .innerJoin(products, eq(productCollections.productId, products.id))
      .where(eq(products.status, "active")),
  ]);

  const directProductsByColId = new Map<string, Set<string>>();
  for (const link of activeLinks) {
    const set = directProductsByColId.get(link.collectionId) ?? new Set();
    set.add(link.productId);
    directProductsByColId.set(link.collectionId, set);
  }

  const childrenByParentId = new Map<string, string[]>();
  for (const col of allCollections) {
    if (col.parentId) {
      const list = childrenByParentId.get(col.parentId) ?? [];
      list.push(col.id);
      childrenByParentId.set(col.parentId, list);
    }
  }

  const results: (CollectionRecord & { activeProductCount: number })[] = [];

  for (const col of allCollections) {
    if (col.status !== "live") continue;

    const productIds = new Set(directProductsByColId.get(col.id) ?? []);
    if (col.parentId === null) {
      for (const childId of childrenByParentId.get(col.id) ?? []) {
        for (const pid of directProductsByColId.get(childId) ?? []) {
          productIds.add(pid);
        }
      }
    }

    if (productIds.size >= MIN_LIVE_COLLECTION_PRODUCTS) {
      results.push({
        ...mapCollectionRow(col, productIds.size),
        activeProductCount: productIds.size,
      });
    }
  }

  return results;
}

export async function getParentHubs(): Promise<CollectionRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.filter((c) => c.parentId === null);
}

export async function getFlagshipCollections(): Promise<CollectionRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.filter((c) => c.featuredOnHome);
}

export async function getLiveCollectionsForStaticParams(): Promise<
  { slug: string }[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.map((c) => ({ slug: c.slug }));
}

export async function getCollectionBySlug(
  slug: string
): Promise<CollectionRecord | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.find((c) => c.slug === slug);
}

export async function getParentCollection(
  collection: CollectionRecord
): Promise<CollectionRecord | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  if (!collection.parentId) return undefined;
  const live = await getLiveCollectionsWithCounts();
  return live.find((c) => c.id === collection.parentId);
}

export async function getLiveChildCollections(
  parentId: string
): Promise<CollectionRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.filter((c) => c.parentId === parentId);
}

export async function getLiveSiblingCollections(
  siblingSlugs: string[]
): Promise<CollectionRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  if (siblingSlugs.length === 0) return [];
  const live = await getLiveCollectionsWithCounts();
  const bySlug = new Map(live.map((c) => [c.slug, c]));
  return siblingSlugs
    .map((slug) => bySlug.get(slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
}

export async function getProductsByCollectionSlug(
  slug: string
): Promise<ProductRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const colRows = await db
    .select()
    .from(collections)
    .where(and(eq(collections.slug, slug), eq(collections.status, "live")))
    .limit(1);

  const col = colRows[0];
  if (!col) return [];

  const targetCollectionIds = [col.id];
  if (col.parentId === null) {
    const childRows = await db
      .select({ id: collections.id })
      .from(collections)
      .where(eq(collections.parentId, col.id));
    for (const child of childRows) {
      targetCollectionIds.push(child.id);
    }
  }

  const linked = await db
    .select({ productId: productCollections.productId })
    .from(productCollections)
    .where(inArray(productCollections.collectionId, targetCollectionIds));

  const uniqueProductIds = Array.from(new Set(linked.map((l) => l.productId)));
  if (uniqueProductIds.length === 0) return [];

  const productRows = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.status, "active"),
        inArray(products.id, uniqueProductIds)
      )
    )
    .orderBy(asc(products.featuredRank), desc(products.createdAt));

  return hydrateProducts(productRows);
}

export async function getAllActiveProducts(): Promise<ProductRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const productRows = await db
    .select()
    .from(products)
    .where(eq(products.status, "active"))
    .orderBy(asc(products.featuredRank), desc(products.createdAt));

  return hydrateProducts(productRows);
}

export async function getActiveProductSlugsForStaticParams(): Promise<
  { slug: string }[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const rows = await db
    .select({ slug: products.slug })
    .from(products)
    .where(eq(products.status, "active"));

  return rows;
}

export async function getProductBySlug(
  slug: string
): Promise<ProductRecord | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, "active")))
    .limit(1);

  if (rows.length === 0) return undefined;
  const hydrated = await hydrateProducts(rows);
  return hydrated[0];
}

export async function getSimilarProducts(
  product: ProductRecord
): Promise<ProductRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  // 1. Check if pgvector embedding is populated for this product
  const sourceRow = await db
    .select({ embedding: products.embedding })
    .from(products)
    .where(eq(products.id, product.id))
    .limit(1);

  const sourceEmbedding = sourceRow[0]?.embedding;
  if (sourceEmbedding && sourceEmbedding.length === 768) {
    const distance = cosineDistance(products.embedding, sourceEmbedding);
    const vectorMatches = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.status, "active"),
          ne(products.id, product.id),
          isNotNull(products.embedding)
        )
      )
      .orderBy(asc(distance))
      .limit(4);

    if (vectorMatches.length > 0) {
      return hydrateProducts(vectorMatches);
    }
  }

  // 2. Fallback to curated similarSlugs, then shared artStyle, then active featured
  const collected: ProductRow[] = [];
  const seenIds = new Set<string>([product.id]);

  if (product.similarSlugs.length > 0) {
    const curatedRows = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.status, "active"),
          inArray(products.slug, product.similarSlugs)
        )
      );

    const bySlug = new Map(curatedRows.map((r) => [r.slug, r]));
    for (const slug of product.similarSlugs) {
      const match = bySlug.get(slug);
      if (match && !seenIds.has(match.id)) {
        seenIds.add(match.id);
        collected.push(match);
      }
    }
  }

  if (collected.length < 4) {
    const styleRows = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.status, "active"),
          eq(products.artStyle, product.artStyle),
          ne(products.id, product.id)
        )
      )
      .orderBy(asc(products.featuredRank))
      .limit(6);

    for (const row of styleRows) {
      if (collected.length >= 4) break;
      if (!seenIds.has(row.id)) {
        seenIds.add(row.id);
        collected.push(row);
      }
    }
  }

  if (collected.length < 4) {
    const fallbackRows = await db
      .select()
      .from(products)
      .where(and(eq(products.status, "active"), ne(products.id, product.id)))
      .orderBy(asc(products.featuredRank))
      .limit(6);

    for (const row of fallbackRows) {
      if (collected.length >= 4) break;
      if (!seenIds.has(row.id)) {
        seenIds.add(row.id);
        collected.push(row);
      }
    }
  }

  return hydrateProducts(collected.slice(0, 4));
}

export async function searchCatalog(query: string): Promise<SearchResponse> {
  const cleaned = query.trim().slice(0, 100);

  if (!cleaned) {
    const [flagships, featuredProducts] = await Promise.all([
      getFlagshipCollections(),
      db
        .select({
          id: products.id,
          slug: products.slug,
          title: products.title,
          priceCents: products.priceCents,
          primaryImage: products.primaryImage,
          primaryImageAlt: products.primaryImageAlt,
        })
        .from(products)
        .where(eq(products.status, "active"))
        .orderBy(asc(products.featuredRank))
        .limit(4),
    ]);

    return {
      collections: flagships.slice(0, 4).map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        tagline: c.tagline,
        heroImage: c.heroImage,
        heroAlt: c.heroAlt,
      })),
      products: featuredProducts,
    };
  }

  const pattern = `%${escapeIlikePattern(cleaned)}%`;

  const [matchedCollections, matchedProducts] = await Promise.all([
    db
      .select({
        id: collections.id,
        slug: collections.slug,
        name: collections.name,
        tagline: collections.tagline,
        heroImage: collections.heroImage,
        heroAlt: collections.heroAlt,
      })
      .from(collections)
      .where(
        and(
          eq(collections.status, "live"),
          or(
            ilike(collections.name, pattern),
            ilike(collections.tagline, pattern),
            ilike(collections.slug, pattern)
          )
        )
      )
      .orderBy(asc(collections.sortOrder))
      .limit(4),
    db
      .select({
        id: products.id,
        slug: products.slug,
        title: products.title,
        priceCents: products.priceCents,
        primaryImage: products.primaryImage,
        primaryImageAlt: products.primaryImageAlt,
      })
      .from(products)
      .where(
        and(
          eq(products.status, "active"),
          or(
            ilike(products.title, pattern),
            ilike(products.primaryCollectionSlug, pattern),
            ilike(products.designConceptHeading, pattern),
            ilike(products.designConceptBody, pattern),
            ilike(products.artStyle, pattern)
          )
        )
      )
      .orderBy(asc(products.featuredRank))
      .limit(6),
  ]);

  return {
    collections: matchedCollections,
    products: matchedProducts,
  };
}

export interface GmcFeedVariantItem {
  sku: string;
  productId: string;
  slug: string;
  title: string;
  gmcTitle: string;
  description: string;
  priceCents: number;
  primaryImage: string;
  videoLoopUrl: string | null;
  shirtColorName: string;
  size: SizeCode;
}

export async function getGmcFeedItems(): Promise<GmcFeedVariantItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const rows = await db
    .select({
      sku: productVariants.sku,
      productId: products.id,
      slug: products.slug,
      title: products.title,
      gmcTitle: products.gmcTitle,
      description: products.designConceptBody,
      priceCents: products.priceCents,
      primaryImage: products.primaryImage,
      videoLoopUrl: products.videoLoopUrl,
      shirtColorName: productVariants.shirtColorName,
      size: productVariants.size,
    })
    .from(productVariants)
    .innerJoin(products, eq(productVariants.productId, products.id))
    .where(
      and(eq(products.status, "active"), eq(productVariants.inStock, true))
    )
    .orderBy(asc(products.featuredRank), asc(productVariants.sku));

  return rows;
}
