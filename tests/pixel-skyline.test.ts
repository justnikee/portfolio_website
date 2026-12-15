import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PixelSkyline } from "@/components/pixel-skyline";
import { createSkylineRenderer, type SkylineOptions } from "@/components/pixel-skyline/skyline";

const width = 320;
const height = 82;
function frame(options: SkylineOptions = {}, time = 0) {
  const pixels = new Uint32Array(width * height);
  createSkylineRenderer(options)(pixels, width, height, false, time, 1, 0.5, 0);
  return pixels;
}

describe("PixelSkyline", () => {
  it("renders a decorative, unfocusable canvas without a browser or theme provider", () => {
    const html = renderToStaticMarkup(createElement(PixelSkyline, { height: "10rem" }));
    assert.match(html, /^<canvas /);
    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /height:10rem/);
    assert.doesNotMatch(html, /tabindex/i);
  });

  it("mirrors the buildings but keeps the station number readable", () => {
    const up = frame();
    const down = frame({ orientation: "inverted" });
    assert.ok(up.subarray(-width).every(Boolean));
    assert.ok(!up.subarray(0, width).some(Boolean));
    // In the default layout the seven-column sign begins 67 cells left of centre.
    const signX = width / 2 - 67;
    const signY = 33;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const glyph = x >= signX && x < signX + 7 && y >= signY && y < signY + 5;
        const sourceY = glyph ? signY + 4 - (y - signY) : y;
        assert.equal(up[y * width + x], down[(height - 1 - sourceY) * width + x]);
      }
    }
  });

  it("changes only the metro when adjusting speed", () => {
    const still = frame();
    const parked = frame({ trainSpeed: 0 }, 1);
    const normal = frame({}, 1);
    const fast = frame({ trainSpeed: 2 }, 1);
    // Sample the visible track between towers, excluding the blinking facades.
    const crossing = (pixels: Uint32Array) => Array.from({ length: 5 }, (_, i) => {
      const row = (49 + i) * width;
      return pixels.slice(row + 108, row + 194);
    });
    assert.deepEqual(crossing(parked), crossing(still));
    assert.notDeepEqual(crossing(normal), crossing(parked));
    assert.deepEqual(crossing(fast), crossing(frame({}, 2)));
    assert.deepEqual(fast.slice(0, 49 * width), normal.slice(0, 49 * width));
    assert.deepEqual(fast.slice(54 * width), normal.slice(54 * width));
  });

  it("applies local colour overrides without changing another instance", () => {
    const before = frame();
    const custom = frame({ palette: { rose: "#01Ab99" } });
    const replacement = new Uint32Array(new Uint8Array([1, 171, 153, 255]).buffer)[0];
    assert.ok(custom.includes(replacement));
    assert.ok(!before.includes(replacement));
    assert.deepEqual(before, frame());
  });

  it("clips clear areas to the canvas and keeps the rest of the scene intact", () => {
    const before = frame();
    const cleared = frame({
      layout: (w, h) => ({ clearAreas: [{ x: w - 12, y: h - 6, width: 50, height: 50 }] }),
    });
    for (let y = height - 6; y < height; y++) {
      before.fill(0, (y + 1) * width - 12, (y + 1) * width);
    }
    assert.deepEqual(cleared, before);
  });
});
