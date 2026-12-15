# Portfolio component launch plan

**Ship the skyline first.** A developer should be able to preview it, install it in an empty React project and get a working animated header without copying any portfolio files by hand. Use the portfolio name for the registry.

## Current visibility

The portfolio currently skips the component teaser, navigation link, search results, sitemap entries and component documentation in the plain-text site exports. Old gallery URLs temporarily lead to Work. [The visibility switch](../config/site-client.ts) is `showComponentGallery`. It controls discovery and routing. Files in `public/r` remain accessible by URL.

The registry serves Pixel skyline and Pixel rooftop. The inherited manifest and all 26 generated items are archived under `registry/inherited/`. Retain the original source and MIT notices. The registry and playground are accessible by direct URL and marked noindex while the gallery is hidden.

## First release

| Order | Component | What the developer can change | First acceptance test |
| --- | --- | --- | --- |
| 1 | Pixel skyline | Orientation, palette, height and train speed | Install in a fresh app, flip the skyline, then stop motion with the operating system preference. |
| 2 | Pixel rooftop | Character, cat, train and optional foreground content | The illustration stays clear of the supplied content at 320px and works without a project counter. |
| 3 | Pixel stickers | Icon name, size, colour and accessible label | Render a small curated set of original objects on light and dark surfaces, without the portfolio sprite URL. |

Start with the current [skyline](../components/pixel-skyline/skyline.ts), [rooftop](../components/pixel-rooftop/rooftop.ts), [canvas lifecycle](../components/pixel-skyline/pixel-scene.tsx), [palette](../components/pixel-skyline/pixels.ts) and [sticker artwork](../scripts/sector-art.mjs). Leave social and technology logos out of the first sticker pack.

## Build and rollout

### 1. Make the skyline portable

Implemented locally in [PixelSkyline](../components/pixel-skyline/README.md). The portfolio uses the inverted version with [header-specific spacing](../config/profile-banner.ts). The standalone default is upright. The gallery remains hidden.

- Extract the renderer and shared canvas code into a small React and TypeScript module. Expose a single `PixelSkyline` component with sensible defaults. Ship its styles, colour data and TypeScript types alongside it.
- Replace internal aliases, global theme assumptions and portfolio-specific navigation offsets with local imports, theme props and an optional clear area. Keep the current header as a consumer of the same component.
- Preserve the static reduced-motion frame, offscreen pause, resize cleanup and keyboard-safe overlay. Keep decorative canvases hidden from screen readers. Compare the portfolio before and after extraction at phone and desktop widths.

### 2. Give it an install path and a live example

Implemented locally. With `npm run dev:akoder` running from the repository root, open the [unlisted playground](http://127.0.0.1:3417/components/pixel-skyline). The example follows the selected settings. The install command uses the current browser origin. The source link opens the exact snapshot from that registry build, identified by its SHA-256 hash.

From a separate React project configured for shadcn, run the following while the local server is running.

```sh
npx shadcn@latest add http://127.0.0.1:3417/r/pixel-skyline.json
npx shadcn@latest add http://127.0.0.1:3417/r/pixel-rooftop.json
```

The [catalog](../registry.json) uses [shadcn registry targets](https://ui.shadcn.com/docs/registry/registry-item-json#target) to install four editable files under the project’s components alias. No extra runtime packages or namespace configuration are needed. Rebuild after source changes with `npm run registry:build` at the repository root. Check the output with `node scripts/build-registry.mjs --check`.

The [rooftop playground](http://127.0.0.1:3417/components/pixel-rooftop) uses the same component as the footer. [PixelRooftop](../components/pixel-rooftop/README.md) includes the same two canvas and palette files as PixelSkyline, so the two installs together use six files. Decline an overwrite prompt to preserve any local edits to those shared files. Keep the sticker assets independent of the portfolio host.

### 3. Check a preview before going live

Use the repository root for builds. Check the preview URL and the direct install path before enabling gallery links. The [pre-redesign branch](https://github.com/justnikee/portfolio_website/tree/codex/portfolio-before-redesign-2026-12-15) preserves the previous application.

Run from the repository root before release.

```sh
npm run sector:icons
npm run registry:build
node scripts/build-registry.mjs --check
npm test
npm run lint
npm run build
```

Run the following from a disposable, initialized shadcn project after the preview exists. Set `PREVIEW_URL` to its origin. Verify the CLI receives JSON, including when preview protection is enabled. If protection requires authentication, use an authorized test session or test the registry locally.

```sh
npx shadcn@latest list "$PREVIEW_URL/r/registry.json"
npx shadcn@latest view "$PREVIEW_URL/r/pixel-skyline.json"
npx shadcn@latest add "$PREVIEW_URL/r/pixel-skyline.json"
npx shadcn@latest add "$PREVIEW_URL/r/pixel-rooftop.json"
npm run build
```

Test on a phone and a desktop, with both themes, reduced motion and keyboard navigation. Check that demos use the installed source, all imports resolve outside the portfolio, and the build includes only the intended registry items. When the gallery is enabled, update visibility tests alongside the flag.

### 4. Publish and maintain

After the preview is approved, publish the verified build on the chosen domain. Check the install from a fresh project against the public URL. Restore a small Components teaser and search entries for released items only. Keep Experience accessible and check desktop header width before adding another tab.

Record each release with its source revision and a short change log. Preserve published item URLs. If an install fails, restore the last working registry files and hide the affected demo until fixed. Consider an npm package later if users ask for versioned updates instead of editable source.
