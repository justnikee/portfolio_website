# Pixel rooftop

A responsive React canvas with a city at dusk, a listener in headphones and a cat on the ledge. The component works on its own or at the bottom of a page. [Try the playground](https://www.doitnikhil.in/components/pixel-rooftop).

## Install

From a React project configured for shadcn, run

```sh
npx shadcn@latest add https://www.doitnikhil.in/r/pixel-rooftop.json
```

The installer adds the editable `pixel-rooftop/index.tsx` and `pixel-rooftop/rooftop.ts` files under your components directory. It also includes `pixel-skyline/pixels.ts` and `pixel-skyline/pixel-scene.tsx`, the same palette and canvas used by Pixel Skyline. You can install the scenes in either order. If the CLI asks about a shared file you have edited, decline the overwrite to keep your changes.

## Use

```tsx
import { PixelRooftop } from "@/components/pixel-rooftop";

export function Footer() {
  return (
    <footer>
      <PixelRooftop height={208} trainSpeed={0.75}>
        <a href="#top">Back to top</a>
      </PixelRooftop>
    </footer>
  );
}
```

For a purely decorative scene, use `<PixelRooftop />`. The canvas is hidden from screen readers. Children sit in a separate HTML layer so links and buttons remain keyboard accessible. Keep the content short. It sits above the artwork in narrow containers and in the middle on wider ones.

## Props

| Name | Default | Behaviour |
| --- | --- | --- |
| `showCharacter` | `true` | Draw the listener on the ledge. |
| `showCat` | `true` | Draw the cat and animate its tail. |
| `showTrain` | `true` | Draw the passing train. |
| `trainSpeed` | `1` | Multiply the speed of the train. Zero keeps it parked. |
| `paused` | `false` | Stop the animation. The system reduced-motion setting always takes priority. |
| `theme` | `"system"` | Follow the OS or choose `"light"` or `"dark"`. The sky is transparent. |
| `height` | `208` | CSS length or number of pixels. Give the parent a height when using percentages. |
| `palette` | Theme colours | Override any of `haze`, `far`, `mid`, `edge`, `wall`, `ink`, `ice`, `rose` or `peach` with six-digit hex colours. |
| `children` | Empty | A short label, button or link. |
| `className`, `style` | Full width | Customise the outer container. |

The entry point exports `PixelRooftopProps` and `RooftopPalette`. The scene responds to mouse movement and stops animation when offscreen or when the browser tab is hidden.
