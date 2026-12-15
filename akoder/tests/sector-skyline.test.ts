import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createSkylineRenderer } from "@/components/pixel-skyline/skyline";
import { profileBannerLayout } from "@/config/profile-banner";

const drawSkyline = createSkylineRenderer({ orientation: "inverted", layout: profileBannerLayout });

describe("Sector 17 banner", () => {
  it("reaches the top edge, stays still behind controls and leaves room before the intro", () => {
    for (const width of [159, 187, 194, 319, 382, 383]) {
      const height = width < 319 ? 68 : 82;
      const pixels = new Uint32Array(width * height);
      const still = new Uint32Array(width * height);
      drawSkyline(still, width, height, true, 0, 1, 0, 0);
      for (const time of [0, 1.5, 6, 12]) {
        drawSkyline(pixels, width, height, true, time, 1, 0, 0);
        assert.ok(pixels.subarray(0, width).every(Boolean), "full-width skyline at the top");
        for (let y = height === 68 ? 8 : 10; y < (height === 68 ? 25 : 28); y++) {
          const row = pixels.subarray(y * width, (y + 1) * width);
          const left = width === 383 ? 216 : 35;
          const baseline = still.subarray(y * width, (y + 1) * width);
          assert.deepEqual(row.subarray(0, left), baseline.subarray(0, left), "logo and navigation");
          assert.deepEqual(row.subarray(-79), baseline.subarray(-79), "header actions");
        }
        assert.ok(!pixels.subarray(-width * 4).some(Boolean));
      }
    }
  });

  it("redraws the same still frame after changing theme, motion or hover", () => {
    const pixels = new Uint32Array(383 * 82);
    drawSkyline(pixels, 383, 82, false, 0, 0, 0, 0);
    assert.ok(!pixels.some(Boolean));
    drawSkyline(pixels, 383, 82, false, 0, 1, 0, 0);
    const still = pixels.slice();
    drawSkyline(pixels, 383, 82, false, 0, 1, 0.2, 1);
    assert.notDeepEqual(pixels, still);
    drawSkyline(pixels, 383, 82, false, 2, 1, 0, 0);
    assert.notDeepEqual(pixels, still);
    drawSkyline(pixels, 383, 82, true, 0, 1, 0, 0);
    assert.notDeepEqual(pixels, still);
    drawSkyline(pixels, 383, 82, false, 0, 1, 0, 0);
    assert.deepEqual(pixels, still);
  });
});
