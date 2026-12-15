import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PixelRooftop } from "@/components/pixel-rooftop";
import { createRooftopRenderer, isCompact, rooftopGrid, type RooftopOptions } from "@/components/pixel-rooftop/rooftop";
import { defaults, exampleCode, previewProps } from "@/app/components/pixel-rooftop/settings";

function render(options: RooftopOptions = {}, time = 0) {
  const pixels = new Uint32Array(383 * 104);
  createRooftopRenderer(options)(pixels, 383, 104, false, time, 1, 0.5, 0);
  return pixels;
}

describe("Pixel rooftop", () => {
  it("keeps foreground links accessible outside the decorative canvas", () => {
    const html = renderToStaticMarkup(createElement(PixelRooftop, { height: "12rem" },
      createElement("a", { href: "#top" }, "Back to top")));
    assert.match(html, /height:12rem/);
    assert.match(html, /<canvas aria-hidden="true"[^>]*><\/canvas>.*<a href="#top">Back to top<\/a>/);
    assert.doesNotMatch(html, /tabindex|project/i);
    assert.equal(renderToStaticMarkup(createElement(PixelRooftop)).match(/<div/g)?.length, 1);
  });

  it("preserves the portfolio grid and makes room for the overlay on narrow screens", () => {
    assert.deepEqual(rooftopGrid(318, 192), { width: 159, height: 96 });
    assert.deepEqual(rooftopGrid(766, 208), { width: 383, height: 104 });
    for (const h of [144, 192, 208, 272]) {
      const { width, height } = rooftopGrid(320, h);
      assert.ok(isCompact(width, height));
      const pixels = new Uint32Array(width * height);
      createRooftopRenderer()(pixels, width, height, true, 1, 1, 0, 1);
      const center = Math.floor(width / 2);
      const y = Math.floor(height / 8);
      for (let row = y - 8; row < y + 8; row++) {
        assert.ok(!pixels.subarray(row * width + center - 28, row * width + center + 28).some(Boolean));
      }
    }
  });

  it("independently removes the listener, cat and moving train", () => {
    const full = render();
    const character = render({ showCharacter: false });
    const cat = render({ showCat: false });
    const train = render({ showTrain: false });
    for (const difference of [character, cat, train]) assert.notDeepEqual(difference, full);
    assert.deepEqual(cat.slice(0, 50 * 383), full.slice(0, 50 * 383));
    assert.deepEqual(train.slice(0, 66 * 383), full.slice(0, 66 * 383));
    assert.deepEqual(render({ showTrain: false, trainSpeed: 2 }, 1), render({ showTrain: false }, 1));
    assert.notDeepEqual(render({ trainSpeed: 0 }, 1), render({}, 1));
    assert.deepEqual(render({ trainSpeed: -1 }, 1), render({ trainSpeed: 0 }, 1));
  });

  it("keeps custom colours local to the instance", () => {
    const full = render();
    const custom = render({ palette: { rose: "#00FF11" } });
    assert.notDeepEqual(custom, full);
    assert.deepEqual(render(), full);
  });

  it("copies the current settings and optional link as editable JSX", () => {
    const settings = { ...defaults, showCat: false, showCharacter: false, showTrain: false, paused: true,
      height: 180, trainSpeed: 0, showLink: true, palette: "Aurora" as const };
    const code = exampleCode(settings);
    for (const text of ['"@/components/pixel-rooftop"', "showCat={false}", "showCharacter={false}",
      "showTrain={false}", "paused", "height={180}", "trainSpeed={0}", "palette={{", "Back to top", "</PixelRooftop>"]) {
      assert.ok(code.includes(text), text);
    }
    assert.deepEqual(previewProps({ ...defaults, theme: "system" }), {});
    assert.ok(exampleCode({ ...defaults, theme: "system" }).includes("<PixelRooftop />"));
  });
});
