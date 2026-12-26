import { NextResponse, type NextRequest } from "next/server";
import { neon } from "@neondatabase/serverless";

const CACHE_TTL_MS = 60_000;

interface SlugCache {
  expiresAt: number;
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
            SELECT c.slug
            FROM collections c
            INNER JOIN effective_links el ON el.collection_id = c.id
            WHERE c.status = 'live'
            GROUP BY c.id, c.slug
            HAVING COUNT(DISTINCT el.product_id) >= 6
          `,
          sql`
            SELECT slug
            FROM products
            WHERE status = 'active'
          `,
        ]);

        const nextCache: SlugCache = {
          expiresAt: Date.now() + CACHE_TTL_MS,
          liveCollections: new Set(
            collectionRows.map((r) => String(r.slug))
          ),
          activeProducts: new Set(productRows.map((r) => String(r.slug))),
        };
        slugCache = nextCache;
        return nextCache;
      } catch (err) {
        console.error("[proxy] Failed to refresh valid slugs from Neon:", err);
        // Fail gracefully: serve stale cache if available, otherwise let the route render normally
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

  const collectionMatch = pathname.match(/^\/collections\/([^/]+)$/);
  const productMatch = pathname.match(/^\/products\/([^/]+)$/);

  if (!collectionMatch && !productMatch) {
    return NextResponse.next();
  }

  const slugs = await getValidSlugs();
  if (!slugs) {
    return NextResponse.next();
  }

  if (collectionMatch) {
    const slug = safeDecodeSegment(collectionMatch[1]);
    if (!slug || !slugs.liveCollections.has(slug)) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), {
        status: 404,
      });
    }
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
  matcher: ["/collections/:slug", "/products/:slug"],
};
