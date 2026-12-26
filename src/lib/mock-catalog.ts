import "server-only";

import {
  ALL_SIZES,
  DEFAULT_COLLECTION_FAQS,
  type CollectionRecord,
  type ProductGalleryImage,
  type ProductRecord,
  type ProductReview,
  type ProductSpecs,
  type SearchResponse,
} from "@/lib/catalog-types";

/**
 * Field & Press Studio — Server-Only Mock Catalog
 * Structured cleanly to mirror future PostgreSQL + Drizzle ORM tables:
 *   - collections (2-tier flat URLs via parentId: null | string)
 *   - products (with controlled enums for faceted filtering & SEO)
 *   - productCollections (many-to-many join)
 *   - productReviews (verified buyer reviews + fit ratings)
 */

export const COLLECTIONS: CollectionRecord[] = [
  // --- 7 PARENT HUBS ---
  {
    id: "hub-hobbies",
    slug: "hobbies",
    name: "Hobbies & Craft",
    navLabel: "Hobbies",
    parentId: null,
    status: "live",
    tagline: "Bookish, analog craft, studio pastimes & quiet clubs",
    description:
      "Original small-batch tees celebrating indie bookstores, tabletop clubs, botanical study, and slow weekend crafts on 240 GSM garment-dyed cotton.",
    heroImage: "/images/demo/collection-bookish-oatmeal.webp",
    heroAlt:
      "Model wearing an oatmeal botanical bookshop graphic tee near wooden bookshelves",
  },
  {
    id: "hub-outdoors",
    slug: "outdoors",
    name: "Outdoors",
    navLabel: "Outdoors",
    parentId: null,
    status: "live",
    tagline: "National park trails, Pacific Northwest pines & desert mesas",
    description:
      "Field-guide illustrations and trail engravings inspired by state parks, backcountry camps, and regional flora.",
    heroImage: "/images/demo/similar-yosemite-pine.webp",
    heroAlt: "Model wearing Yosemite Pine Linocut Tee on a sunlit trail",
  },
  {
    id: "hub-animals",
    slug: "animals",
    name: "Animals",
    navLabel: "Animals",
    parentId: null,
    status: "live",
    tagline: "Natural-history plates, birding clubs & desert wildlife",
    description:
      "Detailed zoological engravings and woodland wildlife editions printed in matte water-based ink.",
    heroImage: "/images/demo/similar-appalachian-moth.webp",
    heroAlt: "Model wearing Appalachian Trail Moth Tee in navy cotton",
  },
  {
    id: "hub-folklore-art",
    slug: "folklore-art",
    name: "Folklore & Art",
    navLabel: "Folklore & Art",
    parentId: null,
    status: "live",
    tagline: "Regional cryptids, Appalachian legends & linocut prints",
    description:
      "Point Pleasant Mothman plates, Pacific Northwest field sightings, and woodblock print editions.",
    heroImage: "/images/demo/collection-mothman-slate.webp",
    heroAlt:
      "Model wearing a slate-charcoal field-guide engraving Mothman graphic tee in misty pine forest",
  },
  {
    id: "hub-food-drink",
    slug: "food-drink",
    name: "Food & Drink",
    navLabel: "Food & Drink",
    parentId: null,
    status: "live",
    tagline: "Pour-over coffee rituals, sourdough loaves & neighborhood cafes",
    description:
      "Warm cafe typography and vintage provisions illustrations crafted for home brewers and pastry regulars.",
    heroImage: "/images/demo/bookish-rainy-bookshop.webp",
    heroAlt: "Model wearing a dark illustrated cafe and bookshop graphic tee",
  },
  {
    id: "hub-identity",
    slug: "identity",
    name: "Identity",
    navLabel: "Identity",
    parentId: null,
    status: "live",
    tagline: "Quiet clubs, regional pride & dry-humor typography",
    description:
      "Understated editorial emblems for introverted readers, night owls, and independent creatives.",
    heroImage: "/images/demo/bookish-quiet-readers.webp",
    heroAlt: "Model wearing Quiet Readers Club Woodblock Tee in forest green",
  },
  {
    id: "hub-americana",
    slug: "americana",
    name: "Americana & Western",
    navLabel: "Americana",
    parentId: null,
    status: "live",
    tagline: "Desert Americana, vintage rodeo posters & roadside signs",
    description:
      "Sun-washed terracotta and espresso blanks printed with heritage Western illustration and hand-drawn lettering.",
    heroImage: "/images/demo/collection-western-rodeo.webp",
    heroAlt:
      "Model wearing a terracotta desert Americana vintage rodeo graphic tee in golden-hour light",
  },

  // --- NICHE COLLECTIONS (FLAGSHIPS + SIBLINGS) ---
  {
    id: "col-bookish-shirts",
    slug: "bookish-shirts",
    name: "Bookish Shirts",
    parentId: "hub-hobbies",
    status: "live",
    tagline: "Botanical, fantasy & indie bookstore art",
    description:
      "Every edition features original botanical and literary illustration created with independent printmakers for indie bookstore regulars and fantasy readers. Screen-printed in small batches on garment-dyed 240 GSM combed cotton.",
    heroImage: "/images/demo/collection-bookish-oatmeal.webp",
    heroAlt:
      "Model wearing an oatmeal botanical bookshop graphic tee near wooden bookshelves",
    displayCount: 14,
    featuredOnHome: true,
    subThemes: [
      {
        slug: "all",
        label: "All Bookish",
        thumbnail: "/images/demo/collection-bookish-oatmeal.webp",
        thumbnailAlt:
          "Oatmeal botanical bookshop graphic tee worn near wooden bookshelves",
      },
      {
        slug: "fantasy-dark-academia",
        label: "Fantasy & Dark Academia",
        thumbnail: "/images/demo/bookish-midnight-apothecary.webp",
        thumbnailAlt:
          "Washed-black lunar apothecary graphic tee styled for fantasy and dark academia",
      },
      {
        slug: "botanical-library",
        label: "Botanical Library",
        thumbnail: "/images/demo/bookish-pressed-ferns.webp",
        thumbnailAlt:
          "Warm-cream pressed ferns and stacked books botanical library graphic tee",
      },
      {
        slug: "coffee-reading",
        label: "Coffee & Reading",
        thumbnail: "/images/demo/hero-bookshop-forest.webp",
        thumbnailAlt:
          "Forest-green indie bookshop tee worn while browsing shelves in morning light",
      },
    ],
    faqs: DEFAULT_COLLECTION_FAQS,
    siblingSlugs: [
      "coffee-shirts",
      "sourdough-shirts",
      "mahjong-shirts",
      "birding-shirts",
    ],
  },
  {
    id: "col-western-graphic-tees",
    slug: "western-graphic-tees",
    name: "Western Graphic Tees",
    parentId: "hub-americana",
    status: "live",
    tagline: "Desert Americana & vintage rodeo prints",
    description:
      "Sun-faded heavyweight tees inspired by mid-century desert rodeo broadsides, canyon trail markers, and Southwest folklore engravings. Screen-printed in small runs on 240 GSM combed cotton.",
    heroImage: "/images/demo/collection-western-rodeo.webp",
    heroAlt:
      "Model wearing a terracotta desert Americana vintage rodeo graphic tee in golden-hour light",
    displayCount: 12,
    featuredOnHome: true,
    faqs: DEFAULT_COLLECTION_FAQS,
    siblingSlugs: ["mothman-shirts", "outdoors", "bookish-shirts"],
  },
  {
    id: "col-mothman-shirts",
    slug: "mothman-shirts",
    name: "Mothman & Cryptids",
    parentId: "hub-folklore-art",
    status: "live",
    tagline: "Point Pleasant folklore & field-guide engravings",
    description:
      "Archival natural-history plates and linocut field guides dedicated to Point Pleasant Mothman lore, Pacific Northwest sightings, and Appalachian woodland legends.",
    heroImage: "/images/demo/collection-mothman-slate.webp",
    heroAlt:
      "Model wearing a slate-charcoal field-guide engraving Mothman graphic tee in misty pine forest",
    displayCount: 10,
    featuredOnHome: true,
    faqs: DEFAULT_COLLECTION_FAQS,
    siblingSlugs: ["western-graphic-tees", "outdoors", "bookish-shirts"],
  },
  {
    id: "col-coffee-shirts",
    slug: "coffee-shirts",
    name: "Coffee Shirts",
    parentId: "hub-food-drink",
    status: "live",
    tagline: "Morning pour-over & independent roastery art",
    description:
      "Small-batch coffeehouse editions for espresso regulars, slow-baristas, and weekend bookshop browsers.",
    heroImage: "/images/demo/bookish-rainy-bookshop.webp",
    heroAlt: "Model wearing an illustrated cafe and bookshop graphic tee",
    siblingSlugs: ["bookish-shirts", "sourdough-shirts", "birding-shirts"],
  },
  {
    id: "col-sourdough-shirts",
    slug: "sourdough-shirts",
    name: "Sourdough Shirts",
    parentId: "hub-food-drink",
    status: "live",
    tagline: "Heirloom grain botanicals & hearth baker prints",
    description:
      "Editorial botanical grain plates and bakery press typography printed on warm cream and forest heavyweight blanks.",
    heroImage: "/images/demo/bookish-pressed-ferns.webp",
    heroAlt: "Model wearing a warm-cream botanical study graphic tee",
    siblingSlugs: ["coffee-shirts", "bookish-shirts", "mahjong-shirts"],
  },
  {
    id: "col-mahjong-shirts",
    slug: "mahjong-shirts",
    name: "Mahjong Shirts",
    parentId: "hub-hobbies",
    status: "live",
    tagline: "Carved tile engravings & tabletop club editions",
    description:
      "Woodblock-inspired tabletop club graphics printed in crisp archival ink on garment-dyed cotton.",
    heroImage: "/images/demo/bookish-quiet-readers.webp",
    heroAlt: "Model wearing a forest-green woodblock club tee",
    siblingSlugs: ["bookish-shirts", "birding-shirts", "coffee-shirts"],
  },
  {
    id: "col-birding-shirts",
    slug: "birding-shirts",
    name: "Birding Shirts",
    parentId: "hub-animals",
    status: "live",
    tagline: "Field ornithology plates & woodland watchers",
    description:
      "Vintage field-guide engravings for early-morning trail walkers and backyard ornithologists.",
    heroImage: "/images/demo/similar-appalachian-moth.webp",
    heroAlt: "Model wearing a field-guide natural history graphic tee",
    siblingSlugs: ["mothman-shirts", "outdoors", "bookish-shirts"],
  },
];

