import type { MetadataRoute } from "next";
import {
  getAllActiveProducts,
  getLiveCollectionsWithCounts,
} from "@/lib/catalog";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [liveCollections, activeProducts] = await Promise.all([
    getLiveCollectionsWithCounts(),
    getAllActiveProducts(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/collections`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const collectionEntries: MetadataRoute.Sitemap = liveCollections.map(
    (col) => ({
      url: `${SITE_URL}/collections/${col.slug}`,
      changeFrequency: "weekly",
      priority: col.parentId === null ? 0.85 : 0.8,
    })
  );

  const productEntries: MetadataRoute.Sitemap = activeProducts.map(
    (product) => ({
      url: `${SITE_URL}/products/${product.slug}`,
      lastModified: product.createdAt,
      changeFrequency: "weekly",
      priority: 0.75,
    })
  );

  return [...staticEntries, ...collectionEntries, ...productEntries];
}
