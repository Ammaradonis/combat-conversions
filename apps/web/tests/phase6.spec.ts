import { expect, test } from "@playwright/test";

test.describe("Phase 6 live comparator", () => {
  test("demo comparator uses live iframes, draggable split, and no video or snapshots", async ({ page }, testInfo) => {
    await page.goto("/work/demo", { waitUntil: "domcontentloaded" });
    const comparator = page.locator('[data-visual-target="comparator"]').first();
    await expect(comparator).toBeVisible();
    await comparator.scrollIntoViewIfNeeded();
    await expect(comparator.locator("iframe")).toHaveCount(2);
    await expect(comparator.locator("video,img")).toHaveCount(0);

    if (testInfo.project.name === "mobile-safari") {
      await expect(comparator).toHaveAttribute("data-mode", "stacked");
    } else {
      const separator = page.getByRole("separator", { name: "Drag before and after divider" }).first();
      await separator.focus();
      await page.keyboard.press("ArrowLeft");
      await expect(separator).toHaveAttribute("aria-valuenow", /4[0-9]|50/);
    }
  });

  test("tabs, scrubber, overlays, and timeline controls are reachable", async ({ page }) => {
    await page.goto("/work/demo", { waitUntil: "domcontentloaded" });
    await page.getByRole("radio", { name: "Tabs" }).first().click();
    await expect(page.getByRole("tab", { name: "Before" }).first()).toBeVisible();
    await page.getByRole("tab", { name: "After" }).first().click();
    await page.getByRole("radio", { name: "Scrubber" }).first().click();
    await expect(page.getByLabel("Scrub before and after divider").first()).toBeVisible();
    await page.getByRole("radio", { name: "Conversion" }).first().click();
    await expect(page.locator('[data-visual-target="proof-delta-rail"]').first()).toBeVisible();
    await page.getByRole("button", { name: "Sprint 1" }).first().click();
    await expect(page.locator('[data-visual-target="comparator-timeline"]').first()).toBeVisible();
  });
});
