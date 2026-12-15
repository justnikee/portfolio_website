import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { palettes } from "@/app/components/_pixel/settings";
import { defaults, exampleCode, previewProps } from "@/app/components/pixel-skyline/settings";

describe("Skyline playground", () => {
  it("omits default props and imports from the installed directory", () => {
    const code = exampleCode(previewProps({ ...defaults, theme: "system" }));
    assert.ok(code.includes('import { PixelSkyline } from "@/components/pixel-skyline"'));
    assert.ok(code.includes("<PixelSkyline />"));
  });

  it("preserves zero speed, pause, colours and orientation in the copied JSX", () => {
    const props = previewProps({
      orientation: "inverted", theme: "light", palette: "Aurora", height: 136, paused: true, trainSpeed: 0,
    });
    assert.equal(props.palette, palettes.Aurora);
    const code = exampleCode(props);
    for (const value of [
      'theme="light"', 'orientation="inverted"', 'height={136}', 'trainSpeed={0}', 'paused',
      ...Object.values(palettes.Aurora),
    ]) assert.ok(code.includes(value), value);
    assert.doesNotMatch(code, /undefined|\[object Object\]/);
    assert.deepEqual(previewProps(defaults), { theme: "dark" });
  });
});
