import { ScenePage, sceneMetadata } from "../_pixel/scene-page";
import item from "@/public/r/pixel-skyline.json";
import { Playground } from "./playground";

export const metadata = sceneMetadata(item);

const props = [
  ["orientation", "upright", "Choose upright or inverted. The station sign stays readable."],
  ["theme", "system", "Follow the OS or force light or dark. The sky is transparent."],
  ["height", "164", "Set a height in pixels or use a CSS length."],
  ["trainSpeed", "1", "Multiply the metro speed. Zero parks the train."],
  ["paused", "false", "Freeze the scene. Reduced motion always takes priority."],
  ["palette", "Theme", "Override haze, far, mid, edge, wall, ink, ice, rose or peach with six-digit hex colours."],
  ["layout", "Centred", "Use a function of grid width and height to position the sun and reserve quiet or transparent areas."],
  ["className, style", "None", "Style the canvas or set a background behind the skyline."],
];

export default function PixelSkylinePage() {
  return (
    <ScenePage item={item} icon="art-crt-monitor" props={props}
      intro="A pixel city for React. Move your pointer across the towers to light up the windows.">
      <Playground />
    </ScenePage>
  );
}
