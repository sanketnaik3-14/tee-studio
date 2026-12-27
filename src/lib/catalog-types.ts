/**
 * Lightweight client-safe types, filter options, swatches, size specs, and pure formatters.
 * NEVER import heavy catalog arrays or server queries here.
 */

export type DesignFormat = "graphic_only" | "graphic_and_text" | "text_only";

export type ShirtColorFamily =
  | "washed-black"
  | "warm-cream"
  | "forest-green"
  | "navy"
  | "rust"
  | "washed-charcoal"
  | "faded-espresso";

export type ArtStyle =
  | "botanical-field-guide"
  | "woodblock-engraving"
  | "retro-70s-90s"
  | "minimalist-line-art";

export type Mood = "cozy-wholesome" | "dry-humor" | "dark-folklore";

export type BlankFit = "boxy-heavyweight" | "relaxed-unisex";

export type SizeCode = "S" | "M" | "L" | "XL" | "2XL";

export interface ColorSwatchMeta {
  id: ShirtColorFamily;
  label: string;
  /** Dynamic garment dye swatch hex (permitted per DESIGN.md data exception) */
  hex: string;
  lightSwatch?: boolean;
}

export interface SubTheme {
  slug: string;
  label: string;
  thumbnail: string;
  thumbnailAlt: string;
}

export interface CollectionFaq {
  id: string;
  question: string;
  answer: string;
}

export interface CollectionRecord {
  id: string;
  slug: string;
  name: string;
  navLabel?: string;
  parentId: string | null;
  status: "live" | "draft";
  tagline: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  displayCount?: number;
  featuredOnHome?: boolean;
  subThemes?: SubTheme[];
  faqs?: CollectionFaq[];
  siblingSlugs?: string[];
}

export interface ProductGalleryImage {
  src: string;
  alt: string;
  kind: "on-model" | "fit-loop" | "macro" | "detail";
  caption?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  location?: string;
  height?: string;
  sizePurchased: SizeCode;
  fitLabel: string;
  rating: number;
  quote: string;
  photoSrc?: string;
  photoAlt?: string;
  verifiedBuyer: boolean;
  verified?: boolean;
}

export interface ProductSpecs {
  fabricWeight: string;
  silhouette: string;
  printMethod: string;
  care: string;
}

export interface ProductRecord {
  id: string;
  slug: string;
  title: string;
  priceCents: number;
  primaryCollectionSlug: string;
  collectionSlugs: string[];
  categorySlugs: string[];
  subThemeSlug?: string;
  designFormat: DesignFormat;
  artStyle: ArtStyle;
  moods: Mood[];
  blankFit: BlankFit;
  colors: ShirtColorFamily[];
  defaultColor: ShirtColorFamily;
  sizes: SizeCode[];
  primaryImage: string;
  primaryImageAlt: string;
  hoverImage: string;
  hoverImageAlt: string;
  gallery: ProductGalleryImage[];
  modelNote: string;
  rating: number;
  reviewCount: number;
  fitConsensus: "Runs Small" | "True to Size" | "Runs Large";
  designConceptHeading: string;
  designConceptBody: string;
  lookAndFeelHeading?: string;
  lookAndFeelBody?: string;
  whoItsForHeading: string;
  whoItsForBody: string;
  specs: ProductSpecs;
  reviews: ProductReview[];
  similarSlugs: string[];
  createdAt: string;
  featuredRank: number;
}

export interface CategoryDirectoryCard {
  id: string;
  slug: string;
  name: string;
  navLabel?: string;
  tagline: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  liveChildCollectionCount: number;
  activeProductCount: number;
}

export interface CollectionDirectoryCard {
  id: string;
  slug: string;
  name: string;
  parentId: string | null;
  parentSlug?: string;
  parentName?: string;
  tagline: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  activeProductCount: number;
  subThemes?: SubTheme[];
  artStyles: ArtStyle[];
  moods: Mood[];
  colors: ShirtColorFamily[];
}

export interface HomepageFacetCounts {
  formats: Record<DesignFormat, number>;
  moods: Record<Mood, number>;
  colors: Record<ShirtColorFamily, number>;
}

