import item from "@/public/r/pixel-rooftop.json";
import { ScenePage, sceneMetadata } from "../_pixel/scene-page";
import { Playground } from "./playground";

export const metadata = sceneMetadata(item);

const props = [
  ["showCharacter", "true", "Show the listener wearing headphones on the ledge."],
  ["showCat", "true", "Show the cat and its moving tail."],
  ["showTrain", "true", "Show the metro crossing the city."],
  ["trainSpeed", "1", "Multiply the speed of the train. Zero parks it."],
  ["theme", "system", "Follow the OS or choose light or dark. The sky is transparent."],
  ["palette", "Theme", "Override haze, far, mid, edge, wall, ink, ice, rose or peach with six-digit hex colours."],
  ["height", "208", "Set a height in pixels or use a CSS length."],
  ["paused", "false", "Freeze the whole scene. Reduced motion always takes priority."],
  ["children", "None", "Place a short link or label between the moon and the listener. It moves above them on narrow screens."],
  ["className, style", "None", "Style the outer container, including the background behind the scene."],
];

export default function PixelRooftopPage() {
  return (
    <ScenePage item={item} icon="mascot-headphones" props={props}
      intro="A rooftop at dusk for React. Move your pointer to shift the view or try a link above the city.">
      <Playground />
    </ScenePage>
  );
}
