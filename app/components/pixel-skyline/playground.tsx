"use client";

import { useState } from "react";
import { PixelSkyline } from "@/components/pixel-skyline";
import { Choice, ScenePlayground } from "../_pixel/playground";
import { defaults, exampleCode, previewProps, type Settings } from "./settings";

export function Playground() {
  const [settings, setSettings] = useState(defaults);
  function change(patch: Partial<Settings>) {
    setSettings(current => ({ ...current, ...patch }));
  }
  const props = previewProps(settings);
  return (
    <ScenePlayground
      id="pixel-skyline" settings={settings} change={change}
      reset={() => setSettings(defaults)} code={exampleCode(props)}
      preview={
        <div role="img" aria-label="Pixel skyline with a sunset and a passing metro">
          <PixelSkyline {...props} />
        </div>
      }
      options={
        <Choice label="Orientation" options={["upright", "inverted"] as const} value={settings.orientation}
          onChange={value => change({ orientation: value })} />
      }
    />
  );
}
