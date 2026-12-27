import { NextResponse, type NextRequest } from "next/server";
import { neon } from "@neondatabase/serverless";

const CACHE_TTL_MS = 60_000;

const FILTER_QUERY_KEYS = [
  "category",
  "color",
  "format",
  "style",
  "mood",
  "fit",
  "theme",
  "subtheme",
] as const;

interface SlugCache {
  expiresAt: number;
  liveCategories: Set<string>;
  liveCollections: Set<string>;
  activeProducts: Set<string>;
}

let slugCache: SlugCache | null = null;
let inflightRefresh: Promise<SlugCache | null> | null = null;

function safeDecodeSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

function hasActiveFilterParams(request: NextRequest): boolean {
  for (const key of FILTER_QUERY_KEYS) {
    const val = request.nextUrl.searchParams.get(key);
    if (val && val.trim().length > 0) {
      return true;
    }
  }
  return false;
}

function nextWithRobotsHeader(request: NextRequest): NextResponse {
  const response = NextResponse.next();
  if (hasActiveFilterParams(request)) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }
  return response;
}

async function getValidSlugs(): Promise<SlugCache | null> {
  const now = Date.now();
  if (slugCache && slugCache.expiresAt > now) {
    return slugCache;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return slugCache;
  }

  if (!inflightRefresh) {
    inflightRefresh = (async (): Promise<SlugCache | null> => {
      try {
        const sql = neon(databaseUrl);
        const [collectionRows, productRows] = await Promise.all([
          sql`
            WITH direct_links AS (
              SELECT pc.collection_id, pc.product_id
              FROM product_collections pc
              INNER JOIN products p ON p.id = pc.product_id
              WHERE p.status = 'active'
            ),
            effective_links AS (
              SELECT collection_id, product_id FROM direct_links
              UNION
              SELECT c.parent_id AS collection_id, dl.product_id
              FROM direct_links dl
              INNER JOIN collections c ON c.id = dl.collection_id
              WHERE c.parent_id IS NOT NULL
            )
            SELECT c.slug, c.parent_id
            FROM collections c
            INNER JOIN effective_links el ON el.collection_id = c.id
            WHERE c.status = 'live'
            GROUP BY c.id, c.slug, c.parent_id
            HAVING COUNT(DISTINCT el.product_id) >= 6
          `,
          sql`
            SELECT slug
            FROM products
            WHERE status = 'active'
          `,
        ]);

        const liveCategories = new Set<string>();
        const liveCollections = new Set<string>();
        for (const row of collectionRows) {
          const slug = String(row.slug);
          if (row.parent_id === null || row.parent_id === undefined) {
            liveCategories.add(slug);
          } else {
            liveCollections.add(slug);
          }
        }

        const nextCache: SlugCache = {
          expiresAt: Date.now() + CACHE_TTL_MS,
          liveCategories,
          liveCollections,
          activeProducts: new Set(productRows.map((r) => String(r.slug))),
        };
        slugCache = nextCache;
        return nextCache;
      } catch (err) {
        console.error("[proxy] Failed to refresh valid slugs from Neon:", err);
        return slugCache;
      }
    })().finally(() => {
      inflightRefresh = null;
    });
  }

  return inflightRefresh;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/shop") {
    return nextWithRobotsHeader(request);
  }

  const categoryMatch = pathname.match(/^\/categories\/([^/]+)$/);
  const collectionMatch = pathname.match(/^\/collections\/([^/]+)$/);
  const productMatch = pathname.match(/^\/products\/([^/]+)$/);

  if (!categoryMatch && !collectionMatch && !productMatch) {
    return NextResponse.next();
  }

  const slugs = await getValidSlugs();
  if (!slugs) {
    return categoryMatch || collectionMatch
      ? nextWithRobotsHeader(request)
      : NextResponse.next();
  }

  if (categoryMatch) {
    const slug = safeDecodeSegment(categoryMatch[1]);
    if (!slug || !slugs.liveCategories.has(slug)) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), {
        status: 404,
      });
    }
    return nextWithRobotsHeader(request);
  }

  if (collectionMatch) {
    const slug = safeDecodeSegment(collectionMatch[1]);
    if (!slug || !slugs.liveCollections.has(slug)) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), {
        status: 404,
      });
    }
    return nextWithRobotsHeader(request);
  }

  if (productMatch) {
    const slug = safeDecodeSegment(productMatch[1]);
    if (!slug || !slugs.activeProducts.has(slug)) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), {
        status: 404,
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/shop",
    "/categories/:slug",
    "/collections/:slug",
    "/products/:slug",
  ],
};
