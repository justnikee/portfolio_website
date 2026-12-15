import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { daylight, night } from "@/components/pixel-skyline/pixels";
import { createRooftopRenderer } from "@/components/pixel-rooftop/rooftop";

const drawRooftop = createRooftopRenderer();

describe("Portfolio rooftop", () => {
  it("keeps the moon, headphones and cat clear of the project link", () => {
    for (const width of [159, 194, 318, 319, 383]) {
      const compact = width < 319;
      const height = compact ? 96 : 104;
      const pixels = new Uint32Array(width * height);
      const middle = compact ? 12 : 52;
      const center = Math.floor(width / 2);
      for (const dark of [false, true]) {
        const p = dark ? night : daylight;
        for (const pointer of [0, 0.5, 1]) {
          drawRooftop(pixels, width, height, dark, 1, 1, pointer, 1);
          const sky = pixels.subarray(0, width * (height - 39));
          assert.ok(sky.includes(p.peach), "moon");
          assert.ok(sky.includes(p.ice), "headphones");
          for (let y = middle - 8; y <= middle + 8; y++) {
            const row = pixels.subarray(y * width + center - 58, y * width + center + 58);
            assert.ok(!row.includes(p.rose) && !row.includes(p.ice) && !row.includes(p.ink));
          }
          const roof = height - (compact ? 23 : 38);
          const collar = pixels.subarray((roof - 8) * width + center, (roof - 7) * width);
          assert.ok(collar.includes(p.rose), "cat collar");
        }
      }
    }
  });

  it("animates the train and tail and restores the original still frame", () => {
    const width = 383;
    const pixels = new Uint32Array(width * 104);
    drawRooftop(pixels, width, 104, false, 0, 1, 0.5, 0);
    const still = pixels.slice();
    drawRooftop(pixels, width, 104, false, 1, 1, 0.5, 0);
    const train = 68 * width;
    const tail = 62 * width + 307;
    assert.notDeepEqual(pixels.slice(train, train + 200), still.slice(train, train + 200));
    assert.notDeepEqual(pixels.slice(tail, tail + 13), still.slice(tail, tail + 13));
    drawRooftop(pixels, width, 104, false, 0, 1, 0.5, 0);
    assert.deepEqual(pixels, still);
  });
});
