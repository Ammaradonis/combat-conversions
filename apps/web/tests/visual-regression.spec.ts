import { expect, test, type Locator } from "@playwright/test";

async function centerForScreenshot(locator: Locator) {
  await expect(locator).toBeVisible();
  await locator.evaluate((element) => element.scrollIntoView({ block: "center", inline: "center" }));
}

test.describe("Phase 3 visual baselines", () => {
  test("home hero renders with stats and live comparator", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Combat Conversions" })).toBeVisible();
    const homeComparator = page.locator('[data-visual-target="comparator"]').first();
    await expect(homeComparator).toBeVisible();
    await expect(homeComparator).toHaveScreenshot("home-comparator.png");
    const homeMetricCard = page.locator('[data-visual-target="metric-card"]').first();
    await centerForScreenshot(homeMetricCard);
    await expect(homeMetricCard).toHaveScreenshot("home-metric-card.png", { timeout: 45_000 });
  });

  test("critical design-system components hold layout", async ({ page }) => {
    await page.goto("/design-system", { waitUntil: "domcontentloaded" });
    await expect(page.locator('[data-visual-target="button"]')).toHaveScreenshot("button.png");
    await expect(page.locator('[data-visual-target="booking-calendar"]').first()).toHaveScreenshot("booking-calendar.png");
    await page.getByRole("tab", { name: "Comparator" }).click();
    await expect(page.locator('[data-visual-target="comparator"]').first()).toHaveScreenshot("comparator.png");
    await expect(page.locator('[data-visual-target="metric-card"]').first()).toHaveScreenshot("metric-card.png");
    await page.getByRole("tab", { name: "CIE" }).click();
    await expect(page.locator('[data-visual-target="proof-delta-card"]').first()).toHaveScreenshot("proof-delta-card.png");
    const heatmap = page.locator('[data-visual-target="heatmap-canvas"]').first();
    await expect(heatmap).toHaveCSS("pointer-events", "none");
    await expect(page.getByRole("img", { name: "Saliency heatmap overlay" })).toBeVisible();
    await expect(heatmap).toHaveScreenshot("heatmap-canvas.png");
    await expect(page.locator('[data-visual-target="pain-point-widget"]').first()).toHaveScreenshot("pain-point-widget.png");
  });

  test("public booking page renders Combat Calendar", async ({ page }) => {
    await page.goto("/book/founder/discovery-call", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Book your discovery call" })).toBeVisible();
    await expect(page.locator('[data-visual-target="combat-calendar"]').first()).toHaveScreenshot("combat-calendar.png");
  });
});
