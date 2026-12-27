import { NextResponse } from "next/server";
import { getGmcFeedItems } from "@/lib/catalog";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toAbsoluteUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export async function GET() {
  const variants = await getGmcFeedItems();

  const itemsXml = variants
    .map((item) => {
      const variantTitle = `${item.gmcTitle || item.title} — ${item.shirtColorName}, Size ${item.size}`;
      const productUrl = `${SITE_URL}/products/${item.slug}`;
      const imageUrl = toAbsoluteUrl(item.primaryImage);
      const price = `${(item.priceCents / 100).toFixed(2)} USD`;
      const videoTag = item.videoLoopUrl
        ? `\n      <g:video_link>${escapeXml(toAbsoluteUrl(item.videoLoopUrl))}</g:video_link>`
        : "";

      return `    <item>
      <g:id>${escapeXml(item.sku)}</g:id>
      <g:item_group_id>${escapeXml(item.productId)}</g:item_group_id>
      <g:title>${escapeXml(variantTitle)}</g:title>
      <g:description>${escapeXml(item.description)}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      <g:availability>in_stock</g:availability>
      <g:price>${escapeXml(price)}</g:price>
      <g:brand>Field &amp; Press Studio</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:color>${escapeXml(item.shirtColorName)}</g:color>
      <g:size>${escapeXml(item.size)}</g:size>
      <g:gender>unisex</g:gender>
      <g:age_group>adult</g:age_group>
      <g:google_product_category>Apparel &amp; Accessories &gt; Clothing &gt; Shirts &amp; Tops</g:google_product_category>${videoTag}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Field &amp; Press Studio — Product Feed</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>Original curated graphic tees printed to order in the US with water-based DTG inks on 6.1 oz (207 GSM) garment-dyed ring-spun US cotton (Comfort Colors 1717).</description>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
