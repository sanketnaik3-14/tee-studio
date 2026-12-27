import {
  COMFORT_COLORS_1717_BLUEPRINT_ID,
  PRINTIFY_CHOICE_PROVIDER_ID,
  PrintifyApiError,
  PrintifyRateLimitError,
  getBlueprint,
  getBlueprintProviders,
  getBlueprintSizeGuide,
  getProviderShippingMethodV2,
  getProviderShippingV2,
  getProviderVariants,
  getShops,
  isPrintifyConfigured,
} from "../src/lib/printify-core";

function formatCents(cents?: number, currency = "USD"): string {
  if (typeof cents !== "number") return "n/a";
  return `$${(cents / 100).toFixed(2)} ${currency}`;
}

function mmToInCm(mmStr: string): string {
  const mm = Number.parseFloat(mmStr);
  if (!Number.isFinite(mm)) return mmStr;
  const inches = (mm / 25.4).toFixed(2);
  const cm = Math.round(mm / 10);
  return `${inches}" / ${cm} cm`;
}

async function main() {
  if (!isPrintifyConfigured()) {
    console.log("Printify check skipped: PRINTIFY_API_TOKEN is not configured.");
    console.log("");
    console.log("Setup instructions:");
    console.log("  1. In Printify, connect an API store under My Stores.");
    console.log(
      "  2. Generate a Personal Access Token (Account -> Connections; expires after 1 year)."
    );
    console.log("  3. Add PRINTIFY_API_TOKEN and PRINTIFY_SHOP_ID to .env.local.");
    console.log("  4. Re-run: npm run printify:check");
    process.exit(0);
  }

  console.log("Checking Printify API connection...");

  const shops = await getShops();
  console.log(`\nConnected Printify Shops (${shops.length}):`);
  for (const shop of shops) {
    const marker =
      process.env.PRINTIFY_SHOP_ID === String(shop.id) ? " [configured]" : "";
    console.log(
      `  - #${shop.id}: ${shop.title} (${shop.sales_channel})${marker}`
    );
  }

  console.log(
    `\nVerifying Blueprint #${COMFORT_COLORS_1717_BLUEPRINT_ID} (Comfort Colors 1717)...`
  );
  const [blueprint, providers, variantsRes] = await Promise.all([
    getBlueprint(COMFORT_COLORS_1717_BLUEPRINT_ID),
    getBlueprintProviders(COMFORT_COLORS_1717_BLUEPRINT_ID),
    getProviderVariants(
      COMFORT_COLORS_1717_BLUEPRINT_ID,
      PRINTIFY_CHOICE_PROVIDER_ID
    ),
  ]);

  console.log(
    `  Title: ${blueprint.title} (${blueprint.brand} ${blueprint.model})`
  );
  const choiceProvider = providers.find(
    (p) => p.id === PRINTIFY_CHOICE_PROVIDER_ID
  );
  console.log(
    `  Printify Choice (#${PRINTIFY_CHOICE_PROVIDER_ID}): ${
      choiceProvider ? `Available (${choiceProvider.title})` : "Not listed"
    }`
  );
  console.log(
    `  Live variants for Printify Choice: ${variantsRes.variants.length}`
  );

  // Official size guide summary (Printify returns millimeters)
  try {
    const sizeGuide = await getBlueprintSizeGuide(
      COMFORT_COLORS_1717_BLUEPRINT_ID
    );
    const sizes = sizeGuide.sizes ?? [];
    const widthRow = sizeGuide.types?.find(
      (t) => t.name.toLowerCase() === "width"
    );
    const lengthRow = sizeGuide.types?.find(
      (t) => t.name.toLowerCase() === "length"
    );
    console.log(`\nOfficial size_guide.json (${sizes.length} sizes):`);
    for (let i = 0; i < sizes.length; i += 1) {
      const sz = sizes[i];
      if (!["S", "M", "L", "XL", "2XL"].includes(sz)) continue;
      const w = widthRow?.ranges[i]?.from
        ? mmToInCm(widthRow.ranges[i].from)
        : "n/a";
      const l = lengthRow?.ranges[i]?.from
        ? mmToInCm(lengthRow.ranges[i].from)
        : "n/a";
      console.log(`  - ${sz.padEnd(3)}: Width ${w} | Length ${l}`);
    }
  } catch (err) {
    console.log(
      `\nNote: Could not fetch size_guide.json (${(err as Error).message}).`
    );
  }

  // V2 US shipping methods & rates summary
  try {
    const shipping = await getProviderShippingV2(
      COMFORT_COLORS_1717_BLUEPRINT_ID,
      PRINTIFY_CHOICE_PROVIDER_ID
    );
    const methodNames = (shipping.data ?? [])
      .map((m) => m.attributes?.name)
      .filter((n): n is string => Boolean(n));

    console.log(
      `\nV2 Shipping Methods Available: ${methodNames.join(", ") || "none"}`
    );

    for (const method of methodNames) {
      if (
        method !== "standard" &&
        method !== "priority" &&
        method !== "express" &&
        method !== "economy"
      ) {
        continue;
      }
      const detail = await getProviderShippingMethodV2(
        COMFORT_COLORS_1717_BLUEPRINT_ID,
        PRINTIFY_CHOICE_PROVIDER_ID,
        method
      );
      const usSample = (detail.data ?? []).find(
        (entry) => entry.attributes?.country?.code === "US"
      );
      const attrs = usSample?.attributes;
      if (attrs) {
        const first = formatCents(
          attrs.shippingCost?.firstItem?.amount,
          attrs.shippingCost?.firstItem?.currency
        );
        const addl = formatCents(
          attrs.shippingCost?.additionalItems?.amount,
          attrs.shippingCost?.additionalItems?.currency
        );
        const ht = attrs.handlingTime;
        const handling =
          ht && typeof ht.from === "number" && typeof ht.to === "number"
            ? `${ht.from}–${ht.to} ${ht.unit ?? "days"}`
            : ht && typeof ht.value === "number"
            ? `${ht.value} ${ht.unit ?? "days"}`
            : "standard Printify Choice window";
        console.log(
          `  - US ${method}: first item ${first}, additional ${addl}, handling ${handling}`
        );
      }
    }
  } catch (err) {
    console.log(
      `\nNote: Could not fetch V2 shipping.json (${(err as Error).message}).`
    );
  }

  console.log("\nPrintify check complete.");
}

main().catch((err) => {
  if (err instanceof PrintifyRateLimitError) {
    console.error(`Printify rate limit hit: ${err.message}`);
    process.exit(1);
  }
  if (err instanceof PrintifyApiError) {
    console.error(err.message);
    process.exit(1);
  }
  console.error("Printify check failed:", err);
  process.exit(1);
});