const DEFAULT_SPECS_BOXY: ProductSpecs = {
  fabricWeight: "240 GSM 100% Ring-Spun Combed Cotton",
  silhouette: "Garment-Dyed Boxy Fit",
  printMethod: "Water-Based DTG Print",
  care: "Pre-Shrunk · Wash Cold Inside Out",
};

const DEFAULT_SPECS_RELAXED: ProductSpecs = {
  fabricWeight: "240 GSM 100% Ring-Spun Combed Cotton",
  silhouette: "Garment-Dyed Relaxed Unisex",
  printMethod: "Water-Based Screen Print",
  care: "Pre-Shrunk · Wash Cold Inside Out",
};

const MOTHMAN_REVIEWS: ProductReview[] = [
  {
    id: "rev-hannah",
    author: "Hannah R.",
    location: "Charleston, WV",
    height: '5\'9"',
    sizePurchased: "L",
    fitLabel: "Size L · Boxy Fit",
    rating: 5,
    quote:
      "The 240 GSM cotton has real heft without feeling stiff, and the linocut Mothman print looks like an actual field-guide etching up close.",
    photoSrc: "/images/demo/collection-mothman-slate.webp",
    photoAlt: "Customer Hannah R. wearing the heavyweight field guide tee outdoors",
    verified: true,
  },
  {
    id: "rev-devon",
    author: "Devon K.",
    location: "Asheville, NC",
    height: '5\'10"',
    sizePurchased: "M",
    fitLabel: "Size M · True to Size",
    rating: 5,
    quote:
      "Washed it four times already and the collar still sits flat. Zero cracking on the cream ink—easily my favorite folklore tee.",
    photoSrc: "/images/demo/mothman-pdp-loop.webp",
    photoAlt: "Customer Devon K. showing the relaxed drape and heavyweight cotton fit",
    verified: true,
  },
];

const BOOKISH_REVIEWS: ProductReview[] = [
  {
    id: "rev-claire",
    author: "Claire M.",
    location: "Portland, OR",
    height: '5\'7"',
    sizePurchased: "M",
    fitLabel: "Size M · True to Size",
    rating: 5,
    quote:
      "Wore this to our Sunday book club and three people asked which indie press printed it. Substantial 240 GSM jersey with zero plastic feel.",
    photoSrc: "/images/demo/collection-bookish-oatmeal.webp",
    photoAlt: "Customer Claire M. wearing a bookish graphic tee near bookshelves",
    verified: true,
  },
  {
    id: "rev-marcus",
    author: "Marcus T.",
    location: "Minneapolis, MN",
    height: '5\'11"',
    sizePurchased: "L",
    fitLabel: "Size L · Relaxed Fit",
    rating: 5,
    quote:
      "The water-based ink feels woven right into the cotton and the ribbed collar holds its shape after multiple cold washes.",
    photoSrc: "/images/demo/hero-bookshop-forest.webp",
    photoAlt: "Customer Marcus T. browsing shelves in a heavyweight bookshop tee",
    verified: true,
  },
];

const WESTERN_OUTDOORS_REVIEWS: ProductReview[] = [
  {
    id: "rev-elena",
    author: "Elena S.",
    location: "Santa Fe, NM",
    height: '5\'8"',
    sizePurchased: "M",
    fitLabel: "Size M · Boxy Fit",
    rating: 5,
    quote:
      "The sun-washed garment dye looks vintage right out of the kraft paper wrap, and the heavyweight drape sits cleanly at the hip.",
    photoSrc: "/images/demo/collection-western-rodeo.webp",
    photoAlt: "Customer Elena S. wearing a terracotta Western graphic tee outdoors",
    verified: true,
  },
  {
    id: "rev-noah",
    author: "Noah B.",
    location: "Bend, OR",
    height: '6\'0"',
    sizePurchased: "L",
    fitLabel: "Size L · True to Size",
    rating: 5,
    quote:
      "Crisp linework with zero stiffness across the chest. Packed it for a week-long road trip and it softened even more after the first wash.",
    photoSrc: "/images/demo/similar-yosemite-pine.webp",
    photoAlt: "Customer Noah B. wearing a trail linocut tee outdoors",
    verified: true,
  },
];

/**
 * Standard 3-image gallery for tees without a dedicated fit-loop video
 * (avoids showing unrelated Mothman forest footage on Bookish/Western tees).
 */
function makeEditorialGallery(
  primaryImage: string,
  primaryAlt: string,
  modelCaption: string
): ProductGalleryImage[] {
  return [
    {
      src: primaryImage,
      alt: primaryAlt,
      kind: "on-model",
      caption: modelCaption,
    },
    {
      src: "/images/demo/macro-water-based-ink.webp",
      alt: "Close-up macro photograph of matte water-based chest print ink texture on 240 GSM combed cotton",
      kind: "macro",
    },
    {
      src: "/images/demo/mothman-pdp-collar-detail.webp",
      alt: "Flat-lay garment detail showing thick ribbed collar and reinforced back neck seam",
      kind: "detail",
    },
  ];
}

/**
 * 4-image gallery with matching 5s Mothman/folklore fit loop in Slot #2.
 */
function makeMothmanLoopGallery(
  primaryImage: string,
  primaryAlt: string,
  modelCaption: string
): ProductGalleryImage[] {
  return [
    {
      src: primaryImage,
      alt: primaryAlt,
      kind: "on-model",
      caption: modelCaption,
    },
    {
      src: "/images/demo/mothman-pdp-loop.webp",
      alt: "5-second lifestyle fit loop showing washed-charcoal heavyweight cotton drape in misty pine woods",
      kind: "fit-loop",
    },
    {
      src: "/images/demo/macro-water-based-ink.webp",
      alt: "Close-up macro photograph of matte water-based chest print ink texture on 240 GSM combed cotton",
      kind: "macro",
    },
    {
      src: "/images/demo/mothman-pdp-collar-detail.webp",
      alt: "Flat-lay garment detail showing thick ribbed collar and reinforced back neck seam",
      kind: "detail",
    },
  ];
}

