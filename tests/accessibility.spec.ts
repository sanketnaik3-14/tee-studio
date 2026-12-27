import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const AXE_ROUTES = [
  "/",
  "/categories",
  "/categories/hobbies",
  "/collections",
  "/collections/bookish-shirts",
  "/colors",
  "/moods",
  "/styles",
  "/shop",
  "/products/point-pleasant-mothman-field-guide-tee",
  "/contact",
  "/track-order",
  "/collections/does-not-exist",
];

test.describe("WCAG Accessibility & Form Field DOM Hygiene", () => {
  for (const route of AXE_ROUTES) {
    test(`Axe WCAG 2.0/2.1 AA audit passes with 0 serious/critical violations on ${route}`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      );

      expect(
        blocking,
        blocking
          .map(
            (v) =>
              `[${v.impact}] ${v.id}: ${v.help} (${v.nodes
                .map((n) => n.target.join(" "))
                .join(", ")})`
          )
          .join("\n")
      ).toEqual([]);
    });
  }

  test("Zero duplicate IDs and every input/select has id and name across Collection and PDP", async ({
    page,
    isMobile,
  }) => {
    const auditDom = async () =>
      page.evaluate(() => {
        const idCounts = new Map<string, number>();
        for (const el of document.querySelectorAll("[id]")) {
          const id = el.getAttribute("id") ?? "";
          if (!id) continue;
          idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
        }
        const duplicateIds = Array.from(idCounts.entries())
          .filter(([, count]) => count > 1)
          .map(([id, count]) => `${id} (${count}x)`);

        const invalidControls: string[] = [];
        for (const el of document.querySelectorAll("input, select, textarea")) {
          const id = el.getAttribute("id")?.trim();
          const name = el.getAttribute("name")?.trim();
          if (!id || !name) {
            invalidControls.push(
              `${el.tagName.toLowerCase()}[type=${el.getAttribute("type") ?? ""}] id="${id ?? ""}" name="${name ?? ""}"`
            );
          }
        }
        return { duplicateIds, invalidControls };
      });

    // 1. Collection page (base + Search Modal + mobile Filter Sheet)
    await page.goto("/collections/bookish-shirts", {
      waitUntil: "networkidle",
    });
    const baseColAudit = await auditDom();
    expect(baseColAudit.duplicateIds).toEqual([]);
    expect(baseColAudit.invalidControls).toEqual([]);

    if (isMobile) {
      await page.getByRole("button", { name: /^Filters/i }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      const drawerAudit = await auditDom();
      expect(drawerAudit.duplicateIds).toEqual([]);
      expect(drawerAudit.invalidControls).toEqual([]);
      await page.keyboard.press("Escape");
    }

    await page.getByRole("button", { name: "Open instant search" }).click();
    await expect(page.locator("#studio-search-input")).toBeVisible();
    const searchAudit = await auditDom();
    expect(searchAudit.duplicateIds).toEqual([]);
    expect(searchAudit.invalidControls).toEqual([]);
    await page.getByRole("button", { name: "Close search" }).click();

    // 2. /shop page
    await page.goto("/shop", { waitUntil: "networkidle" });
    const shopAudit = await auditDom();
    expect(shopAudit.duplicateIds).toEqual([]);
    expect(shopAudit.invalidControls).toEqual([]);

    // 3. Product Detail Page + open WriteReviewModal
    await page.goto("/products/point-pleasant-mothman-field-guide-tee", {
      waitUntil: "networkidle",
    });
    const pdpAudit = await auditDom();
    expect(pdpAudit.duplicateIds).toEqual([]);
    expect(pdpAudit.invalidControls).toEqual([]);

    await page.getByRole("button", { name: "Write a Review" }).first().click();
    await expect(page.locator("dialog[open]")).toBeVisible();
    const reviewModalAudit = await auditDom();
    expect(reviewModalAudit.duplicateIds).toEqual([]);
    expect(reviewModalAudit.invalidControls).toEqual([]);
    await page.getByRole("button", { name: "Close review form" }).click();

    // 4. /contact & /track-order forms
    for (const formRoute of ["/contact", "/track-order"]) {
      await page.goto(formRoute, { waitUntil: "networkidle" });
      const formAudit = await auditDom();
      expect(formAudit.duplicateIds).toEqual([]);
      expect(formAudit.invalidControls).toEqual([]);
    }
  });
});
