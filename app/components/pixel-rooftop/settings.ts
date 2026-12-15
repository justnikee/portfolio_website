import type { PixelRooftopProps } from "@/components/pixel-rooftop";
import { sceneDefaults, sceneExample, sceneProps, type SceneSettings } from "../_pixel/settings";

export type Settings = SceneSettings & {
  showCharacter: boolean;
  showCat: boolean;
  showTrain: boolean;
  showLink: boolean;
};

export const defaults: Settings = {
  ...sceneDefaults, height: 208, showCharacter: true, showCat: true, showTrain: true, showLink: false,
};

export function previewProps(s: Settings): PixelRooftopProps {
  return {
    ...sceneProps(s, defaults.height),
    ...(!s.showCharacter && { showCharacter: false }),
    ...(!s.showCat && { showCat: false }),
    ...(!s.showTrain && { showTrain: false }),
  };
}

export const linkStyle = {
  background: "Canvas",
  color: "CanvasText",
  borderRadius: "8px",
  padding: "6px 12px",
  font: "13px monospace",
};

export function exampleCode(s: Settings) {
  const style = Object.entries(linkStyle).map(([name, value]) => `        ${name}: "${value}",`).join("\n");
  const child = s.showLink ? `<a href="#top" style={{\n${style}\n      }}>Back to top</a>` : undefined;
  return sceneExample("pixel-rooftop", previewProps(s), child);
}
