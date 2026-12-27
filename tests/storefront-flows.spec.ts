import { expect, test, type Page } from "@playwright/test";

function attachConsoleGuards(page: Page) {
  const issues: string[] = [];

  page.on("pageerror", (err) => {
    issues.push(`pageerror: ${err.message}`);
  });

  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();
    if (type === "error") {
      issues.push(`console.error: ${text}`);
      return;
    }
    if (
      type === "warning" &&
      (/preload/i.test(text) || /hydrat/i.test(text))
    ) {
      issues.push(`console.warning: ${text}`);
    }
  });

  return issues;
}

async function assertAllVisibleImagesLoaded(page: Page) {
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll("img"));
          const broken: string[] = [];
          for (const img of imgs) {
            const style = window.getComputedStyle(img);
            const rect = img.getBoundingClientRect();
            const isRendered =
              style.display !== "none" &&
              style.visibility !== "hidden" &&
              parseFloat(style.opacity) > 0 &&
              rect.width > 0 &&
              rect.height > 0;
            if (!isRendered) continue;

            const isInViewport =
              rect.bottom > 0 &&
              rect.top < window.innerHeight &&
              rect.right > 0 &&
              rect.left < window.innerWidth;

            if (isInViewport && (!img.complete || img.naturalWidth === 0)) {
              broken.push(img.getAttribute("src") ?? img.alt ?? "viewport-img");
            } else if (
              img.loading !== "lazy" &&
              (!img.complete || img.naturalWidth === 0)
            ) {
              broken.push(img.getAttribute("src") ?? img.alt ?? "eager-img");
            }
          }
          return broken;
        }),
      { timeout: 10_000 }
    )
    .toEqual([]);
}