/**
 * Formats category live counts cleanly:
 * Shows "X Collections · Y Designs" only when liveChildCollectionCount >= 2;
 * otherwise shows "Y Designs" (never "0 Collections" or "1 Collection").
 */
export function formatCategoryCountLabel(
  liveChildCollectionCount: number,
  activeProductCount: number
): string {
  const designLabel = `${activeProductCount} ${
    activeProductCount === 1 ? "Design" : "Designs"
  }`;
  if (liveChildCollectionCount >= 2) {
    return `${liveChildCollectionCount} Collections · ${designLabel}`;
  }
  return designLabel;
}

export interface SizeMeasurement {
  size: SizeCode;
  chestIn: string;
  chestCm: number;
  lengthIn: string;
  lengthCm: number;
}

export interface SearchCollectionSummary {
  id: string;
  slug: string;
  parentId: string | null;
  name: string;
  tagline: string;
  heroImage: string;
  heroAlt: string;
}

/**
 * Single source of truth for routing a Category (parentId === null) vs.
 * a Collection (parentId !== null) to its canonical URL.
 */
export function getCollectionHref(item: {
  slug: string;
  parentId: string | null;
}): string {
  return item.parentId === null
    ? `/categories/${item.slug}`
    : `/collections/${item.slug}`;
}

export interface ColorLookbookSection {
  color: ShirtColorFamily;
  label: string;
  hex: string;
  lightSwatch?: boolean;
  description: string;
  count: number;
  products: ProductRecord[];
}

export interface MoodLookbookSection {
  mood: Mood;
  label: string;
  description: string;
  count: number;
  products: ProductRecord[];
}

export interface StyleLookbookSection {
  style: ArtStyle;
  label: string;
  description: string;
  count: number;
  products: ProductRecord[];
}

export interface SearchProductSummary {
  id: string;
  slug: string;
  title: string;
  priceCents: number;
  primaryImage: string;
  primaryImageAlt: string;
}

export interface SearchResponse {
  collections: SearchCollectionSummary[];
  products: SearchProductSummary[];
}

export interface SubjectHubNavItem {
  slug: string;
  label: string;
  href: string;
  childSlugs: readonly string[];
}

/**
 * Single source of truth for top-level Category navigation
 * shared across Header, Homepage, and /collections.
 */
export const SUBJECT_HUB_NAV: readonly SubjectHubNavItem[] = [
  {
    slug: "hobbies",
    label: "Hobbies",
    href: "/categories/hobbies",
    childSlugs: ["bookish-shirts", "mahjong-shirts"],
  },
  {
    slug: "outdoors",
    label: "Outdoors",
    href: "/categories/outdoors",
    childSlugs: [],
  },
  {
    slug: "animals",
    label: "Animals",
    href: "/categories/animals",
    childSlugs: ["birding-shirts"],
  },
  {
    slug: "folklore-art",
    label: "Folklore & Art",
    href: "/categories/folklore-art",
    childSlugs: ["mothman-shirts"],
  },
  {
    slug: "food-drink",
    label: "Food & Drink",
    href: "/categories/food-drink",
    childSlugs: ["coffee-shirts", "sourdough-shirts"],
  },
  {
    slug: "identity",
    label: "Identity",
    href: "/categories/identity",
    childSlugs: [],
  },
  {
    slug: "americana",
    label: "Americana",
    href: "/categories/americana",
    childSlugs: ["western-graphic-tees"],
  },
] as const;

export const COLOR_LOOKBOOK_DESCRIPTIONS: Record<ShirtColorFamily, string> = {
  "washed-black":
    "Pigment-dyed carbon black with softened seams and a broken-in archival finish that makes matte cream and bone inks pop.",
  "warm-cream":
    "Sun-warm oatmeal ivory with substantial 6.1 oz opacity—ideal for fine botanical linework and earth-tone field plates.",
  "forest-green":
    "Deep Pacific pine pigment dye that softens along the double-needle hems and pairs naturally with woodblock cream artwork.",
  navy: "Weathered maritime navy with subtle garment-dyed highs and lows for classic library, trail, and natural-history prints.",
  rust: "Sun-baked desert terracotta inspired by Southwest canyons, vintage rodeo broadsides, and warm canyon clay.",
  "washed-charcoal":
    "Muted slate-graphite wash sitting right between black and heather grey—our signature base for misty Appalachian folklore editions.",
  "faded-espresso":
    "Rich roasted-bean brown with a sun-softened vintage patina tailored for coffee rituals and nocturnal woodland illustrations.",
};

