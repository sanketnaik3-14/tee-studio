import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  vector,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import type {
  ArtStyle,
  BlankFit,
  CollectionFaq,
  DesignFormat,
  Mood,
  ProductGalleryImage,
  ProductSpecs,
  ShirtColorFamily,
  SizeCode,
  SubTheme,
} from "@/lib/catalog-types";

export const collections = pgTable(
  "collections",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    navLabel: text("nav_label"),
    parentId: text("parent_id").references((): AnyPgColumn => collections.id, {
      onDelete: "set null",
    }),
    status: text("status")
      .$type<"draft" | "live" | "archived">()
      .notNull()
      .default("draft"),
    isFeaturedNav: boolean("is_featured_nav").notNull().default(false),
    featuredOnHome: boolean("featured_on_home").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    heroImage: text("hero_image").notNull(),
    heroAlt: text("hero_alt").notNull(),
    seoTitle: text("seo_title"),
    metaDesc: text("meta_desc"),
    subThemesJson: jsonb("sub_themes_json").$type<SubTheme[] | null>(),
    faqsJson: jsonb("faqs_json").$type<CollectionFaq[] | null>(),
    siblingSlugs: text("sibling_slugs").array().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("collections_parent_id_idx").on(table.parentId),
    index("collections_status_idx").on(table.status),
    index("collections_sort_order_idx").on(table.sortOrder),
  ]
);

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    gmcTitle: text("gmc_title").notNull(),
    priceCents: integer("price_cents").notNull(),
    primaryCollectionSlug: text("primary_collection_slug").notNull(),
    subThemeSlug: text("sub_theme_slug"),
    designFormat: text("design_format").$type<DesignFormat>().notNull(),
    artStyle: text("art_style").$type<ArtStyle>().notNull(),
    moods: text("moods").array().$type<Mood[]>().notNull().default([]),
    blankFit: text("blank_fit").$type<BlankFit>().notNull(),
    defaultColor: text("default_color").$type<ShirtColorFamily>().notNull(),
    primaryImage: text("primary_image").notNull(),
    primaryImageAlt: text("primary_image_alt").notNull(),
    hoverImage: text("hover_image").notNull(),
    hoverImageAlt: text("hover_image_alt").notNull(),
    galleryJson: jsonb("gallery_json").$type<ProductGalleryImage[]>().notNull(),
    videoLoopUrl: text("video_loop_url"),
    modelNote: text("model_note").notNull(),
    rating: real("rating").notNull().default(4.9),
    reviewCount: integer("review_count").notNull().default(0),
    fitConsensus: text("fit_consensus")
      .$type<"Runs Small" | "True to Size" | "Runs Large">()
      .notNull()
      .default("True to Size"),
    designConceptHeading: text("design_concept_heading").notNull(),
    designConceptBody: text("design_concept_body").notNull(),
    lookAndFeelHeading: text("look_and_feel_heading"),
    lookAndFeelBody: text("look_and_feel_body"),
    whoItsForHeading: text("who_its_for_heading").notNull(),
    whoItsForBody: text("who_its_for_body").notNull(),
    specsJson: jsonb("specs_json").$type<ProductSpecs>().notNull(),
    similarSlugs: text("similar_slugs").array().notNull().default([]),
    featuredRank: integer("featured_rank").notNull().default(100),
    status: text("status")
      .$type<"draft" | "active" | "archived">()
      .notNull()
      .default("active"),
    embedding: vector("embedding", { dimensions: 768 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("products_embedding_hnsw_idx").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops")
    ),
    index("products_status_idx").on(table.status),
    index("products_design_format_idx").on(table.designFormat),
    index("products_art_style_idx").on(table.artStyle),
    index("products_blank_fit_idx").on(table.blankFit),
  ]
);

export const productCollections = pgTable(
  "product_collections",
  {
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    collectionId: text("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.productId, table.collectionId] }),
    index("product_collections_collection_id_idx").on(table.collectionId),
  ]
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    shirtColorName: text("shirt_color_name").notNull(),
    shirtColorFamily: text("shirt_color_family")
      .$type<ShirtColorFamily>()
      .notNull(),
    shirtColorHex: text("shirt_color_hex").notNull(),
    size: text("size").$type<SizeCode>().notNull(),
    sku: text("sku").notNull().unique(),
    inStock: boolean("in_stock").notNull().default(true),
  },
  (table) => [
    index("product_variants_product_id_idx").on(table.productId),
    index("product_variants_color_family_idx").on(table.shirtColorFamily),
  ]
);

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    author: text("author").notNull(),
    location: text("location"),
    height: text("height"),
    sizePurchased: text("size_purchased").$type<SizeCode>().notNull(),
    fitLabel: text("fit_label").notNull(),
    fitRating: text("fit_rating")
      .$type<"runs_small" | "true_to_size" | "runs_large">()
      .notNull()
      .default("true_to_size"),
    rating: integer("rating").notNull().default(5),
    quote: text("quote").notNull(),
    photoSrc: text("photo_src"),
    photoAlt: text("photo_alt"),
    verified: boolean("verified").notNull().default(false),
    verifiedBuyer: boolean("verified_buyer").notNull().default(false),
    isDemo: boolean("is_demo").notNull().default(false),
    status: text("status")
      .$type<"pending" | "approved" | "rejected">()
      .notNull()
      .default("pending"),
    orderNumber: text("order_number"),
    reviewerEmail: text("reviewer_email"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("reviews_product_id_idx").on(table.productId),
    index("reviews_product_status_idx").on(table.productId, table.status),
  ]
);

export const contactMessages = pgTable("contact_messages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  orderNumber: text("order_number"),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  status: text("status")
    .$type<"new" | "in_progress" | "resolved">()
    .notNull()
    .default("new"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type CollectionRow = typeof collections.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type ProductVariantRow = typeof productVariants.$inferSelect;
export type ReviewRow = typeof reviews.$inferSelect;
export type ContactMessageRow = typeof contactMessages.$inferSelect;