test.describe("Storefront E2E Flows", () => {
  test("Storefront smoke, media health, single PDP preload, and fit-loop toggle", async ({
    page,
    isMobile,
  }) => {
    const issues = attachConsoleGuards(page);

    for (const route of [
      "/",
      "/categories",
      "/categories/hobbies",
      "/collections",
      "/colors",
      "/moods",
      "/styles",
      "/shop",
      "/collections/bookish-shirts",
      "/products/point-pleasant-mothman-field-guide-tee",
      "/products/sunday-pour-over-paperback-tee",
      "/contact",
      "/track-order",
    ]) {
      const response = await page.goto(route, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      await assertAllVisibleImagesLoaded(page);
    }

    // Sunday Pour-Over PDP must NOT render mismatched Mothman forest loop image
    const mothmanLoopImgs = await page
      .locator('img[src*="mothman-pdp-loop"]')
      .count();
    expect(mothmanLoopImgs).toBe(0);

    // Mothman PDP: verify exactly 1 image preload and interactive 5s Fit Loop Pause/Play toggle
    await page.goto("/products/point-pleasant-mothman-field-guide-tee", {
      waitUntil: "load",
    });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Point Pleasant Mothman Field Guide Tee/i,
      })
    ).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.querySelectorAll('link[rel="preload"][as="image"]').length
        )
      )
      .toBe(1);

    if (isMobile) {
      await page
        .getByRole("button", { name: /View gallery image 2/i })
        .click();
    }

    const pauseBtn = page.getByRole("button", { name: /5s Fit Loop · Pause/i });
    await expect(pauseBtn).toBeVisible();
    await pauseBtn.click();
    const playBtn = page.getByRole("button", { name: /5s Fit Loop · Play/i });
    await expect(playBtn).toBeVisible();
    await playBtn.click();
    await expect(pauseBtn).toBeVisible();

    expect(issues).toEqual([]);
  });

  test("Homepage 6-band visual cards navigate to /shop?format= and /shop?color=", async ({
    page,
  }) => {
    const issues = attachConsoleGuards(page);

    await page.goto("/", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { level: 2, name: "Browse by Category" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Shop by Print Format" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Shop by Vibe" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Shop by Shirt Color" })
    ).toBeVisible();

    await page
      .getByRole("link", { name: /Graphic Only/i })
      .first()
      .click();
    await page.waitForURL(/\/shop\?format=graphic_only/);
    await expect(
      page.getByText("Format: Graphic Only").locator("visible=true").first()
    ).toBeVisible();

    await page.goto("/", { waitUntil: "load" });
    await page
      .locator("#blank-standard")
      .getByRole("link", { name: /Forest Green/i })
      .click();
    await page.waitForURL(/\/shop\?color=forest-green/);
    await expect(
      page.getByText("Color: Forest Green").locator("visible=true").first()
    ).toBeVisible();

    expect(issues).toEqual([]);
  });

  test("Header categories route to /categories/[slug], /collections directory omits product grid, and /shop supports Category filter", async ({
    page,
    isMobile,
  }) => {
    const issues = attachConsoleGuards(page);

    // 1. Header Category navigation -> /categories/hobbies -> /collections/bookish-shirts
    await page.goto("/", { waitUntil: "load" });
    if (isMobile) {
      await page.getByRole("button", { name: "Open navigation menu" }).click();
      await page
        .getByRole("navigation", { name: "Mobile Collections" })
        .getByRole("link", { name: "Hobbies", exact: true })
        .click();
    } else {
      await page
        .getByRole("navigation", { name: "Primary Collections" })
        .getByRole("link", { name: "Hobbies", exact: true })
        .click();
    }
    await page.waitForURL(/\/categories\/hobbies$/);
    await expect(
      page.getByRole("heading", { level: 2, name: /Collections in Hobbies/i })
    ).toBeVisible();
    await page
      .getByRole("link", { name: /Bookish Shirts/i })
      .first()
      .click();
    await page.waitForURL(/\/collections\/bookish-shirts$/);

    // 1b. Category with 0 live child collections shows calm studio note
    await page.goto("/categories/outdoors", { waitUntil: "load" });
    await expect(
      page.getByText(/Dedicated themed collections for Outdoors are in progress/i)
    ).toBeVisible();

    // 2. /collections visual directory omits product grid
    await page.goto("/collections", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Curated Collections Directory",
      })
    ).toBeVisible();
    await expect(page.locator("#collection-sort-select")).toHaveCount(0);

    await page
      .getByRole("link", { name: /Shop All Designs/i })
      .click();
    await page.waitForURL(/\/shop/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Shop All Tees" })
    ).toBeVisible();

    if (isMobile) {
      await page.getByRole("button", { name: /^Filters/i }).click();
      const drawer = page.getByRole("dialog");
      await expect(drawer).toBeVisible();
      await drawer.getByLabel("Hobbies").click();
      await drawer.getByRole("button", { name: /Show \d+ Designs/i }).click();
    } else {
      const sidebar = page.getByRole("complementary", {
        name: "Filter collection",
      });
      await sidebar.getByLabel("Hobbies").click();
    }

    await page.waitForURL(/\/shop\?category=hobbies/);
    await expect(
      page.getByText("Category: Hobbies").locator("visible=true").first()
    ).toBeVisible();

    // 3. Lookbook CTAs on /colors, /moods, /styles route cleanly into filtered /shop views
    await page.goto("/colors", { waitUntil: "load" });
    await page
      .getByRole("link", { name: /Shop all Washed Black tees/i })
      .click();
    await page.waitForURL(/\/shop\?color=washed-black/);
    await expect(
      page.getByText("Color: Washed Black").locator("visible=true").first()
    ).toBeVisible();

    await page.goto("/moods", { waitUntil: "load" });
    await page
      .getByRole("link", { name: /Shop all Dark & Folklore tees/i })
      .click();
    await page.waitForURL(/\/shop\?mood=dark-folklore/);
    await expect(
      page.getByText("Mood: Dark & Folklore").locator("visible=true").first()
    ).toBeVisible();

    await page.goto("/styles", { waitUntil: "load" });
    await page
      .getByRole("link", { name: /Shop all Woodblock Engraving tees/i })
      .click();
    await page.waitForURL(/\/shop\?style=woodblock-engraving/);
    await expect(
      page
        .getByText("Style: Woodblock Engraving")
        .locator("visible=true")
        .first()
    ).toBeVisible();

    expect(issues).toEqual([]);
  });

  test("Collection cross-filtering, URL sync, disabled 0-count option, Back persistence, and Clear all", async ({
    page,
    isMobile,
  }) => {
    const issues = attachConsoleGuards(page);

    await page.goto("/collections/bookish-shirts", {
      waitUntil: "load",
    });

    if (isMobile) {
      await page.getByRole("button", { name: /^Filters/i }).click();
      const drawer = page.getByRole("dialog");
      await expect(drawer).toBeVisible();
      await expect(drawer.getByLabel("Minimalist Line Art")).toBeDisabled();
      const graphicOnly = drawer.getByLabel("Graphic Only");
      await graphicOnly.click();
      await expect(graphicOnly).toBeChecked();
      await drawer.getByRole("button", { name: /Show 6 Designs/i }).click();
    } else {
      const sidebar = page.getByRole("complementary", {
        name: "Filter collection",
      });
      await expect(sidebar.getByLabel("Minimalist Line Art")).toBeDisabled();
      const graphicOnly = sidebar.getByLabel("Graphic Only");
      await graphicOnly.click();
      await expect(graphicOnly).toBeChecked();
    }

    await page.waitForURL(/\/collections\/bookish-shirts\?format=graphic_only/);
    await expect(
      page.getByText("Format: Graphic Only").locator("visible=true").first()
    ).toBeVisible();

    // Navigate to a product and verify Back preserves filtered URL
    await page
      .getByRole("link", { name: "Midnight Apothecary Library Tee" })
      .first()
      .click();
    await page.waitForURL(/\/products\/midnight-apothecary-library-tee/);

    await page.goBack({ waitUntil: "load" });
    expect(page.url()).toContain("format=graphic_only");
    await expect(
      page.getByText("Format: Graphic Only").locator("visible=true").first()
    ).toBeVisible();

    // Clear all resets URL cleanly
    await page
      .getByRole("button", { name: "Clear all" })
      .locator("visible=true")
      .first()
      .click();
    await page.waitForURL(/\/collections\/bookish-shirts$/);

    expect(issues).toEqual([]);
  });

  test("PDP Buy Box, Size Guide modal, Add-to-Cart, localStorage persistence across reload, and free shipping", async ({
    page,
  }) => {
    const issues = attachConsoleGuards(page);

    await page.goto("/products/point-pleasant-mothman-field-guide-tee", {
      waitUntil: "load",
    });
    await page.evaluate(() => window.localStorage.clear());
    await page.reload({ waitUntil: "load" });

    // Empty initial bag
    await expect(
      page.getByRole("button", { name: "Shopping bag with 0 items" })
    ).toBeVisible();

    // Select color Forest Green and size M
    await page.getByRole("radio", { name: "Forest Green" }).click();
    await page.getByRole("radio", { name: "M", exact: true }).click();

    // Size Guide modal (in / cm toggle + close)
    await page.getByRole("button", { name: /Size Guide \(in \/ cm\)/i }).click();
    const sizeDialog = page.locator("dialog[open]");
    await expect(sizeDialog).toBeVisible();
    await sizeDialog.getByRole("button", { name: "in", exact: true }).click();
    await expect(sizeDialog).toContainText('20.25"');
    await sizeDialog.getByRole("button", { name: "cm", exact: true }).click();
    await expect(sizeDialog).toContainText("51 cm");
    await sizeDialog
      .getByRole("button", { name: "in / cm", exact: true })
      .click();
    await sizeDialog.getByRole("button", { name: "Close size guide" }).click();
    await expect(sizeDialog).toBeHidden();

    // Add to Cart opens drawer with 1 item, Size M, dynamic delivery date, and $18 remaining
    await page
      .getByRole("button", { name: /Add to Cart — \$32\.00/i })
      .click();
    const cartDrawer = page.getByRole("dialog");
    await expect(cartDrawer).toBeVisible();
    await expect(cartDrawer).toContainText("Your Bag (1)");
    await expect(cartDrawer).toContainText("Forest Green · Size M");
    await expect(cartDrawer).toContainText("$18.00");
    await expect(cartDrawer).not.toContainText("Jan 4 – Jan 8");

    // Reload page and confirm bag badge still displays 1 item with 0 hydration warnings
    await page.reload({ waitUntil: "load" });
    await expect(
      page.getByRole("button", { name: "Shopping bag with 1 item" })
    ).toBeVisible();

    // Reopen bag, increment quantity to 2 -> unlocks FREE US shipping
    await page
      .getByRole("button", { name: "Shopping bag with 1 item" })
      .click();
    const reopenedDrawer = page.getByRole("dialog");
    await expect(reopenedDrawer).toBeVisible();
    await reopenedDrawer
      .getByRole("button", {
        name: /Increase quantity of Point Pleasant Mothman Field Guide Tee/i,
      })
      .click();
    await expect(reopenedDrawer).toContainText(
      "You've unlocked FREE US shipping!"
    );
    await expect(reopenedDrawer).toContainText("FREE");

    // Remove item -> empty-bag state renders
    await reopenedDrawer
      .getByRole("button", {
        name: /Remove Point Pleasant Mothman Field Guide Tee from bag/i,
      })
      .click();
    await expect(reopenedDrawer).toContainText("Your bag is empty");

    // Close empty cart drawer, then confirm 60/40 Specs card and Write a Review modal
    await page.keyboard.press("Escape");
    await expect(reopenedDrawer).toBeHidden();

    await expect(
      page.getByRole("heading", {
        level: 2,
        name: /Garment & Print Specifications/i,
      })
    ).toBeVisible();
    await page.getByRole("button", { name: "Write a Review" }).first().click();
    const reviewDialog = page.locator("dialog[open]");
    await expect(reviewDialog).toBeVisible();
    await expect(
      reviewDialog.getByRole("heading", { name: "Write a Review" })
    ).toBeVisible();
    await reviewDialog
      .getByRole("button", { name: "Close review form" })
      .click();
    await expect(reviewDialog).toBeHidden();

    expect(issues).toEqual([]);
  });

  test("Instant Search Modal fetches /api/search and navigates to matching product", async ({
    page,
  }) => {
    const issues = attachConsoleGuards(page);

    await page.goto("/", { waitUntil: "load" });
    await page.getByRole("button", { name: "Open instant search" }).click();

    const searchInput = page.locator("#studio-search-input");
    await expect(searchInput).toBeVisible();

    const responsePromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/search?q=mothman") && res.status() === 200
    );
    await searchInput.fill("mothman");
    await responsePromise;

    const resultLink = page
      .locator("dialog[open]")
      .getByRole("link", { name: /Point Pleasant Mothman Field Guide Tee/i });
    await expect(resultLink).toBeVisible();
    await resultLink.click();

    await page.waitForURL(/\/products\/point-pleasant-mothman-field-guide-tee/);
    expect(issues).toEqual([]);
  });
});