export const PRODUCTS: ProductRecord[] = [
  // =========================================================================
  // FEATURED PDP: POINT PLEASANT MOTHMAN FIELD GUIDE TEE
  // =========================================================================
  {
    id: "prod-mothman-field-guide",
    slug: "point-pleasant-mothman-field-guide-tee",
    title: "Point Pleasant Mothman Field Guide Tee",
    priceCents: 3200,
    primaryCollectionSlug: "mothman-shirts",
    collectionSlugs: ["mothman-shirts", "folklore-art", "outdoors"],
    designFormat: "graphic_and_text",
    artStyle: "woodblock-engraving",
    moods: ["dark-folklore"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-charcoal", "forest-green", "warm-cream", "faded-espresso"],
    defaultColor: "washed-charcoal",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/mothman-pdp-model.webp",
    primaryImageAlt:
      "Model outdoors near misty pine trees wearing a washed-charcoal heavyweight tee with a cream linocut Mothman field-guide illustration",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt:
      "Close-up macro photograph of matte water-based chest print ink texture on 240 GSM combed cotton",
    gallery: makeMothmanLoopGallery(
      "/images/demo/mothman-pdp-model.webp",
      "Model outdoors near misty pine trees wearing a washed-charcoal heavyweight tee with a cream linocut Mothman field-guide illustration",
      'Model is 5\'10" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'10" wearing size L (Boxy Fit)',
    rating: 4.9,
    reviewCount: 18,
    fitConsensus: "True to Size",
    designConceptHeading: "Field Notes from Point Pleasant",
    designConceptBody:
      "Inspired by 1960s West Virginia state-park trail pamphlets and regional natural-history plates. Our illustrator carved the original Mothman specimen study using fine linocut engraving linework before transferring it to screen. Every detail—from wing venation to the Silver Bridge horizon—is rendered in matte archival cream ink.",
    whoItsForHeading: "Built for Lore Fans & Trail Days",
    whoItsForBody:
      "Designed for Appalachian cryptid lore enthusiasts, weekend hikers, and collectors of substantial vintage-weight tees. The boxy garment-dyed silhouette sits cleanly at the hip with a structured ribbed collar that never bacon-necks. Size up one if you prefer an oversized drape.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: MOTHMAN_REVIEWS,
    similarSlugs: [
      "pacific-northwest-bigfoot-field-tee",
      "yosemite-pine-linocut-tee",
      "appalachian-trail-moth-tee",
      "desert-jackalope-engraving-tee",
    ],
    createdAt: "2026-11-28",
    featuredRank: 1,
  },

  // =========================================================================
  // BOOKISH SHIRTS — 14 DESIGNS (EXACT MATCH TO SCREEN.PNG FACET COUNTS)
  // =========================================================================
  {
    id: "prod-midnight-apothecary",
    slug: "midnight-apothecary-library-tee",
    title: "Midnight Apothecary Library Tee",
    priceCents: 3200,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "identity"],
    subThemeSlug: "fantasy-dark-academia",
    designFormat: "graphic_only",
    artStyle: "woodblock-engraving",
    moods: ["dark-folklore", "cozy-wholesome"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-black", "forest-green", "warm-cream", "navy"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-midnight-apothecary.webp",
    primaryImageAlt: "Model wearing Midnight Apothecary Library Tee in Washed Black",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Water-based ink texture close-up on heavyweight cotton",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-midnight-apothecary.webp",
      "Model wearing Midnight Apothecary Library Tee in Washed Black",
      'Model is 5\'8" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Boxy Fit)',
    rating: 4.9,
    reviewCount: 24,
    fitConsensus: "True to Size",
    designConceptHeading: "Nocturnal Stacks & Lunar Botanicals",
    designConceptBody:
      "Drawn in fine stipple and woodblock crosshatching, this lunar apothecary bookshop plate pairs stacked leatherbound folios with pressed nightshade and crescent phases.",
    whoItsForHeading: "For Fantasy Readers & Late-Night Browsers",
    whoItsForBody:
      "Cut from 240 GSM garment-dyed combed cotton with a relaxed dropped shoulder that layers cleanly under tweed, denim, or cardigan sleeves.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "annotated-margins-manuscript-tee",
      "quiet-readers-club-woodblock-tee",
      "pressed-ferns-first-editions-tee",
      "rainy-day-indie-bookshop-tee",
    ],
    createdAt: "2026-11-25",
    featuredRank: 1,
  },
  {
    id: "prod-pressed-ferns",
    slug: "pressed-ferns-first-editions-tee",
    title: "Pressed Ferns & First Editions Tee",
    priceCents: 2900,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "sourdough-shirts"],
    subThemeSlug: "botanical-library",
    designFormat: "graphic_only",
    artStyle: "botanical-field-guide",
    moods: ["cozy-wholesome"],
    blankFit: "relaxed-unisex",
    colors: ["warm-cream", "forest-green", "rust"],
    defaultColor: "warm-cream",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-pressed-ferns.webp",
    primaryImageAlt: "Model wearing Pressed Ferns and First Editions Tee in Warm Cream",
    hoverImage: "/images/demo/collection-bookish-oatmeal.webp",
    hoverImageAlt: "Oatmeal botanical bookshop tee detail",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-pressed-ferns.webp",
      "Model wearing Pressed Ferns and First Editions Tee in Warm Cream",
      'Model is 5\'7" wearing size M (Relaxed Unisex)'
    ),
    modelNote: 'Model is 5\'7" wearing size M (Relaxed Unisex)',
    rating: 4.8,
    reviewCount: 19,
    fitConsensus: "True to Size",
    designConceptHeading: "Herbarium Bookmarks",
    designConceptBody:
      "An archival botanical illustration of woodland maidenhair ferns and eucalyptus sprigs pressed between clothbound first editions.",
    whoItsForHeading: "For Quiet Weekends & Plant-Filled Shelves",
    whoItsForBody:
      "Our Relaxed Unisex 240 GSM jersey gives a clean, non-boxy drape with breathable water-based olive and sage inks.",
    specs: DEFAULT_SPECS_RELAXED,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "botanical-conservatory-study-tee",
      "quiet-readers-club-woodblock-tee",
      "midnight-apothecary-library-tee",
      "rainy-day-indie-bookshop-tee",
    ],
    createdAt: "2026-11-24",
    featuredRank: 2,
  },
  {
    id: "prod-quiet-readers",
    slug: "quiet-readers-club-woodblock-tee",
    title: "Quiet Readers Club Woodblock Tee",
    priceCents: 3400,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "identity", "mahjong-shirts"],
    subThemeSlug: "botanical-library",
    designFormat: "graphic_only",
    artStyle: "woodblock-engraving",
    moods: ["cozy-wholesome"],
    blankFit: "boxy-heavyweight",
    colors: ["forest-green", "washed-black", "navy", "warm-cream"],
    defaultColor: "forest-green",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-quiet-readers.webp",
    primaryImageAlt: "Model wearing Quiet Readers Club Woodblock Tee in Forest Green",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of water-based screen print ink texture",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-quiet-readers.webp",
      "Model wearing Quiet Readers Club Woodblock Tee in Forest Green",
      'Model is 5\'8" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'8" wearing size L (Boxy Fit)',
    rating: 5.0,
    reviewCount: 15,
    fitConsensus: "True to Size",
    designConceptHeading: "Carved Linoleum Emblem",
    designConceptBody:
      "Hand-carved botanical framing around an open hardcover volume, printed in warm unbleached cream ink on deep forest jersey.",
    whoItsForHeading: "For Silent Book Clubs & Library Regulars",
    whoItsForBody:
      "Heavyweight 240 GSM cotton with a thick 1-inch ribbed collar engineered to keep its shape wash after wash.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "midnight-apothecary-library-tee",
      "pressed-ferns-first-editions-tee",
      "annotated-margins-manuscript-tee",
      "botanical-conservatory-study-tee",
    ],
    createdAt: "2026-11-22",
    featuredRank: 3,
  },
  {
    id: "prod-annotated-margins",
    slug: "annotated-margins-manuscript-tee",
    title: "Annotated Margins Manuscript Tee",
    priceCents: 3200,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "identity"],
    subThemeSlug: "fantasy-dark-academia",
    designFormat: "graphic_only",
    artStyle: "botanical-field-guide",
    moods: ["dark-folklore"],
    blankFit: "boxy-heavyweight",
    colors: ["navy", "warm-cream", "washed-black"],
    defaultColor: "navy",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-annotated-margins.webp",
    primaryImageAlt: "Model wearing Annotated Margins Manuscript Tee in Navy",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of water-based ink on cotton jersey",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-annotated-margins.webp",
      "Model wearing Annotated Margins Manuscript Tee in Navy",
      'Model is 5\'7" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'7" wearing size M (Boxy Fit)',
    rating: 4.9,
    reviewCount: 11,
    fitConsensus: "True to Size",
    designConceptHeading: "Illuminated Marginalia Plate",
    designConceptBody:
      "Drawn from archival scholar notebooks and medieval flora illustrations, printed in warm bone ink on garment-dyed deep navy.",
    whoItsForHeading: "For Pencil-in-Hand Annotators",
    whoItsForBody:
      "Pre-shrunk boxy heavyweight blank with breathable ink that softens into a vintage studio tee.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "midnight-apothecary-library-tee",
      "quiet-readers-club-woodblock-tee",
      "rainy-day-indie-bookshop-tee",
      "pressed-ferns-first-editions-tee",
    ],
    createdAt: "2026-11-20",
    featuredRank: 4,
  },
  {
    id: "prod-botanical-conservatory",
    slug: "botanical-conservatory-study-tee",
    title: "Botanical Conservatory Study Tee",
    priceCents: 2900,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "outdoors"],
    subThemeSlug: "botanical-library",
    designFormat: "graphic_only",
    artStyle: "botanical-field-guide",
    moods: ["cozy-wholesome"],
    blankFit: "relaxed-unisex",
    colors: ["rust", "warm-cream", "forest-green"],
    defaultColor: "rust",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-botanical-conservatory.webp",
    primaryImageAlt: "Model wearing Botanical Conservatory Study Tee in Rust",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of print ink texture on cotton",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-botanical-conservatory.webp",
      "Model wearing Botanical Conservatory Study Tee in Rust",
      'Model is 5\'8" wearing size M (Relaxed Unisex)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Relaxed Unisex)',
    rating: 4.8,
    reviewCount: 14,
    fitConsensus: "True to Size",
    designConceptHeading: "Victorian Glasshouse Architecture",
    designConceptBody:
      "Architectural line illustration of an ironwork glass conservatory brimming with potted palms and rare botanical reference volumes.",
    whoItsForHeading: "For Greenhouse Visitors & Garden Readers",
    whoItsForBody:
      "Garment-dyed in warm terracotta rust on our 240 GSM Relaxed Unisex blank for effortless daily wear.",
    specs: DEFAULT_SPECS_RELAXED,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "pressed-ferns-first-editions-tee",
      "quiet-readers-club-woodblock-tee",
      "rainy-day-indie-bookshop-tee",
      "midnight-apothecary-library-tee",
    ],
    createdAt: "2026-11-18",
    featuredRank: 5,
  },
  {
    id: "prod-rainy-bookshop",
    slug: "rainy-day-indie-bookshop-tee",
    title: "Rainy Day Indie Bookshop Tee",
    priceCents: 3400,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "coffee-shirts", "food-drink"],
    subThemeSlug: "coffee-reading",
    designFormat: "graphic_only",
    artStyle: "retro-70s-90s",
    moods: ["cozy-wholesome", "dry-humor"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-black", "navy", "forest-green", "rust"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-rainy-bookshop.webp",
    primaryImageAlt: "Model wearing Rainy Day Indie Bookshop Tee in Washed Black",
    hoverImage: "/images/demo/hero-bookshop-forest.webp",
    hoverImageAlt: "Indie bookshop storefront detail",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-rainy-bookshop.webp",
      "Model wearing Rainy Day Indie Bookshop Tee in Washed Black",
      'Model is 5\'7" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'7" wearing size L (Boxy Fit)',
    rating: 4.9,
    reviewCount: 22,
    fitConsensus: "True to Size",
    designConceptHeading: "Corner Storefront in Drizzle",
    designConceptBody:
      "A nostalgic two-tone print of a glowing neighborhood bookshop awning, rain-slicked cobblestones, and a hot cup of coffee waiting inside.",
    whoItsForHeading: "For Indie Bookstore Loyalists",
    whoItsForBody:
      "Printed on our structured Boxy Heavyweight 240 GSM blank in washed black.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "midnight-apothecary-library-tee",
      "annotated-margins-manuscript-tee",
      "quiet-readers-club-woodblock-tee",
      "botanical-conservatory-study-tee",
    ],
    createdAt: "2026-11-16",
    featuredRank: 6,
  },
  // --- Remaining 8 Bookish designs (5 graphic_and_text + 3 text_only) ---
  {
    id: "prod-indie-bookshop-botanical",
    slug: "indie-bookshop-botanical-tee",
    title: "Wilderness Bookshop Botanical Tee",
    priceCents: 3200,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "outdoors"],
    subThemeSlug: "botanical-library",
    designFormat: "graphic_and_text",
    artStyle: "botanical-field-guide",
    moods: ["cozy-wholesome"],
    blankFit: "boxy-heavyweight",
    colors: ["forest-green", "warm-cream"],
    defaultColor: "forest-green",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/hero-bookshop-forest.webp",
    primaryImageAlt:
      "Person wearing a forest-green illustrated bookshop graphic tee in warm window light",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Water-based screen print ink texture on cotton",
    gallery: makeEditorialGallery(
      "/images/demo/hero-bookshop-forest.webp",
      "Person wearing a forest-green illustrated bookshop graphic tee in warm window light",
      'Model is 5\'9" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'9" wearing size L (Boxy Fit)',
    rating: 4.9,
    reviewCount: 31,
    fitConsensus: "True to Size",
    designConceptHeading: "Edition 014 · The Wilderness Bookshop",
    designConceptBody:
      "Our flagship Edition 014 print pairs hand-lettered serif typography with native Pacific flora for readers who pack paperbacks on every trip.",
    whoItsForHeading: "For Trail Readers & Bookshop Hunters",
    whoItsForBody:
      "Garment-dyed forest green 240 GSM cotton with a soft matte hand feel from day one.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "quiet-readers-club-woodblock-tee",
      "pressed-ferns-first-editions-tee",
      "botanical-conservatory-study-tee",
      "rainy-day-indie-bookshop-tee",
    ],
    createdAt: "2026-11-15",
    featuredRank: 7,
  },
  {
    id: "prod-flora-folio-herbarium",
    slug: "flora-folio-herbarium-tee",
    title: "Flora & Folio Herbarium Tee",
    priceCents: 3200,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "sourdough-shirts"],
    subThemeSlug: "botanical-library",
    designFormat: "graphic_and_text",
    artStyle: "botanical-field-guide",
    moods: ["cozy-wholesome"],
    blankFit: "boxy-heavyweight",
    colors: ["warm-cream"],
    defaultColor: "warm-cream",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/collection-bookish-oatmeal.webp",
    primaryImageAlt:
      "Model wearing an oatmeal botanical bookshop graphic tee near wooden bookshelves",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of ink texture on 240 GSM jersey",
    gallery: makeEditorialGallery(
      "/images/demo/collection-bookish-oatmeal.webp",
      "Model wearing an oatmeal botanical bookshop graphic tee near wooden bookshelves",
      'Model is 5\'7" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'7" wearing size M (Boxy Fit)',
    rating: 4.9,
    reviewCount: 16,
    fitConsensus: "True to Size",
    designConceptHeading: "Archival Reading Room Plate",
    designConceptBody:
      "Inspired by vintage museum botanical folios, featuring hand-set Latin plant names beneath a blooming hardcover stack.",
    whoItsForHeading: "For Botanical Collectors & Book Lovers",
    whoItsForBody:
      "Warm cream 240 GSM combed jersey with crisp earth-tone water-based inks.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "pressed-ferns-first-editions-tee",
      "indie-bookshop-botanical-tee",
      "botanical-conservatory-study-tee",
      "quiet-readers-club-woodblock-tee",
    ],
    createdAt: "2026-11-14",
    featuredRank: 8,
  },
  {
    id: "prod-espresso-epilogue",
    slug: "espresso-epilogue-cafe-tee",
    title: "Espresso & Epilogue Cafe Tee",
    priceCents: 3000,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "coffee-shirts", "food-drink"],
    subThemeSlug: "coffee-reading",
    designFormat: "graphic_and_text",
    artStyle: "retro-70s-90s",
    moods: ["cozy-wholesome", "dry-humor"],
    blankFit: "boxy-heavyweight",
    colors: ["warm-cream"],
    defaultColor: "warm-cream",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/collection-bookish-oatmeal.webp",
    primaryImageAlt: "Model wearing Espresso and Epilogue Cafe Tee in Warm Cream",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of water-based ink texture",
    gallery: makeEditorialGallery(
      "/images/demo/collection-bookish-oatmeal.webp",
      "Model wearing Espresso and Epilogue Cafe Tee in Warm Cream",
      'Model is 5\'8" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Boxy Fit)',
    rating: 4.8,
    reviewCount: 12,
    fitConsensus: "True to Size",
    designConceptHeading: "Morning Roast & Last Chapters",
    designConceptBody:
      "Retro 1970s neighborhood espresso bar typography paired with a steaming ceramic demitasse and dog-eared paperback.",
    whoItsForHeading: "For Cafe Table Readers",
    whoItsForBody:
      "Heavyweight garment-dyed cream blank built for cool morning walks to the roastery.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "rainy-day-indie-bookshop-tee",
      "sunday-pour-over-paperback-tee",
      "flora-folio-herbarium-tee",
      "pressed-ferns-first-editions-tee",
    ],
    createdAt: "2026-11-12",
    featuredRank: 9,
  },
  {
    id: "prod-grimoire-guild",
    slug: "grimoire-guild-ex-libris-tee",
    title: "Grimoire Guild Ex Libris Tee",
    priceCents: 3400,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "folklore-art"],
    subThemeSlug: "fantasy-dark-academia",
    designFormat: "graphic_and_text",
    artStyle: "woodblock-engraving",
    moods: ["dark-folklore"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-black"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-midnight-apothecary.webp",
    primaryImageAlt: "Model wearing Grimoire Guild Ex Libris Tee in Washed Black",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of archival ink detail",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-midnight-apothecary.webp",
      "Model wearing Grimoire Guild Ex Libris Tee in Washed Black",
      'Model is 5\'9" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'9" wearing size L (Boxy Fit)',
    rating: 4.9,
    reviewCount: 17,
    fitConsensus: "True to Size",
    designConceptHeading: "Archival Bookplate Engraving",
    designConceptBody:
      "Modeled after 19th-century Ex Libris bookplates with ornate serif banners and hand-cut gothic filigree.",
    whoItsForHeading: "For High-Fantasy Collectors",
    whoItsForBody:
      "Substantial 240 GSM washed-black blank with soft archival cream print.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "midnight-apothecary-library-tee",
      "annotated-margins-manuscript-tee",
      "point-pleasant-mothman-field-guide-tee",
      "quiet-readers-club-woodblock-tee",
    ],
    createdAt: "2026-11-10",
    featuredRank: 10,
  },
  {
    id: "prod-sunday-pour-over",
    slug: "sunday-pour-over-paperback-tee",
    title: "Sunday Pour-Over & Paperback Tee",
    priceCents: 2900,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "coffee-shirts", "food-drink"],
    subThemeSlug: "coffee-reading",
    designFormat: "graphic_and_text",
    artStyle: "botanical-field-guide",
    moods: ["cozy-wholesome"],
    blankFit: "relaxed-unisex",
    colors: ["washed-black"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-rainy-bookshop.webp",
    primaryImageAlt:
      "Model wearing Sunday Pour-Over and Paperback Tee in Washed Black",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of water-based screen print ink",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-rainy-bookshop.webp",
      "Model wearing Sunday Pour-Over and Paperback Tee in Washed Black",
      'Model is 5\'8" wearing size M (Relaxed Unisex)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Relaxed Unisex)',
    rating: 4.8,
    reviewCount: 9,
    fitConsensus: "True to Size",
    designConceptHeading: "Slow Brew Ritual Plate",
    designConceptBody:
      "Botanical coffee cherry branch paired with a gooseneck kettle diagram and understated editorial captions.",
    whoItsForHeading: "For Slow Sunday Mornings",
    whoItsForBody:
      "Relaxed Unisex 240 GSM combed cotton cut for an easy everyday silhouette.",
    specs: DEFAULT_SPECS_RELAXED,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "rainy-day-indie-bookshop-tee",
      "espresso-epilogue-cafe-tee",
      "pressed-ferns-first-editions-tee",
      "botanical-conservatory-study-tee",
    ],
    createdAt: "2026-11-08",
    featuredRank: 11,
  },
  {
    id: "prod-between-chapters",
    slug: "currently-between-chapters-tee",
    title: "Currently Between Chapters Tee",
    priceCents: 2800,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "identity"],
    subThemeSlug: "fantasy-dark-academia",
    designFormat: "text_only",
    artStyle: "retro-70s-90s",
    moods: ["dry-humor"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-black"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-annotated-margins.webp",
    primaryImageAlt:
      "Model wearing Currently Between Chapters typographic tee in Washed Black",
    hoverImage: "/images/demo/mothman-pdp-collar-detail.webp",
    hoverImageAlt: "Flat-lay collar detail of 240 GSM combed cotton blank",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-annotated-margins.webp",
      "Model wearing Currently Between Chapters typographic tee in Washed Black",
      'Model is 5\'9" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'9" wearing size L (Boxy Fit)',
    rating: 4.8,
    reviewCount: 13,
    fitConsensus: "True to Size",
    designConceptHeading: "Letterpress Type Specimen",
    designConceptBody:
      "Clean editorial serif typography set like a vintage publisher colophon—minimal, dry-humored, and zero loud clip art.",
    whoItsForHeading: "For Minimalist Readers",
    whoItsForBody:
      "Cut in our heavyweight Boxy Fit with a structured ribbed neckband.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "marginalia-footnotes-press-tee",
      "one-more-chapter-espresso-tee",
      "annotated-margins-manuscript-tee",
      "midnight-apothecary-library-tee",
    ],
    createdAt: "2026-11-06",
    featuredRank: 12,
  },
  {
    id: "prod-marginalia-press",
    slug: "marginalia-footnotes-press-tee",
    title: "Marginalia & Footnotes Press Tee",
    priceCents: 2800,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "hobbies", "identity"],
    subThemeSlug: "fantasy-dark-academia",
    designFormat: "text_only",
    artStyle: "woodblock-engraving",
    moods: ["dry-humor", "dark-folklore"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-black"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-quiet-readers.webp",
    primaryImageAlt:
      "Model wearing Marginalia and Footnotes Press Tee in Washed Black",
    hoverImage: "/images/demo/mothman-pdp-collar-detail.webp",
    hoverImageAlt: "Flat-lay collar detail",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-quiet-readers.webp",
      "Model wearing Marginalia and Footnotes Press Tee in Washed Black",
      'Model is 5\'8" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Boxy Fit)',
    rating: 4.9,
    reviewCount: 8,
    fitConsensus: "True to Size",
    designConceptHeading: "Archival Colophon Typography",
    designConceptBody:
      "Typeset in classic book-press proportions with tiny dagger and pilcrow editorial marks.",
    whoItsForHeading: "For Editors, Writers & Footnote Enthusiasts",
    whoItsForBody:
      "Garment-dyed 240 GSM combed cotton with breathable water-based ink.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "currently-between-chapters-tee",
      "annotated-margins-manuscript-tee",
      "quiet-readers-club-woodblock-tee",
      "midnight-apothecary-library-tee",
    ],
    createdAt: "2026-11-05",
    featuredRank: 13,
  },
  {
    id: "prod-one-more-chapter",
    slug: "one-more-chapter-espresso-tee",
    title: "One More Chapter Espresso Tee",
    priceCents: 2800,
    primaryCollectionSlug: "bookish-shirts",
    collectionSlugs: ["bookish-shirts", "coffee-shirts", "food-drink"],
    subThemeSlug: "coffee-reading",
    designFormat: "text_only",
    artStyle: "botanical-field-guide",
    moods: ["dry-humor", "cozy-wholesome"],
    blankFit: "relaxed-unisex",
    colors: ["washed-black"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-botanical-conservatory.webp",
    primaryImageAlt: "Model wearing One More Chapter Espresso Tee in Washed Black",
    hoverImage: "/images/demo/mothman-pdp-collar-detail.webp",
    hoverImageAlt: "Collar seam craftsmanship",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-botanical-conservatory.webp",
      "Model wearing One More Chapter Espresso Tee in Washed Black",
      'Model is 5\'7" wearing size M (Relaxed Unisex)'
    ),
    modelNote: 'Model is 5\'7" wearing size M (Relaxed Unisex)',
    rating: 4.8,
    reviewCount: 10,
    fitConsensus: "True to Size",
    designConceptHeading: "Late-Night Cafe Typography",
    designConceptBody:
      "Crisp editorial book-jacket lettering inspired by pocket penguin editions and midnight diner menus.",
    whoItsForHeading: "For Unapologetic Night Readers",
    whoItsForBody:
      "Pre-shrunk Relaxed Unisex 240 GSM cotton built for all-day comfort.",
    specs: DEFAULT_SPECS_RELAXED,
    reviews: BOOKISH_REVIEWS,
    similarSlugs: [
      "rainy-day-indie-bookshop-tee",
      "espresso-epilogue-cafe-tee",
      "currently-between-chapters-tee",
      "sunday-pour-over-paperback-tee",
    ],
    createdAt: "2026-11-04",
    featuredRank: 14,
  },

  // =========================================================================
  // MOTHMAN & CRYPTIDS / OUTDOORS / WESTERN (SIMILAR + FLAGSHIP DEPTH >= 6)
  // =========================================================================
  {
    id: "prod-bigfoot-field",
    slug: "pacific-northwest-bigfoot-field-tee",
    title: "Pacific Northwest Bigfoot Field Tee",
    priceCents: 3200,
    primaryCollectionSlug: "mothman-shirts",
    collectionSlugs: ["mothman-shirts", "folklore-art", "outdoors", "animals"],
    designFormat: "graphic_and_text",
    artStyle: "woodblock-engraving",
    moods: ["dark-folklore", "cozy-wholesome"],
    blankFit: "boxy-heavyweight",
    colors: ["forest-green", "washed-charcoal", "warm-cream"],
    defaultColor: "forest-green",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/similar-bigfoot-field.webp",
    primaryImageAlt:
      "Model wearing Pacific Northwest Bigfoot Field Tee in Forest Green",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Water-based ink close-up texture",
    gallery: makeEditorialGallery(
      "/images/demo/similar-bigfoot-field.webp",
      "Model wearing Pacific Northwest Bigfoot Field Tee in Forest Green",
      'Model is 5\'9" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'9" wearing size L (Boxy Fit)',
    rating: 4.9,
    reviewCount: 21,
    fitConsensus: "True to Size",
    designConceptHeading: "Cascade Range Specimen Study",
    designConceptBody:
      "Hand-drawn Douglas fir canopy framing a classic Pacific Northwest field-survey emblem in cream water-based ink.",
    whoItsForHeading: "For Rainy Trail Walkers & Lore Buffs",
    whoItsForBody:
      "Garment-dyed 240 GSM forest green blank that pairs naturally with trail boots and flannel.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "point-pleasant-mothman-field-guide-tee",
      "yosemite-pine-linocut-tee",
      "appalachian-trail-moth-tee",
      "desert-jackalope-engraving-tee",
    ],
    createdAt: "2026-11-27",
    featuredRank: 2,
  },
  {
    id: "prod-yosemite-pine",
    slug: "yosemite-pine-linocut-tee",
    title: "Yosemite Pine Linocut Tee",
    priceCents: 2900,
    primaryCollectionSlug: "outdoors",
    collectionSlugs: ["outdoors", "mothman-shirts", "western-graphic-tees"],
    designFormat: "graphic_only",
    artStyle: "botanical-field-guide",
    moods: ["cozy-wholesome"],
    blankFit: "relaxed-unisex",
    colors: ["warm-cream", "forest-green", "washed-black"],
    defaultColor: "warm-cream",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/similar-yosemite-pine.webp",
    primaryImageAlt: "Model wearing Yosemite Pine Linocut Tee in Warm Cream",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Matte water-based ink close-up",
    gallery: makeEditorialGallery(
      "/images/demo/similar-yosemite-pine.webp",
      "Model wearing Yosemite Pine Linocut Tee in Warm Cream",
      'Model is 5\'8" wearing size M (Relaxed Unisex)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Relaxed Unisex)',
    rating: 4.9,
    reviewCount: 16,
    fitConsensus: "True to Size",
    designConceptHeading: "Sierra Nevada Conifer Plate",
    designConceptBody:
      "Carved Ponderosa pine silhouettes and granite cliffs inspired by 1930s National Park trail guidebooks.",
    whoItsForHeading: "For Backcountry Campers & Park Visitors",
    whoItsForBody:
      "Soft pre-shrunk 240 GSM Warm Cream combed cotton printed in deep pine ink.",
    specs: DEFAULT_SPECS_RELAXED,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "point-pleasant-mothman-field-guide-tee",
      "pacific-northwest-bigfoot-field-tee",
      "appalachian-trail-moth-tee",
      "desert-jackalope-engraving-tee",
    ],
    createdAt: "2026-11-26",
    featuredRank: 3,
  },
  {
    id: "prod-appalachian-moth",
    slug: "appalachian-trail-moth-tee",
    title: "Appalachian Trail Moth Tee",
    priceCents: 3200,
    primaryCollectionSlug: "mothman-shirts",
    collectionSlugs: [
      "mothman-shirts",
      "folklore-art",
      "animals",
      "outdoors",
      "birding-shirts",
    ],
    designFormat: "graphic_and_text",
    artStyle: "botanical-field-guide",
    moods: ["dark-folklore", "cozy-wholesome"],
    blankFit: "boxy-heavyweight",
    colors: ["navy", "washed-charcoal", "forest-green"],
    defaultColor: "navy",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/similar-appalachian-moth.webp",
    primaryImageAlt: "Model wearing Appalachian Trail Moth Tee in Navy",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of water-based ink detail",
    gallery: makeEditorialGallery(
      "/images/demo/similar-appalachian-moth.webp",
      "Model wearing Appalachian Trail Moth Tee in Navy",
      'Model is 5\'7" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'7" wearing size M (Boxy Fit)',
    rating: 4.9,
    reviewCount: 19,
    fitConsensus: "True to Size",
    designConceptHeading: "Blue Ridge Luna Moth Study",
    designConceptBody:
      "Entomology-grade illustration of the Appalachian Luna Moth flanked by woodland fern fronds and trail elevation notes.",
    whoItsForHeading: "For Naturalists & Appalachian Hikers",
    whoItsForBody:
      "Garment-dyed navy 240 GSM Boxy Heavyweight tee with breathable matte cream ink.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "point-pleasant-mothman-field-guide-tee",
      "pacific-northwest-bigfoot-field-tee",
      "yosemite-pine-linocut-tee",
      "desert-jackalope-engraving-tee",
    ],
    createdAt: "2026-11-23",
    featuredRank: 4,
  },
  {
    id: "prod-desert-jackalope",
    slug: "desert-jackalope-engraving-tee",
    title: "Desert Jackalope Engraving Tee",
    priceCents: 3200,
    primaryCollectionSlug: "western-graphic-tees",
    collectionSlugs: [
      "western-graphic-tees",
      "americana",
      "mothman-shirts",
      "folklore-art",
      "animals",
    ],
    designFormat: "graphic_and_text",
    artStyle: "woodblock-engraving",
    moods: ["dark-folklore", "dry-humor"],
    blankFit: "boxy-heavyweight",
    colors: ["rust", "warm-cream", "washed-black"],
    defaultColor: "rust",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/similar-desert-jackalope.webp",
    primaryImageAlt: "Model wearing Desert Jackalope Engraving Tee in Rust",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of screen print ink texture",
    gallery: makeEditorialGallery(
      "/images/demo/similar-desert-jackalope.webp",
      "Model wearing Desert Jackalope Engraving Tee in Rust",
      'Model is 5\'8" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Boxy Fit)',
    rating: 4.9,
    reviewCount: 14,
    fitConsensus: "True to Size",
    designConceptHeading: "High-Desert Mythical Plate",
    designConceptBody:
      "Vintage Western broadside engraving of the elusive desert jackalope surrounded by prickly pear and mesa silhouettes.",
    whoItsForHeading: "For Southwest Road-Trippers & Folklore Fans",
    whoItsForBody:
      "Sun-washed terracotta rust 240 GSM combed cotton with soft cream ink.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "desert-rodeo-heritage-tee",
      "point-pleasant-mothman-field-guide-tee",
      "yosemite-pine-linocut-tee",
      "pacific-northwest-bigfoot-field-tee",
    ],
    createdAt: "2026-11-21",
    featuredRank: 5,
  },
  {
    id: "prod-desert-rodeo",
    slug: "desert-rodeo-heritage-tee",
    title: "Desert Rodeo Heritage Broadside Tee",
    priceCents: 3400,
    primaryCollectionSlug: "western-graphic-tees",
    collectionSlugs: ["western-graphic-tees", "americana", "outdoors"],
    designFormat: "graphic_and_text",
    artStyle: "retro-70s-90s",
    moods: ["cozy-wholesome", "dry-humor"],
    blankFit: "boxy-heavyweight",
    colors: ["rust", "warm-cream", "washed-black"],
    defaultColor: "rust",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/collection-western-rodeo.webp",
    primaryImageAlt:
      "Model wearing a terracotta desert Americana vintage rodeo graphic tee in golden-hour light",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of water-based ink on 240 GSM jersey",
    gallery: makeEditorialGallery(
      "/images/demo/collection-western-rodeo.webp",
      "Model wearing a terracotta desert Americana vintage rodeo graphic tee in golden-hour light",
      'Model is 5\'8" wearing size M (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Boxy Fit)',
    rating: 4.9,
    reviewCount: 27,
    fitConsensus: "True to Size",
    designConceptHeading: "1974 Canyon Rodeo Poster",
    designConceptBody:
      "Hand-lettered desert Americana poster artwork inspired by mid-century Southwest county fair broadsides.",
    whoItsForHeading: "For Vintage Americana & Desert Collectors",
    whoItsForBody:
      "Garment-dyed terracotta 240 GSM cotton with a sun-softened matte finish.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "desert-jackalope-engraving-tee",
      "yosemite-pine-linocut-tee",
      "saguaro-canyon-dispatch-tee",
      "mesa-saddle-club-tee",
    ],
    createdAt: "2026-11-26",
    featuredRank: 1,
  },
  {
    id: "prod-appalachian-moth-fern",
    slug: "appalachian-moth-fern-edition-tee",
    title: "Appalachian Moth & Fern Archival Tee",
    priceCents: 3200,
    primaryCollectionSlug: "mothman-shirts",
    collectionSlugs: [
      "mothman-shirts",
      "folklore-art",
      "outdoors",
      "animals",
      "birding-shirts",
    ],
    designFormat: "graphic_and_text",
    artStyle: "woodblock-engraving",
    moods: ["dark-folklore"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-charcoal", "forest-green", "navy"],
    defaultColor: "washed-charcoal",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/collection-mothman-slate.webp",
    primaryImageAlt:
      "Model wearing a slate-charcoal field-guide engraving Mothman graphic tee in misty pine forest",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of archival ink detail",
    gallery: makeMothmanLoopGallery(
      "/images/demo/collection-mothman-slate.webp",
      "Model wearing a slate-charcoal field-guide engraving Mothman graphic tee in misty pine forest",
      'Model is 5\'9" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'9" wearing size L (Boxy Fit)',
    rating: 4.9,
    reviewCount: 15,
    fitConsensus: "True to Size",
    designConceptHeading: "Misty Hollow Herbarium",
    designConceptBody:
      "Woodblock nocturnal moth illustration set over mountain ferns and weathered field-station typography.",
    whoItsForHeading: "For Folklore Collectors & Forest Walkers",
    whoItsForBody:
      "Substantial 240 GSM slate-charcoal jersey built for year-round layering.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: MOTHMAN_REVIEWS,
    similarSlugs: [
      "point-pleasant-mothman-field-guide-tee",
      "appalachian-trail-moth-tee",
      "pacific-northwest-bigfoot-field-tee",
      "yosemite-pine-linocut-tee",
    ],
    createdAt: "2026-11-19",
    featuredRank: 6,
  },
  {
    id: "prod-saguaro-dispatch",
    slug: "saguaro-canyon-dispatch-tee",
    title: "Saguaro Canyon Dispatch Tee",
    priceCents: 3100,
    primaryCollectionSlug: "western-graphic-tees",
    collectionSlugs: ["western-graphic-tees", "americana", "outdoors"],
    designFormat: "graphic_only",
    artStyle: "botanical-field-guide",
    moods: ["cozy-wholesome"],
    blankFit: "relaxed-unisex",
    colors: ["warm-cream", "rust", "forest-green"],
    defaultColor: "warm-cream",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/similar-desert-jackalope.webp",
    primaryImageAlt: "Model wearing Saguaro Canyon Dispatch Tee",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Close-up of ink texture",
    gallery: makeEditorialGallery(
      "/images/demo/similar-desert-jackalope.webp",
      "Model wearing Saguaro Canyon Dispatch Tee",
      'Model is 5\'8" wearing size M (Relaxed Unisex)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Relaxed Unisex)',
    rating: 4.8,
    reviewCount: 11,
    fitConsensus: "True to Size",
    designConceptHeading: "Sonoran Flora Field Plate",
    designConceptBody:
      "Architectural saguaro and desert ironwood engraving inspired by botanical desert surveys.",
    whoItsForHeading: "For Desert Hikers & Southwest Travelers",
    whoItsForBody:
      "Breathable 240 GSM combed cotton with soft water-based desert inks.",
    specs: DEFAULT_SPECS_RELAXED,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "desert-rodeo-heritage-tee",
      "desert-jackalope-engraving-tee",
      "yosemite-pine-linocut-tee",
      "mesa-saddle-club-tee",
    ],
    createdAt: "2026-11-17",
    featuredRank: 7,
  },
  {
    id: "prod-mesa-saddle-club",
    slug: "mesa-saddle-club-tee",
    title: "Mesa Saddle & Press Club Tee",
    priceCents: 3200,
    primaryCollectionSlug: "western-graphic-tees",
    collectionSlugs: ["western-graphic-tees", "americana", "identity"],
    designFormat: "graphic_and_text",
    artStyle: "retro-70s-90s",
    moods: ["dry-humor", "cozy-wholesome"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-black", "rust", "warm-cream"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/collection-western-rodeo.webp",
    primaryImageAlt: "Model wearing Mesa Saddle and Press Club Tee",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Water-based ink texture close-up",
    gallery: makeEditorialGallery(
      "/images/demo/collection-western-rodeo.webp",
      "Model wearing Mesa Saddle and Press Club Tee",
      'Model is 5\'9" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'9" wearing size L (Boxy Fit)',
    rating: 4.9,
    reviewCount: 9,
    fitConsensus: "True to Size",
    designConceptHeading: "Vintage Trailhead Crest",
    designConceptBody:
      "Classic Western letterpress badge with canyon sun rays and arched wood-type lettering.",
    whoItsForHeading: "For Heritage Americana Enthusiasts",
    whoItsForBody:
      "Heavyweight Boxy Fit 240 GSM combed jersey with zero plastic sheen.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "desert-rodeo-heritage-tee",
      "desert-jackalope-engraving-tee",
      "saguaro-canyon-dispatch-tee",
      "yosemite-pine-linocut-tee",
    ],
    createdAt: "2026-11-13",
    featuredRank: 8,
  },
  {
    id: "prod-red-rock-outpost",
    slug: "red-rock-outpost-typography-tee",
    title: "Red Rock Outpost Press Tee",
    priceCents: 2900,
    primaryCollectionSlug: "western-graphic-tees",
    collectionSlugs: ["western-graphic-tees", "americana", "outdoors"],
    designFormat: "text_only",
    artStyle: "retro-70s-90s",
    moods: ["dry-humor"],
    blankFit: "relaxed-unisex",
    colors: ["rust", "warm-cream"],
    defaultColor: "rust",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/bookish-botanical-conservatory.webp",
    primaryImageAlt: "Model wearing Red Rock Outpost Press Tee in Rust",
    hoverImage: "/images/demo/mothman-pdp-collar-detail.webp",
    hoverImageAlt: "Garment collar construction close-up",
    gallery: makeEditorialGallery(
      "/images/demo/bookish-botanical-conservatory.webp",
      "Model wearing Red Rock Outpost Press Tee in Rust",
      'Model is 5\'8" wearing size M (Relaxed Unisex)'
    ),
    modelNote: 'Model is 5\'8" wearing size M (Relaxed Unisex)',
    rating: 4.8,
    reviewCount: 7,
    fitConsensus: "True to Size",
    designConceptHeading: "Highway Outpost Lettering",
    designConceptBody:
      "Minimalist desert motel and national-monument signage lettering printed in warm parchment ink.",
    whoItsForHeading: "For Minimalist Road-Trippers",
    whoItsForBody:
      "Garment-dyed rust cotton that softens gracefully over years of wear.",
    specs: DEFAULT_SPECS_RELAXED,
    reviews: WESTERN_OUTDOORS_REVIEWS,
    similarSlugs: [
      "desert-rodeo-heritage-tee",
      "saguaro-canyon-dispatch-tee",
      "mesa-saddle-club-tee",
      "desert-jackalope-engraving-tee",
    ],
    createdAt: "2026-11-11",
    featuredRank: 9,
  },
  {
    id: "prod-silver-bridge-dispatch",
    slug: "silver-bridge-night-watch-tee",
    title: "Silver Bridge Night Watch Tee",
    priceCents: 3400,
    primaryCollectionSlug: "mothman-shirts",
    collectionSlugs: ["mothman-shirts", "folklore-art", "western-graphic-tees"],
    designFormat: "graphic_only",
    artStyle: "woodblock-engraving",
    moods: ["dark-folklore"],
    blankFit: "boxy-heavyweight",
    colors: ["washed-black", "washed-charcoal", "navy"],
    defaultColor: "washed-black",
    sizes: ALL_SIZES,
    primaryImage: "/images/demo/mothman-pdp-model.webp",
    primaryImageAlt: "Model wearing Silver Bridge Night Watch Tee in Washed Black",
    hoverImage: "/images/demo/macro-water-based-ink.webp",
    hoverImageAlt: "Macro water-based ink detail",
    gallery: makeMothmanLoopGallery(
      "/images/demo/mothman-pdp-model.webp",
      "Model wearing Silver Bridge Night Watch Tee in Washed Black",
      'Model is 5\'10" wearing size L (Boxy Fit)'
    ),
    modelNote: 'Model is 5\'10" wearing size L (Boxy Fit)',
    rating: 5.0,
    reviewCount: 12,
    fitConsensus: "True to Size",
    designConceptHeading: "1966 Twilight Silhouette",
    designConceptBody:
      "Wordless linocut study of an Appalachian suspension bridge beneath a winged shadow—subtle enough for everyday wear.",
    whoItsForHeading: "For Subtle Cryptid Enthusiasts",
    whoItsForBody:
      "Heavyweight 240 GSM combed cotton with zero plastisol stiffness.",
    specs: DEFAULT_SPECS_BOXY,
    reviews: MOTHMAN_REVIEWS,
    similarSlugs: [
      "point-pleasant-mothman-field-guide-tee",
      "appalachian-moth-fern-edition-tee",
      "pacific-northwest-bigfoot-field-tee",
      "appalachian-trail-moth-tee",
    ],
    createdAt: "2026-11-09",
    featuredRank: 7,
  },
];

// =========================================================================
// SERVER QUERY HELPERS (DESIGNED FOR 1:1 DRIZZLE / POSTGRESQL REPLACEMENT)
// =========================================================================

export function getParentHubs(): CollectionRecord[] {
  return COLLECTIONS.filter((c) => c.parentId === null && c.status === "live");
}

export function getFlagshipCollections(): CollectionRecord[] {
  return COLLECTIONS.filter((c) => c.featuredOnHome && c.status === "live");
}

export function getCollectionBySlug(slug: string): CollectionRecord | undefined {
  return COLLECTIONS.find((c) => c.slug === slug && c.status === "live");
}

export function getParentCollection(
  collection: CollectionRecord
): CollectionRecord | undefined {
  if (!collection.parentId) return undefined;
  return COLLECTIONS.find((c) => c.id === collection.parentId);
}

export function getChildCollections(parentId: string): CollectionRecord[] {
  return COLLECTIONS.filter((c) => c.parentId === parentId && c.status === "live");
}

export function getProductsByCollectionSlug(slug: string): ProductRecord[] {
  const direct = PRODUCTS.filter((p) => p.collectionSlugs.includes(slug));
  if (direct.length > 0) {
    return [...direct].sort((a, b) => a.featuredRank - b.featuredRank);
  }
  const hub = getCollectionBySlug(slug);
  if (hub && hub.parentId === null) {
    const childSlugs = getChildCollections(hub.id).map((c) => c.slug);
    const viaChildren = PRODUCTS.filter((p) =>
      p.collectionSlugs.some((cs) => cs === slug || childSlugs.includes(cs))
    );
    return [...viaChildren].sort((a, b) => a.featuredRank - b.featuredRank);
  }
  return [];
}

export function getProductBySlug(slug: string): ProductRecord | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getSimilarProducts(product: ProductRecord): ProductRecord[] {
  const mapped = product.similarSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((p): p is ProductRecord => Boolean(p));
  if (mapped.length >= 4) return mapped.slice(0, 4);
  const fallback = PRODUCTS.filter(
    (p) => p.slug !== product.slug && !mapped.some((m) => m.slug === p.slug)
  );
  return [...mapped, ...fallback].slice(0, 4);
}

export function searchCatalog(query: string): SearchResponse {
  const q = query.trim().toLowerCase();
  const matchedCollections = !q
    ? getFlagshipCollections()
    : COLLECTIONS.filter(
        (c) =>
          c.status === "live" &&
          (c.name.toLowerCase().includes(q) ||
            c.tagline.toLowerCase().includes(q) ||
            c.slug.toLowerCase().includes(q))
      ).slice(0, 4);

  const matchedProducts = !q
    ? PRODUCTS.slice(0, 4)
    : PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.primaryCollectionSlug.toLowerCase().includes(q) ||
          p.designConceptHeading.toLowerCase().includes(q) ||
          p.artStyle.toLowerCase().includes(q) ||
          p.moods.some((m) => m.toLowerCase().includes(q))
      ).slice(0, 6);

  return {
    collections: matchedCollections.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      tagline: c.tagline,
      heroImage: c.heroImage,
      heroAlt: c.heroAlt,
    })),
    products: matchedProducts.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      priceCents: p.priceCents,
      primaryImage: p.primaryImage,
      primaryImageAlt: p.primaryImageAlt,
    })),
  };
}
