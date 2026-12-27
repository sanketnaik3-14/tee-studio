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
} from "@/db/schema";
import {
  ALL_SIZES,
  ART_STYLE_OPTIONS,
  COLLECTION_FILTER_COLORS,
  COLOR_LOOKBOOK_DESCRIPTIONS,
  COLOR_SWATCHES,
  MOOD_LOOKBOOK_DESCRIPTIONS,
  MOOD_OPTIONS,
  STYLE_LOOKBOOK_DESCRIPTIONS,
  type ArtStyle,
  type CategoryDirectoryCard,
  type CollectionDirectoryCard,
  type CollectionRecord,
  type ColorLookbookSection,
  type DesignFormat,
  type HomepageFacetCounts,
  type Mood,
  type MoodLookbookSection,
  type ProductRecord,
  type ProductReview,
  type SearchResponse,
  type ShirtColorFamily,
  type SizeCode,
  type StyleLookbookSection,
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

function mapReviewRow(row: {
  id: string;
  author: string;
  location: string | null;
  height: string | null;
  sizePurchased: SizeCode;
  fitLabel: string;
  fitRating: "runs_small" | "true_to_size" | "runs_large";
  rating: number;
  quote: string;
  photoSrc: string | null;
  photoAlt: string | null;
  verifiedBuyer: boolean;
}): ProductReview {
  return {
    id: row.id,
    author: row.author,
    location: row.location ?? undefined,
    height: row.height ?? undefined,
    sizePurchased: row.sizePurchased,
    fitLabel: row.fitLabel,
    rating: row.rating,
    quote: row.quote,
    photoSrc: row.photoSrc ?? undefined,
    photoAlt: row.photoAlt ?? undefined,
    verifiedBuyer: row.verifiedBuyer,
  };
}

/**
 * Hydrates ProductRow[] into full ProductRecord[] using batched IN queries (0 N+1s).
 * NEVER selects or exposes reviewerEmail or orderNumber on public DTOs.
 */
async function hydrateProducts(rows: ProductRow[]): Promise<ProductRecord[]> {
  if (rows.length === 0) return [];

  const productIds = rows.map((r) => r.id);

  const [allCols, joinRows, variantRows, reviewRows] = await Promise.all([
    db
      .select({ id: collections.id, slug: collections.slug, parentId: collections.parentId })
      .from(collections),
    db
      .select({
        productId: productCollections.productId,
        collectionId: productCollections.collectionId,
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
      .select({
        id: reviews.id,
        productId: reviews.productId,
        author: reviews.author,
        location: reviews.location,
        height: reviews.height,
        sizePurchased: reviews.sizePurchased,
        fitLabel: reviews.fitLabel,
        fitRating: reviews.fitRating,
        rating: reviews.rating,
        quote: reviews.quote,
        photoSrc: reviews.photoSrc,
        photoAlt: reviews.photoAlt,
        verifiedBuyer: reviews.verifiedBuyer,
      })
      .from(reviews)
      .where(
        and(
          inArray(reviews.productId, productIds),
          eq(reviews.status, "approved")
        )
      )
      .orderBy(asc(reviews.createdAt)),
  ]);

  const colById = new Map(allCols.map((c) => [c.id, c]));

  const slugsByProduct = new Map<string, string[]>();
  const categorySlugsByProduct = new Map<string, Set<string>>();
  for (const j of joinRows) {
    const list = slugsByProduct.get(j.productId) ?? [];
    list.push(j.collectionSlug);
    slugsByProduct.set(j.productId, list);

    const catSet = categorySlugsByProduct.get(j.productId) ?? new Set<string>();
    const colMeta = colById.get(j.collectionId);
    if (colMeta) {
      if (colMeta.parentId === null) {
        catSet.add(colMeta.slug);
      } else {
        const parentMeta = colById.get(colMeta.parentId);
        if (parentMeta) {
          catSet.add(parentMeta.slug);
        }
      }
    }
    categorySlugsByProduct.set(j.productId, catSet);
  }

  const variantsByProduct = new Map<string, ProductVariantRow[]>();
  for (const v of variantRows) {
    const list = variantsByProduct.get(v.productId) ?? [];
    list.push(v);
    variantsByProduct.set(v.productId, list);
  }

  const reviewsByProduct = new Map<
    string,
    { list: ProductReview[]; fitCounts: Record<"runs_small" | "true_to_size" | "runs_large", number>; ratingSum: number }
  >();
  for (const r of reviewRows) {
    const entry = reviewsByProduct.get(r.productId) ?? {
      list: [],
      fitCounts: { runs_small: 0, true_to_size: 0, runs_large: 0 },
      ratingSum: 0,
    };
    entry.list.push(mapReviewRow(r));
    entry.fitCounts[r.fitRating] = (entry.fitCounts[r.fitRating] ?? 0) + 1;
    entry.ratingSum += r.rating;
    reviewsByProduct.set(r.productId, entry);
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

    const revBundle = reviewsByProduct.get(row.id);
    const approvedReviews = revBundle?.list ?? [];
    const computedReviewCount = approvedReviews.length;
    const computedRating =
      computedReviewCount > 0 && revBundle
        ? Number((revBundle.ratingSum / computedReviewCount).toFixed(1))
        : 0;

    let computedFitConsensus: ProductRecord["fitConsensus"] = row.fitConsensus;
    if (computedReviewCount > 0 && revBundle) {
      const { runs_small, true_to_size, runs_large } = revBundle.fitCounts;
      if (runs_small > true_to_size && runs_small > runs_large) {
        computedFitConsensus = "Runs Small";
      } else if (runs_large > true_to_size && runs_large > runs_small) {
        computedFitConsensus = "Runs Large";
      } else {
        computedFitConsensus = "True to Size";
      }
    }

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      priceCents: row.priceCents,
      primaryCollectionSlug: row.primaryCollectionSlug,
      collectionSlugs: slugsByProduct.get(row.id) ?? [row.primaryCollectionSlug],
      categorySlugs: Array.from(categorySlugsByProduct.get(row.id) ?? []),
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
      rating: computedRating,
      reviewCount: computedReviewCount,
      fitConsensus: computedFitConsensus,
      designConceptHeading: row.designConceptHeading,
      designConceptBody: row.designConceptBody,
      lookAndFeelHeading: row.lookAndFeelHeading ?? undefined,
      lookAndFeelBody: row.lookAndFeelBody ?? undefined,
      whoItsForHeading: row.whoItsForHeading,
      whoItsForBody: row.whoItsForBody,
      specs: row.specsJson,
      reviews: approvedReviews,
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

export async function getLiveCategoriesForStaticParams(): Promise<
  { slug: string }[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.filter((c) => c.parentId === null).map((c) => ({ slug: c.slug }));
}

export async function getLiveChildCollectionsForStaticParams(): Promise<
  { slug: string }[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.filter((c) => c.parentId !== null).map((c) => ({ slug: c.slug }));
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

export async function getCategoryBySlug(
  slug: string
): Promise<CollectionRecord | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.find((c) => c.slug === slug && c.parentId === null);
}

export async function getChildCollectionBySlug(
  slug: string
): Promise<CollectionRecord | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  return live.find((c) => c.slug === slug && c.parentId !== null);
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

/**
 * Returns live Category directory cards with rolled-up active product counts
 * and live child collection counts (for smart count display). Zero N+1 queries.
 */
export async function getCategoryDirectoryCards(): Promise<
  CategoryDirectoryCard[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const live = await getLiveCollectionsWithCounts();
  const liveChildCountByParent = new Map<string, number>();
  for (const col of live) {
    if (col.parentId !== null) {
      liveChildCountByParent.set(
        col.parentId,
        (liveChildCountByParent.get(col.parentId) ?? 0) + 1
      );
    }
  }

  return live
    .filter((c) => c.parentId === null)
    .map((cat) => ({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      navLabel: cat.navLabel,
      tagline: cat.tagline,
      description: cat.description,
      heroImage: cat.heroImage,
      heroAlt: cat.heroAlt,
      liveChildCollectionCount: liveChildCountByParent.get(cat.id) ?? 0,
      activeProductCount: cat.activeProductCount,
    }));
}

/**
 * Returns rich directory cards for all live child collections (>= 6 active products),
 * enriched with parent category info, motifs, art styles, moods, and blank dye shades.
 * Zero N+1 queries.
 */
export async function getCollectionDirectoryCards(): Promise<
  CollectionDirectoryCard[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const [allCollections, activeLinks, variantColorRows] = await Promise.all([
    db.select().from(collections).orderBy(asc(collections.sortOrder)),
    db
      .select({
        collectionId: productCollections.collectionId,
        productId: products.id,
        artStyle: products.artStyle,
        moods: products.moods,
      })
      .from(productCollections)
      .innerJoin(products, eq(productCollections.productId, products.id))
      .where(eq(products.status, "active")),
    db
      .select({
        productId: productVariants.productId,
        shirtColorFamily: productVariants.shirtColorFamily,
      })
      .from(productVariants)
      .innerJoin(products, eq(productVariants.productId, products.id))
      .where(eq(products.status, "active")),
  ]);

  const colById = new Map(allCollections.map((c) => [c.id, c]));

  const colorsByProductId = new Map<string, Set<ShirtColorFamily>>();
  for (const vc of variantColorRows) {
    const set = colorsByProductId.get(vc.productId) ?? new Set<ShirtColorFamily>();
    set.add(vc.shirtColorFamily);
    colorsByProductId.set(vc.productId, set);
  }

  const aggByColId = new Map<
    string,
    {
      productIds: Set<string>;
      artStyles: Set<ArtStyle>;
      moods: Set<Mood>;
      colors: Set<ShirtColorFamily>;
    }
  >();

  for (const link of activeLinks) {
    const entry = aggByColId.get(link.collectionId) ?? {
      productIds: new Set<string>(),
      artStyles: new Set<ArtStyle>(),
      moods: new Set<Mood>(),
      colors: new Set<ShirtColorFamily>(),
    };
    entry.productIds.add(link.productId);
    entry.artStyles.add(link.artStyle);
    for (const m of link.moods) {
      entry.moods.add(m);
    }
    for (const c of colorsByProductId.get(link.productId) ?? []) {
      entry.colors.add(c);
    }
    aggByColId.set(link.collectionId, entry);
  }

  const colorOrder = new Map<ShirtColorFamily, number>(
    COLLECTION_FILTER_COLORS.map((c, idx) => [c, idx])
  );

  const cards: CollectionDirectoryCard[] = [];
  for (const col of allCollections) {
    if (col.status !== "live" || col.parentId === null) continue;
    const agg = aggByColId.get(col.id);
    if (!agg || agg.productIds.size < MIN_LIVE_COLLECTION_PRODUCTS) continue;

    const parent = colById.get(col.parentId);
    cards.push({
      id: col.id,
      slug: col.slug,
      name: col.name,
      parentId: col.parentId,
      parentSlug: parent?.slug,
      parentName: parent?.navLabel ?? parent?.name,
      tagline: col.tagline,
      description: col.description,
      heroImage: col.heroImage,
      heroAlt: col.heroAlt,
      activeProductCount: agg.productIds.size,
      subThemes: col.subThemesJson ?? undefined,
      artStyles: Array.from(agg.artStyles),
      moods: Array.from(agg.moods),
      colors: Array.from(agg.colors).sort(
        (a, b) => (colorOrder.get(a) ?? 99) - (colorOrder.get(b) ?? 99)
      ),
    });
  }

  return cards;
}

export async function getLiveChildCollectionCards(
  parentId: string
): Promise<CollectionDirectoryCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const all = await getCollectionDirectoryCards();
  return all.filter((c) => c.parentId === parentId);
}

/**
 * Computes live homepage discovery facet counts across active products in 2 batched queries.
 */
export async function getHomepageFacetCounts(): Promise<HomepageFacetCounts> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const [activeProducts, variantColors] = await Promise.all([
    db
      .select({
        id: products.id,
        designFormat: products.designFormat,
        moods: products.moods,
      })
      .from(products)
      .where(eq(products.status, "active")),
    db
      .select({
        productId: productVariants.productId,
        shirtColorFamily: productVariants.shirtColorFamily,
      })
      .from(productVariants)
      .innerJoin(products, eq(productVariants.productId, products.id))
      .where(eq(products.status, "active")),
  ]);

  const formats: Record<DesignFormat, number> = {
    graphic_only: 0,
    graphic_and_text: 0,
    text_only: 0,
  };
  const moods: Record<Mood, number> = {
    "cozy-wholesome": 0,
    "dry-humor": 0,
    "dark-folklore": 0,
  };
  const colors: Record<ShirtColorFamily, number> = {
    "washed-black": 0,
    "warm-cream": 0,
    "forest-green": 0,
    navy: 0,
    rust: 0,
    "washed-charcoal": 0,
    "faded-espresso": 0,
  };

  for (const prod of activeProducts) {
    if (prod.designFormat in formats) {
      formats[prod.designFormat] += 1;
    }
    const uniqueMoods = new Set(prod.moods);
    for (const m of uniqueMoods) {
      if (m in moods) {
        moods[m] += 1;
      }
    }
  }

  const productSetsByColor = new Map<ShirtColorFamily, Set<string>>();
  for (const row of variantColors) {
    const set =
      productSetsByColor.get(row.shirtColorFamily) ?? new Set<string>();
    set.add(row.productId);
    productSetsByColor.set(row.shirtColorFamily, set);
  }
  for (const colorKey of COLLECTION_FILTER_COLORS) {
    colors[colorKey] = productSetsByColor.get(colorKey)?.size ?? 0;
  }

  return { formats, moods, colors };
}

/**
 * Returns grouped lookbook sections for /colors (up to 4 representative tees per active shade).
 */
export async function getColorLookbookSections(): Promise<
  ColorLookbookSection[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const activeProducts = await getAllActiveProducts();

  return COLLECTION_FILTER_COLORS.map((colorId) => {
    const matching = activeProducts.filter((p) => p.colors.includes(colorId));
    // Prefer tees whose defaultColor is this shade first for visual accuracy
    const sorted = [...matching].sort((a, b) => {
      const aDefault = a.defaultColor === colorId ? 0 : 1;
      const bDefault = b.defaultColor === colorId ? 0 : 1;
      if (aDefault !== bDefault) return aDefault - bDefault;
      return a.featuredRank - b.featuredRank;
    });
    const meta = COLOR_SWATCHES[colorId];
    return {
      color: colorId,
      label: meta.label,
      hex: meta.hex,
      lightSwatch: meta.lightSwatch,
      description: COLOR_LOOKBOOK_DESCRIPTIONS[colorId],
      count: matching.length,
      products: sorted.slice(0, 4),
    };
  }).filter((section) => section.count > 0);
}

/**
 * Returns grouped lookbook sections for /moods (up to 4 representative tees per active mood).
 */
export async function getMoodLookbookSections(): Promise<
  MoodLookbookSection[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const activeProducts = await getAllActiveProducts();

  return MOOD_OPTIONS.map((opt) => {
    const matching = activeProducts.filter((p) => p.moods.includes(opt.value));
    return {
      mood: opt.value,
      label: opt.shortLabel,
      description: MOOD_LOOKBOOK_DESCRIPTIONS[opt.value],
      count: matching.length,
      products: matching.slice(0, 4),
    };
  }).filter((section) => section.count > 0);
}

/**
 * Returns grouped lookbook sections for /styles (only styles with >= 1 active design).
 */
export async function getStyleLookbookSections(): Promise<
  StyleLookbookSection[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const activeProducts = await getAllActiveProducts();

  return ART_STYLE_OPTIONS.map((opt) => {
    const matching = activeProducts.filter((p) => p.artStyle === opt.value);
    return {
      style: opt.value,
      label: opt.label,
      description: STYLE_LOOKBOOK_DESCRIPTIONS[opt.value],
      count: matching.length,
      products: matching.slice(0, 4),
    };
  }).filter((section) => section.count > 0);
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
        parentId: c.parentId,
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
        parentId: collections.parentId,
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