export const MOOD_LOOKBOOK_DESCRIPTIONS: Record<Mood, string> = {
  "cozy-wholesome":
    "Warm indie bookshops, pressed botanicals, national park trails, and slow Sunday coffee rituals—gentle everyday graphics.",
  "dry-humor":
    "Understated wit, quiet clubs, and deadpan letterpress emblems designed for people who hate loud novelty tees.",
  "dark-folklore":
    "Appalachian cryptid field guides, nocturnal engravings, lunar apothecaries, and mysterious regional legends.",
};

export const STYLE_LOOKBOOK_DESCRIPTIONS: Record<ArtStyle, string> = {
  "botanical-field-guide":
    "Museum-plate flora, Latin specimen captions, and detailed natural-history linework inspired by vintage herbarium folios.",
  "woodblock-engraving":
    "High-contrast carved linocut textures, stippled shading, and bold printmaker silhouettes rendered in matte water-based ink.",
  "retro-70s-90s":
    "Sun-faded county fair posters, heritage road-trip signage, and nostalgic neighborhood storefront typography.",
  "minimalist-line-art":
    "Restrained single-weight contour illustrations and quiet studio geometry with generous breathing room.",
};

export const FREE_SHIPPING_THRESHOLD_CENTS = 5000;
export const STANDARD_SHIPPING_CENTS = 495;

export const ALL_SIZES: SizeCode[] = ["S", "M", "L", "XL", "2XL"];

export const COMFORT_COLORS_1717_MEASUREMENTS: SizeMeasurement[] = [
  { size: "S", chestIn: '18.25"', chestCm: 46, lengthIn: '26.62"', lengthCm: 68 },
  { size: "M", chestIn: '20.25"', chestCm: 51, lengthIn: '28.00"', lengthCm: 71 },
  { size: "L", chestIn: '22.00"', chestCm: 56, lengthIn: '29.37"', lengthCm: 75 },
  { size: "XL", chestIn: '24.00"', chestCm: 61, lengthIn: '30.75"', lengthCm: 78 },
  { size: "2XL", chestIn: '26.00"', chestCm: 66, lengthIn: '31.62"', lengthCm: 80 },
];

export const GARMENT_CARE_SUMMARY =
  "Cold wash max 30°C/90°F inside out · No bleach · Tumble dry low · Do not dry-clean";

export const GARMENT_TOLERANCE_NOTE =
  "Measurements are flat garment dimensions for Comfort Colors 1717 relaxed unisex tees (allow ±1.5\" standard garment-dyed production tolerance).";

export const SIZE_GUIDE_MEASUREMENTS: Record<BlankFit, SizeMeasurement[]> = {
  "boxy-heavyweight": COMFORT_COLORS_1717_MEASUREMENTS,
  "relaxed-unisex": COMFORT_COLORS_1717_MEASUREMENTS,
};

export const COLOR_SWATCHES: Record<ShirtColorFamily, ColorSwatchMeta> = {
  "washed-black": { id: "washed-black", label: "Washed Black", hex: "#18181B" },
  "warm-cream": {
    id: "warm-cream",
    label: "Warm Cream",
    hex: "#F2EFE9",
    lightSwatch: true,
  },
  "forest-green": { id: "forest-green", label: "Forest Green", hex: "#166534" },
  navy: { id: "navy", label: "Navy", hex: "#1E293B" },
  rust: { id: "rust", label: "Rust", hex: "#8C3B2B" },
  "washed-charcoal": {
    id: "washed-charcoal",
    label: "Washed Charcoal",
    hex: "#27272A",
  },
  "faded-espresso": {
    id: "faded-espresso",
    label: "Faded Espresso",
    hex: "#6B3A2C",
  },
};

export const DESIGN_FORMAT_OPTIONS: { value: DesignFormat; label: string }[] = [
  { value: "graphic_only", label: "Graphic Only" },
  { value: "graphic_and_text", label: "Graphic + Text" },
  { value: "text_only", label: "Text Only" },
];

