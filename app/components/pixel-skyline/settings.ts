import type { PixelSkylineProps } from "@/components/pixel-skyline";
import { sceneDefaults, sceneExample, sceneProps, type SceneSettings } from "../_pixel/settings";

export type Settings = SceneSettings & { orientation: "upright" | "inverted" };
export const defaults: Settings = { ...sceneDefaults, orientation: "upright" };

export function previewProps(s: Settings): PixelSkylineProps {
  return {
    ...(s.orientation !== "upright" && { orientation: s.orientation }),
    ...sceneProps(s, defaults.height),
  };
}

export function exampleCode(props: PixelSkylineProps) {
  return sceneExample("pixel-skyline", props);
}
