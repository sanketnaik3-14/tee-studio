import { expect, test } from "@playwright/test";

test.describe("SEO, API Contracts, Security Headers & Real 404s", () => {
  test("GET /robots.txt explicitly allows GMC feed and points to sitemap", async ({
    request,
  }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("Allow: /api/feeds/google-shopping.xml");
    expect(body).toContain("Disallow: /api/");
    expect(body).toMatch(/Sitemap:\s+https?:\/\/.+\/sitemap\.xml/i);
  });

  test("GET /sitemap.xml includes live routes and strictly excludes draft collections", async ({
    request,
  }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    const locs = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);

    expect(locs.some((u) => /https?:\/\/[^/]+\/$/.test(u))).toBe(true);
    expect(locs.some((u) => u.endsWith("/collections"))).toBe(true);
    expect(locs.some((u) => u.endsWith("/collections/bookish-shirts"))).toBe(
      true
    );
    expect(
      locs.some((u) =>
        u.endsWith("/products/point-pleasant-mothman-field-guide-tee")
      )
    ).toBe(true);

    for (const staticPath of [
      "/size-guide",
      "/shipping",
      "/returns",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
    ]) {
      expect(locs.some((u) => u.endsWith(staticPath))).toBe(true);
    }

    for (const draftSlug of [
      "mahjong-shirts",
      "birding-shirts",
      "coffee-shirts",
      "sourdough-shirts",
    ]) {
      expect(locs.some((u) => u.includes(`/collections/${draftSlug}`))).toBe(
        false
      );
    }
  });

  test("GET /api/feeds/google-shopping.xml returns valid, escaped RSS 2.0 XML with >= 300 items", async ({
    request,
  }) => {
    const res = await request.get("/api/feeds/google-shopping.xml");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/xml");
    expect(res.headers()["cache-control"]).toContain("s-maxage=3600");

    const xml = await res.text();
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain(
      '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">'
    );
    expect(xml).toContain("</rss>");

    // Ensure no unescaped ampersands break XML well-formedness
    const unescapedAmp = /&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/;
    expect(unescapedAmp.test(xml)).toBe(false);

    const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
    expect(items.length).toBeGreaterThanOrEqual(300);

    // Every <g:link> and <g:image_link> must be absolute and have no accidental double slashes
    const urlMatches = Array.from(
      xml.matchAll(/<g:(?:link|image_link)>(.*?)<\/g:(?:link|image_link)>/g),
      (m) => m[1]
    );
    expect(urlMatches.length).toBe(items.length * 2);
    for (const url of urlMatches) {
      expect(url).toMatch(/^https?:\/\//);
      const afterProtocol = url.replace(/^https?:\/\//, "");
      expect(afterProtocol).not.toContain("//");
    }

    expect(xml).toContain("<g:identifier_exists>no</g:identifier_exists>");
    expect(xml).toMatch(/<g:price>\d+\.\d{2} USD<\/g:price>/);
    expect(xml).toContain("<g:id>FP-MOTHMAN-CHAR-L</g:id>");
  });

  test("GET /api/search handles empty, valid, wildcard, SQL-like, and long queries safely", async ({
    request,
  }) => {
    const emptyRes = await request.get("/api/search?q=");
    expect(emptyRes.status()).toBe(200);
    const emptyData = await emptyRes.json();
    expect(emptyData.collections.length).toBeGreaterThanOrEqual(3);
    expect(emptyData.products.length).toBeGreaterThanOrEqual(4);

    const mothmanRes = await request.get("/api/search?q=mothman");
    expect(mothmanRes.status()).toBe(200);
    const mothmanData = await mothmanRes.json();
    expect(
      mothmanData.collections.some(
        (c: { slug: string }) => c.slug === "mothman-shirts"
      )
    ).toBe(true);
    expect(
      mothmanData.products.some(
        (p: { slug: string }) =>
          p.slug === "point-pleasant-mothman-field-guide-tee"
      )
    ).toBe(true);

    const edgeQueries = ["%_", "' OR 1=1 --", "a".repeat(150), "zzznomatch999"];
    for (const q of edgeQueries) {
      const res = await request.get(`/api/search?q=${encodeURIComponent(q)}`);
      expect(res.status()).toBe(200);
      const data = await res.json();
      expect(data.collections).toEqual([]);
      expect(data.products).toEqual([]);
    }
  });

  test("Security headers and real HTTP 404s via src/proxy.ts", async ({
    request,
  }) => {
    for (const route of ["/", "/collections/bookish-shirts"]) {
      const res = await request.get(route);
      expect(res.status()).toBe(200);
      const headers = res.headers();
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["referrer-policy"]).toBe(
        "strict-origin-when-cross-origin"
      );
      expect(headers["permissions-policy"]).toContain("camera=()");
    }

    // Filtered collection URL must stay HTTP 200
    const filteredRes = await request.get(
      "/collections/bookish-shirts?format=graphic_only&color=forest-green"
    );
    expect(filteredRes.status()).toBe(200);

    // Parent category page renders Level 2 child collections strip
    const hobbiesRes = await request.get("/collections/hobbies");
    expect(hobbiesRes.status()).toBe(200);
    const hobbiesHtml = await hobbiesRes.text();
    expect(hobbiesHtml).toContain("Collections in Hobbies &amp; Craft");
    expect(hobbiesHtml).toContain("Bookish Shirts");

    // All 7 static info & policy pages return HTTP 200
    for (const infoRoute of [
      "/size-guide",
      "/shipping",
      "/returns",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
    ]) {
      const res = await request.get(infoRoute);
      expect(res.status()).toBe(200);
    }

    // Draft collection & missing slugs must return real HTTP 404 with branded UI
    for (const missingRoute of [
      "/collections/mahjong-shirts",
      "/collections/does-not-exist",
      "/products/does-not-exist",
    ]) {
      const res = await request.get(missingRoute);
      expect(res.status()).toBe(404);
      const html = await res.text();
      expect(html).toContain("404 · Edition Not Found");
    }
  });

  test("Canonical URLs, faceted noindex, and valid Product JSON-LD", async ({
    request,
  }) => {
    // Clean collection: canonical without noindex
    const cleanColRes = await request.get("/collections/bookish-shirts");
    expect(cleanColRes.status()).toBe(200);
    const cleanHtml = await cleanColRes.text();
    expect(cleanHtml).toMatch(
      /<link[^>]*rel="canonical"[^>]*href="[^"]*\/collections\/bookish-shirts"/
    );
    expect(cleanHtml).not.toMatch(/<meta[^>]*name="robots"[^>]*noindex/);

    // Filtered collection: noindex + clean canonical
    const filteredColRes = await request.get(
      "/collections/bookish-shirts?format=graphic_only&color=forest-green"
    );
    expect(filteredColRes.status()).toBe(200);
    const filteredHtml = await filteredColRes.text();
    expect(filteredHtml).toMatch(
      /<link[^>]*rel="canonical"[^>]*href="[^"]*\/collections\/bookish-shirts"/
    );
    expect(filteredHtml).toMatch(/<meta[^>]*name="robots"[^>]*noindex/);

    // PDP JSON-LD schema check
    const pdpRes = await request.get(
      "/products/point-pleasant-mothman-field-guide-tee"
    );
    expect(pdpRes.status()).toBe(200);
    const pdpHtml = await pdpRes.text();
    const jsonLdMatch = pdpHtml.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    expect(jsonLdMatch).not.toBeNull();
    const jsonLd = JSON.parse(jsonLdMatch![1]);
    expect(jsonLd["@type"]).toBe("Product");
    expect(jsonLd.offers?.priceCurrency).toBe("USD");
    expect(jsonLd.offers?.url).toMatch(
      /^https?:\/\/.+\/products\/point-pleasant-mothman-field-guide-tee$/
    );
    expect(Array.isArray(jsonLd.image)).toBe(true);
    expect(jsonLd.image.length).toBeGreaterThanOrEqual(3);
    for (const imgUrl of jsonLd.image) {
      expect(imgUrl).toMatch(/^https?:\/\//);
    }
  });
});