export const ART_STYLE_OPTIONS: { value: ArtStyle; label: string }[] = [
  { value: "botanical-field-guide", label: "Botanical / Field Guide" },
  { value: "woodblock-engraving", label: "Woodblock Engraving" },
  { value: "retro-70s-90s", label: "Retro 70s–90s" },
  { value: "minimalist-line-art", label: "Minimalist Line Art" },
];

export const MOOD_OPTIONS: { value: Mood; label: string; shortLabel: string }[] = [
  { value: "cozy-wholesome", label: "Cozy & Wholesome", shortLabel: "Cozy & Wholesome" },
  { value: "dry-humor", label: "Dry / Sarcastic", shortLabel: "Dry Humor" },
  { value: "dark-folklore", label: "Dark & Mysterious", shortLabel: "Dark & Folklore" },
];

export const BLANK_FIT_OPTIONS: { value: BlankFit; label: string }[] = [
  { value: "boxy-heavyweight", label: "Boxy Heavyweight" },
  { value: "relaxed-unisex", label: "Relaxed Unisex" },
];

export const COLLECTION_FILTER_COLORS: ShirtColorFamily[] = [
  "washed-black",
  "warm-cream",
  "forest-green",
  "navy",
  "rust",
  "washed-charcoal",
  "faded-espresso",
];

export const DEFAULT_COLLECTION_FAQS: CollectionFaq[] = [
  {
    id: "faq-fit",
    question: "How do your Comfort Colors 1717 heavyweight tees fit?",
    answer:
      "Every edition is printed on 6.1 oz (207 GSM) garment-dyed 100% ring-spun US cotton (Comfort Colors 1717) with a relaxed unisex silhouette. Tees are pre-shrunk and run true to size; size up one if you prefer a roomier, oversized drape (allow ±1.5\" standard garment-dyed tolerance).",
  },
  {
    id: "faq-print",
    question: "How does the water-based DTG print hold up after washing?",
    answer:
      "We print each shirt to order in the US using matte water-based DTG inks that bond directly into the cotton fibers without heavy plastic shine. Cold wash (max 30°C/90°F) inside out, use no bleach, tumble dry low, and do not dry-clean to keep the print crisp.",
  },
  {
    id: "faq-gift",
    question: "What is your shipping timeline and quality guarantee?",
    answer:
      "Each tee is printed to order in the US (2–5 business days production plus 3–5 business days standard US transit; $4.95 flat or free over $50). Every order is backed by our 30-Day Print & Quality Guarantee—if an item arrives damaged, misprinted, or defective, we replace or refund it free of charge.",
  },
];

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatDesignFormatLabel(format: DesignFormat): string {
  const match = DESIGN_FORMAT_OPTIONS.find((opt) => opt.value === format);
  return match ? match.label : format;
}

export function formatArtStyleLabel(style: ArtStyle): string {
  const match = ART_STYLE_OPTIONS.find((opt) => opt.value === style);
  return match ? match.label : style;
}

export function formatBlankFitLabel(fit: BlankFit): string {
  const match = BLANK_FIT_OPTIONS.find((opt) => opt.value === fit);
  return match ? match.label : fit;
}

export function formatMoodLabel(mood: Mood): string {
  const match = MOOD_OPTIONS.find((opt) => opt.value === mood);
  return match ? match.shortLabel : mood;
}

function addBusinessDays(start: Date, businessDays: number): Date {
  const date = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let added = 0;
  while (added < businessDays) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  return date;
}

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

/**
 * Computes a real estimated delivery window: today + 7 to today + 11 business days.
 * Call only on the client (e.g. via useEstimatedDeliveryRange) so Next.js 16
 * cacheComponents prerendering never reads wall-clock time at build time.
 */
export function getEstimatedDeliveryRange(baseDate: Date = new Date()): string {
  const minDate = addBusinessDays(baseDate, 7);
  const maxDate = addBusinessDays(baseDate, 11);
  return `${SHORT_DATE_FORMATTER.format(minDate)} – ${SHORT_DATE_FORMATTER.format(maxDate)}`;
}
