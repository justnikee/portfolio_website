# Pixel skyline

Drop the `pixel-skyline` folder into `src/components` in a React project with TypeScript and the automatic JSX runtime. The component uses React, Canvas 2D and browser observers. All styles and colours are included.

```tsx
import { PixelSkyline } from "./components/pixel-skyline";

export function Header() {
  return (
    <header style={{ position: "relative" }}>
      <PixelSkyline
        orientation="inverted"
        height={164}
        trainSpeed={0.75}
        palette={{ rose: "#ff4889" }}
      />
      <a style={{ position: "absolute", bottom: 0, left: 0 }} href="/">Home</a>
    </header>
  );
}
```

## Options

| Prop | Default | Behaviour |
| --- | --- | --- |
| `orientation` | `"upright"` | Use `"inverted"` to suspend the buildings from the top. The station sign stays readable. |
| `height` | `164` | CSS length or a number of pixels. For `"100%"`, give the parent a definite height. |
| `theme` | `"system"` | Follows the OS, or set `"light"` or `"dark"` explicitly. |
| `trainSpeed` | `1` | Multiplier for the metro. Zero parks it while the rest of the city animates. |
| `paused` | `false` | Stops playback. Reduced motion always shows a complete static scene. |
| `palette` | Theme colours | Supply any subset of `haze`, `far`, `mid`, `edge`, `wall`, `ink`, `ice`, `rose` and `peach` as six-digit hex strings with a leading #. |
| `layout` | Centred sun | A function of grid width and height that returns an optional sun position and areas for overlay content. |
| `className`, `style` | Full width, pixelated | Applied to the canvas. Inline style overrides height. |

The decorative canvas is hidden from screen readers. Keep links and buttons in the surrounding HTML. For a background layer, pass `style={{ pointerEvents: "none" }}` to turn off window highlights and let pointer input pass through.

## Make space for controls

Use a client component for a function prop in Next.js. Grid coordinates start at the top left in either orientation. There are 68 rows below 160 CSS pixels in height and 82 otherwise. The column count follows the aspect ratio. `sunPosition` is a fraction of the total width. Quiet areas prevent blinking window lights and reduce mist in their columns. Clear areas erase pixels completely.

```tsx
<PixelSkyline
  orientation="inverted"
  layout={(width, height) => ({
    sunPosition: 0.6,
    quietAreas: [{ x: 0, y: 0, width: width / 4, height: height / 3 }],
    clearAreas: [{ x: width - 40, y: 0, width: 40, height: 16 }],
  })}
/>
```

The entry point also exports `PixelSkylineProps`, `SkylinePalette`, `SkylineArea` and `SkylineLayout` as TypeScript types.
