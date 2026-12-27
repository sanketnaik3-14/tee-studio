import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { sql } from "drizzle-orm";
import * as schema from "../src/db/schema";
import {
  COLOR_SWATCHES,
  type ShirtColorFamily,
} from "../src/lib/catalog-types";
import { SEED_COLLECTIONS, SEED_PRODUCTS } from "./seed-data";

const COLOR_SKU_CODE: Record<ShirtColorFamily, string> = {
  "washed-black": "BLK",
  "warm-cream": "CRM",
  "forest-green": "GRN",
  navy: "NVY",
  rust: "RST",
  "washed-charcoal": "CHAR",
  "faded-espresso": "ESP",
};

function makeProductSkuPrefix(productId: string): string {
  if (productId === "prod-mothman-field-guide") return "MOTHMAN";
  return productId
    .replace(/^prod-/, "")
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "");
}

function mapFitRating(
  fitLabel: string
): "runs_small" | "true_to_size" | "runs_large" {
  const lower = fitLabel.toLowerCase();
  if (lower.includes("small")) return "runs_small";
  if (lower.includes("large")) return "runs_large";
  return "true_to_size";
}

async function main() {
  const connectionUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionUrl) {
    throw new Error(
      "Missing DIRECT_URL or DATABASE_URL in environment. Ensure .env.local is configured."
    );
  }

  const client = neon(connectionUrl);
  const db = drizzle(client, { schema });

  console.log("1. Enabling pgvector extension...");
  await db.execute(sql`CREATE EXTENSION IF NOT EXISTS vector;`);

  // Compute real active product counts per collection (including parent hub child roll-up)
  const slugToId = new Map(SEED_COLLECTIONS.map((c) => [c.slug, c.id]));
  const directProductIdsByColId = new Map<string, Set<string>>();

  for (const col of SEED_COLLECTIONS) {
    directProductIdsByColId.set(col.id, new Set<string>());
  }
  for (const prod of SEED_PRODUCTS) {
    for (const slug of prod.collectionSlugs) {
      const colId = slugToId.get(slug);
      if (colId) {
        directProductIdsByColId.get(colId)?.add(prod.id);
      }
    }
  }

  const effectiveCountByColId = new Map<string, number>();
  for (const col of SEED_COLLECTIONS) {
    const union = new Set(directProductIdsByColId.get(col.id) ?? []);
    if (col.parentId === null) {
      for (const child of SEED_COLLECTIONS) {
        if (child.parentId === col.id) {
          for (const pid of directProductIdsByColId.get(child.id) ?? []) {
            union.add(pid);
          }
        }
      }
    }
    effectiveCountByColId.set(col.id, union.size);
  }

  const toCollectionInsert = (col: (typeof SEED_COLLECTIONS)[number]) => {
    const count = effectiveCountByColId.get(col.id) ?? 0;
    const computedStatus: "draft" | "live" =
      col.status === "live" && count >= 6 ? "live" : "draft";

    return {
      id: col.id,
      slug: col.slug,
      name: col.name,
      navLabel: col.navLabel ?? null,
      parentId: col.parentId,
      status: computedStatus,
      isFeaturedNav: col.isFeaturedNav,
      featuredOnHome: Boolean(col.featuredOnHome),
      sortOrder: col.sortOrder,
      tagline: col.tagline,
      description: col.description,
      heroImage: col.heroImage,
      heroAlt: col.heroAlt,
      seoTitle: col.seoTitle ?? `${col.name} — Field & Press Studio`,
      metaDesc: col.metaDesc ?? col.description.slice(0, 155),
      subThemesJson: col.subThemes ?? null,
      faqsJson: col.faqs ?? null,
      siblingSlugs: col.siblingSlugs ?? [],
    };
  };

  console.log("2. Upserting collections (parent hubs, then niche collections)...");
  const parentRows = SEED_COLLECTIONS.filter((c) => c.parentId === null).map(
    toCollectionInsert
  );
  const childRows = SEED_COLLECTIONS.filter((c) => c.parentId !== null).map(
    toCollectionInsert
  );

  for (const batch of [parentRows, childRows]) {
    if (batch.length === 0) continue;
    await db
      .insert(schema.collections)
      .values(batch)
      .onConflictDoUpdate({
        target: schema.collections.id,
        set: {
          slug: sql`excluded.slug`,
          name: sql`excluded.name`,
          navLabel: sql`excluded.nav_label`,
          parentId: sql`excluded.parent_id`,
          status: sql`excluded.status`,
          isFeaturedNav: sql`excluded.is_featured_nav`,
          featuredOnHome: sql`excluded.featured_on_home`,
          sortOrder: sql`excluded.sort_order`,
          tagline: sql`excluded.tagline`,
          description: sql`excluded.description`,
          heroImage: sql`excluded.hero_image`,
          heroAlt: sql`excluded.hero_alt`,
          seoTitle: sql`excluded.seo_title`,
          metaDesc: sql`excluded.meta_desc`,
          subThemesJson: sql`excluded.sub_themes_json`,
          faqsJson: sql`excluded.faqs_json`,
          siblingSlugs: sql`excluded.sibling_slugs`,
        },
      });
  }

  console.log("3. Upserting products...");
  const productRows = SEED_PRODUCTS.map((prod) => ({
    id: prod.id,
    slug: prod.slug,
    title: prod.title,
    gmcTitle:
      prod.gmcTitle ??
      `${prod.title} — Comfort Colors 1717 6.1 oz Garment-Dyed US Cotton`,
    priceCents: prod.priceCents,
    primaryCollectionSlug: prod.primaryCollectionSlug,
    subThemeSlug: prod.subThemeSlug ?? null,
    designFormat: prod.designFormat,
    artStyle: prod.artStyle,
    moods: prod.moods,
    blankFit: prod.blankFit,
    defaultColor: prod.defaultColor,
    primaryImage: prod.primaryImage,
    primaryImageAlt: prod.primaryImageAlt,
    hoverImage: prod.hoverImage,
    hoverImageAlt: prod.hoverImageAlt,
    galleryJson: prod.gallery,
    videoLoopUrl: prod.videoLoopUrl ?? null,
    modelNote: prod.modelNote,
    rating: prod.rating,
    reviewCount: prod.reviewCount,
    fitConsensus: prod.fitConsensus,
    designConceptHeading: prod.designConceptHeading,
    designConceptBody: prod.designConceptBody,
    lookAndFeelHeading: prod.lookAndFeelHeading ?? null,
    lookAndFeelBody: prod.lookAndFeelBody ?? null,
    whoItsForHeading: prod.whoItsForHeading,
    whoItsForBody: prod.whoItsForBody,
    specsJson: prod.specs,
    similarSlugs: prod.similarSlugs,
    featuredRank: prod.featuredRank,
    status: "active" as const,
    createdAt: new Date(`${prod.createdAt}T12:00:00Z`),
  }));

  await db
    .insert(schema.products)
    .values(productRows)
    .onConflictDoUpdate({
      target: schema.products.id,
      set: {
        slug: sql`excluded.slug`,
        title: sql`excluded.title`,
        gmcTitle: sql`excluded.gmc_title`,
        priceCents: sql`excluded.price_cents`,
        primaryCollectionSlug: sql`excluded.primary_collection_slug`,
        subThemeSlug: sql`excluded.sub_theme_slug`,
        designFormat: sql`excluded.design_format`,
        artStyle: sql`excluded.art_style`,
        moods: sql`excluded.moods`,
        blankFit: sql`excluded.blank_fit`,
        defaultColor: sql`excluded.default_color`,
        primaryImage: sql`excluded.primary_image`,
        primaryImageAlt: sql`excluded.primary_image_alt`,
        hoverImage: sql`excluded.hover_image`,
        hoverImageAlt: sql`excluded.hover_image_alt`,
        galleryJson: sql`excluded.gallery_json`,
        videoLoopUrl: sql`excluded.video_loop_url`,
        modelNote: sql`excluded.model_note`,
        rating: sql`excluded.rating`,
        reviewCount: sql`excluded.review_count`,
        fitConsensus: sql`excluded.fit_consensus`,
        designConceptHeading: sql`excluded.design_concept_heading`,
        designConceptBody: sql`excluded.design_concept_body`,
        lookAndFeelHeading: sql`excluded.look_and_feel_heading`,
        lookAndFeelBody: sql`excluded.look_and_feel_body`,
        whoItsForHeading: sql`excluded.who_its_for_heading`,
        whoItsForBody: sql`excluded.who_its_for_body`,
        specsJson: sql`excluded.specs_json`,
        similarSlugs: sql`excluded.similar_slugs`,
        featuredRank: sql`excluded.featured_rank`,
        status: sql`excluded.status`,
      },
    });

  console.log("4. Upserting product_collections, product_variants, and reviews...");
  const joinRows = SEED_PRODUCTS.flatMap((prod) =>
    prod.collectionSlugs
      .map((slug) => slugToId.get(slug))
      .filter((colId): colId is string => Boolean(colId))
      .map((collectionId) => ({
        productId: prod.id,
        collectionId,
      }))
  );

  if (joinRows.length > 0) {
    await db
      .insert(schema.productCollections)
      .values(joinRows)
      .onConflictDoNothing();
  }

  const variantRows = SEED_PRODUCTS.flatMap((prod) => {
    const skuPrefix = makeProductSkuPrefix(prod.id);
    return prod.colors.flatMap((colorFamily) => {
      const swatch = COLOR_SWATCHES[colorFamily];
      const colorCode = COLOR_SKU_CODE[colorFamily];
      return prod.sizes.map((size) => ({
        id: `var-${prod.id}-${colorFamily}-${size.toLowerCase()}`,
        productId: prod.id,
        shirtColorName: swatch.label,
        shirtColorFamily: colorFamily,
        shirtColorHex: swatch.hex,
        size,
        sku: `FP-${skuPrefix}-${colorCode}-${size}`,
        inStock: true,
      }));
    });
  });

  if (variantRows.length > 0) {
    await db
      .insert(schema.productVariants)
      .values(variantRows)
      .onConflictDoUpdate({
        target: schema.productVariants.id,
        set: {
          shirtColorName: sql`excluded.shirt_color_name`,
          shirtColorFamily: sql`excluded.shirt_color_family`,
          shirtColorHex: sql`excluded.shirt_color_hex`,
          size: sql`excluded.size`,
          sku: sql`excluded.sku`,
          inStock: sql`excluded.in_stock`,
        },
      });
  }

  const reviewRows = SEED_PRODUCTS.flatMap((prod) =>
    prod.reviews.map((rev) => ({
      id: `${prod.id}-${rev.id}`,
      productId: prod.id,
      author: rev.author,
      location: rev.location ?? null,
      height: rev.height ?? null,
      sizePurchased: rev.sizePurchased,
      fitLabel: rev.fitLabel,
      fitRating: mapFitRating(rev.fitLabel),
      rating: rev.rating,
      quote: rev.quote,
      photoSrc: rev.photoSrc ?? null,
      photoAlt: rev.photoAlt ?? null,
      verified: false,
      verifiedBuyer: false,
      isDemo: true,
      status: "approved" as const,
      orderNumber: null,
      reviewerEmail: null,
    }))
  );

  if (reviewRows.length > 0) {
    await db
      .insert(schema.reviews)
      .values(reviewRows)
      .onConflictDoUpdate({
        target: schema.reviews.id,
        set: {
          author: sql`excluded.author`,
          location: sql`excluded.location`,
          height: sql`excluded.height`,
          sizePurchased: sql`excluded.size_purchased`,
          fitLabel: sql`excluded.fit_label`,
          fitRating: sql`excluded.fit_rating`,
          rating: sql`excluded.rating`,
          quote: sql`excluded.quote`,
          photoSrc: sql`excluded.photo_src`,
          photoAlt: sql`excluded.photo_alt`,
          verified: sql`excluded.verified`,
          verifiedBuyer: sql`excluded.verified_buyer`,
          isDemo: sql`excluded.is_demo`,
          status: sql`excluded.status`,
        },
      });
  }

  // Report live table row counts & collection status gate summary
  const [colCount, liveColCount, prodCount, joinCount, varCount, revCount] =
    await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(schema.collections),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.collections)
        .where(sql`${schema.collections.status} = 'live'`),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.products),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.productCollections),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.productVariants),
      db.select({ count: sql<number>`count(*)::int` }).from(schema.reviews),
    ]);

  console.log("Seed complete! Neon table row counts:");
  console.log(
    `  collections:         ${colCount[0]?.count ?? 0} (${liveColCount[0]?.count ?? 0} live, ${(colCount[0]?.count ?? 0) - (liveColCount[0]?.count ?? 0)} draft)`
  );
  console.log(`  products:            ${prodCount[0]?.count ?? 0}`);
  console.log(`  product_collections: ${joinCount[0]?.count ?? 0}`);
  console.log(`  product_variants:    ${varCount[0]?.count ?? 0}`);
  console.log(`  reviews:             ${revCount[0]?.count ?? 0}`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
