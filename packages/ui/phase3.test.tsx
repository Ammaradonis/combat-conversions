import * as React from "react";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { HeatmapCanvas } from "./conversion-intelligence";

import * as ui from "./index";

describe("Phase 3 UI exports", () => {
  test("exposes the expected broad design-system surface", () => {
    const requiredExports = [
      "Button",
      "Dialog",
      "Drawer",
      "DropdownMenu",
      "Popover",
      "Tooltip",
      "Tabs",
      "toast",
      "Toaster",
      "Calendar",
      "DatePicker",
      "AnimatedBeam",
      "FluidGlassShader",
      "Container",
      "HeroFrame",
      "BookingCalendar",
      "Comparator",
      "ProofDeltaCard",
      "ComparatorOverlayToggle",
      "HeatmapCanvas",
      "GuidedMomentRail",
      "DojoPulseGauge",
      "LeadBeltBadge",
      "RevenueLeakCalculator",
      "PainPointWidget",
      "ProgressiveDisclosureSlot",
    ];

    expect(Object.keys(ui).length).toBeGreaterThanOrEqual(60);
    for (const exportName of requiredExports) {
      expect(ui).toHaveProperty(exportName);
    }
  });

  test("keeps disabled heatmap overlays from intercepting comparator iframe clicks", () => {
    const markup = renderToStaticMarkup(<HeatmapCanvas enabled={false} />);

    expect(markup).toContain("pointer-events-none");
    expect(markup).toContain('data-overlay-enabled="false"');
    expect(markup).toContain('aria-hidden="true"');
  });
});
