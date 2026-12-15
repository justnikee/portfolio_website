"use client";

import { useState } from "react";
import { PixelRooftop } from "@/components/pixel-rooftop";
import { ScenePlayground } from "../_pixel/playground";
import { defaults, exampleCode, linkStyle, previewProps, type Settings } from "./settings";

const layers = [
  ["showCharacter", "Character"],
  ["showCat", "Cat"],
  ["showTrain", "Train"],
  ["showLink", "Sample link"],
] as const;

export function Playground() {
  const [settings, setSettings] = useState(defaults);
  function change(patch: Partial<Settings>) {
    setSettings(current => ({ ...current, ...patch }));
  }

  return (
    <ScenePlayground
      id="pixel-rooftop" trainVisible={settings.showTrain} settings={settings} change={change}
      reset={() => setSettings(defaults)} code={exampleCode(settings)}
      preview={
        <PixelRooftop {...previewProps(settings)}>
          {settings.showLink ? <a href="#top" style={linkStyle}>Back to top</a> : null}
        </PixelRooftop>
      }
      layers={
        <fieldset>
          <legend className="sr-only">Scene layers</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {layers.map(([key, label]) => (
              <label key={key} className="flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed px-3 text-sm font-medium hover:bg-muted/50">
                {label}
                <input type="checkbox" role="switch" className="peer sr-only" checked={settings[key]}
                  onChange={event => change({ [key]: event.currentTarget.checked })} />
                <span aria-hidden="true" className="relative h-4 w-7 shrink-0 rounded-full bg-muted-foreground/40 after:absolute after:top-0.5 after:left-0.5 after:size-3 after:rounded-full after:bg-background peer-checked:bg-primary peer-checked:after:translate-x-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring motion-safe:after:transition-transform" />
              </label>
            ))}
          </div>
        </fieldset>
      }
    />
  );
}
