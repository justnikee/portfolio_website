# Nikhil Thakur · Portfolio redesign plan

**Build the opening and the Work gallery first.** Together they test the two hardest parts of matching [Quang Studio](https://quang.studio/) — how oversized type behaves when you interact with it, and how vertical scrolling moves the project covers horizontally. Use Nikhil’s own words, projects and artwork throughout.

## Reference and visual direction

I reviewed the homepage at 1280 × 720 and 390 × 844, plus [Work](https://quang.studio/work), [About](https://quang.studio/about) and [Contact](https://quang.studio/contact). The phone check used a narrow browser viewport. Physical touch testing remains part of implementation. The timings and color values below are proposed starting points.

| Detail | Desktop | Phone |
| --- | --- | --- |
| Type | Boldonse display headings, Geist Mono labels and controls, Inter body text. Reference section headings measured 80px with 128px line height. | Section headings measured 40px with 64px line height. Set line breaks for Nikhil’s words. |
| Layout | Start with 56px side gutters at 1280px. Let the reel, sticker grid and moving gallery span the viewport. | Use 12–16px gutters, left-aligned hero, stacked content and a visible edge of the next project. |
| Color | Black canvas, white primary text, charcoal decorative text, fine dashed rules. Reserve lime (try `#EDFC91`) for the sticker and closing screen. | Same contrast. Keep essential text sharp in every state. |
| Controls | Small animated Nikhil wordmark, rectangular contact button, square theme and menu controls. A tilted card at the edge reveals local time on hover or focus. | Compact header with generous tap targets. Keep the clock in the footer when it would overlap content. |

## Homepage storyboard

### 1. Entry, navigation and hero

- Replace the current wordmark flight with a white loading screen, centered black 0–100 counter and **Enter** button. Count critical assets only. Lift the screen upward over roughly 700ms, overlapping the first type reveal. Skip the gate on repeat visits, deep links and reduced motion. Provide a timeout and a readable page if loading fails.
- Use the existing menu dialog. Slide a white panel down, stagger the rows, and tilt the active black strip about 4°. On hover or keyboard focus, fill the row from below and slide its label to the right. Roll button text vertically in 250–350ms. Keep Posts reachable and preserve Escape and focus return.
- Replace the leaves and supporting paragraph with a four-line composition. Draft copy, with the second line sharp and the others softly blurred from left to right, reads as follows.

  > NIKHIL THAKUR.\
  > **FRONTEND DEVELOPER.**\
  > FROM STOREFRONTS\
  > TO BATTERY PASSPORTS.

- On desktop, a textured lime sticker follows the pointer over the type. Click to scatter and rotate the letters, curl the sticker edge, then click again to reassemble them. Use an 800ms burst and a 650ms return with small offsets. Keep one accessible heading and a real Play/Reset button. Reset on resize or exit. On phones, use a stationary tap target and a smaller burst.

### 2. Showreel and About

- Replace the ticker with a full-width, muted project montage. Cut from Anviora’s battery and passport to Vyoma Studio and SS-Aevi. Start with stills and layered masks to validate pacing. Aim for an 8–12 second loop with a poster, pause control and offscreen pause.
- Hold the two-line question in place after its words brighten. The receipt enters from the right in perspective. The keycap descends, the cup rises, and the drive and battery sweep in from opposite sides. The paper settles at a slight angle above the heading. Pause before releasing the section.
- Put the developer introduction and Anviora context on that receipt. On narrow screens, stack the heading, object strip and straight receipt in normal page flow.

### 3. Skills and selected work

- Follow a short, scroll-lit statement with six original draggable stickers on a dashed 3 × 2 grid. Try React, Next.js, TypeScript, GSAP, Supabase and storefronts. Dropping a sticker on its outline reveals a relevant work example. Support tap and Enter for the same result. Use two columns on phones.
- Pin **Selected Work** for 300svh on desktop. As the page scrolls, move the oversized heading to the left and the row of square project covers to the right. Keep the View all work link in the lower left.
- Show Anviora, Vyoma Studio, SS-Aevi and State of Kind. Let keyboard focus bring each project into view. Use a horizontally scrollable row on small screens and for reduced motion.

### 4. Experience and contact

- Introduce experience with a word-by-word reveal. Use dashed rows for Cybergineer Solutions, independent work on Anviora and a link to GitHub. Distinguish employment from personal work. Avoid invented timeline entries.
- As the final rows pass, shift the background through pale blue into lime and change the text to near-black. Reveal an oversized underlined email invitation, copy-email control, compact links and a cropped Nikhil wordmark. Keep local time and Now Playing secondary.

## Implementation order

| Phase | Work in this repository | Review point |
| --- | --- | --- |
| 1 · Opening | Build on the current edits in `app/ui/Hero.tsx`, `Header.tsx`, `app/globals.css` and `app/portfolio.css`. Adapt `Preloader`, `LoadingProvider`, `CustomCursor` and `LocalTime`. Scope fonts and palette to portfolio surfaces. | Compare the resting hero, scattered letters, reset state and open menu at both reference sizes. |
| 2 · Projects | Share project data between `Work.tsx`, `WorkList.tsx` and the reel. Reuse `PassportVisual`. Prototype the pinned gallery with existing images before producing clips. | Check start, middle and end in both directions. Tab to each project without losing it offscreen. |
| 3 · Full homepage | Reorder `app/page.tsx` to Hero → Reel → About → Skills → Work → Experience → Contact. Remove the old animation in `About.tsx` that assumes Work comes first. Coordinate `Contact.tsx` with the shared `Footer.tsx`. | Scroll continuously and via existing hash links. Verify nothing jumps when media loads or the menu closes. |
| 4 · Supporting pages | Add a categorized `/work` with alternating previews, a story-led `/about` and a two-column `/contact`. Carry the same transitions into `/work/anviora`. Keep direct email available. A working contact form needs a delivery service. | Preserve existing URLs, profile metadata, Posts and admin behavior. Test direct loads, history navigation and theme changes. |

## Phase 6 · Phone layout and motion

The live mobile review at 400 × 828 supersedes the earlier phone estimates above. The portfolio switches layouts below 768px.

- Use 8px gutters and a fixed transparent header. Keep the intro text left aligned with a staggered entrance and reserve the scatter game for larger screens. Tap the tilted clock to read the full time.
- Follow the hero with a full-width 9:16 reel. Bring the four objects and receipt into view with the scroll, reversing their motion on the way back.
- Center the targets in a two-column skills grid. Each pair rises into place as it reaches the middle of the viewport. Tapping or dragging a sticker takes control of that tile and can reveal a project. Reduced motion keeps the manual controls.
- Snap between 80vw square project covers with a 16px gap. Dim the partial cover. Keep the title and destination available to screen readers and on keyboard focus.
- Check that the footer reaches lime with the mobile address bar both visible and collapsed. Verify swiping, dragging, and scroll performance on physical iOS and Android devices before release.

## Phase 7 · Desktop and phone refinements

- Use 1280px as the switch between the wrapped, left-aligned introduction and the wide interactive hero. The reference showed the compact layout at 1201px and the wide layout at 1334px. Use 8px gutters on phones, 32px from 768px and 56px on wide screens.
- Below 1280px, let the story objects follow the vertical scroll. Use native horizontal scrolling with snap points for the project covers.
- Keep the clock in view as the page scrolls. Slide it away while links pass through its corner. Match the contact invitation to the available width and let the final wordmark rise into view as the background reaches lime.
- Compared the wide and compact desktop layouts and a 400 × 828 emulated phone in Chrome. Physical phone checks remain part of release testing.

## Phase 8 · Animation performance

Run `npm run build` and then `node scripts/motion-check.mjs`. Open [the local benchmark](http://127.0.0.1:3058/motion-check) in a foreground tab. It runs the production homepage at 1366 × 768 and 400 × 828. Enable Chrome touch emulation and reload for a separate phone-only pass. Keep the window size, display and power mode consistent between builds.

The script samples animation frame intervals during a repeatable pointer sweep, reel entry, playback, vertical scrolling and reverse scrolling. At least 95% of the intervals are at or below the reported p95 value. Geometry counts cover calls to `getBoundingClientRect` during the scrolling and playback sequence. A cached read may cost very little. The counts do not measure forced layouts.

| Local Chrome check | Before | After |
| --- | ---: | ---: |
| Desktop scatter p95 | 17.2 ms | 9.1 ms |
| Desktop full sequence p95 | 9.4 ms | 9.3 ms |
| Touch emulation full sequence p95 | 9.3 ms | 9.0 ms |
| Desktop geometry queries | 9,487 | 2 |
| Touch emulation geometry queries | 8,165 | 1 |

These are individual runs on the same computer. Small differences below a millisecond can be normal variation. The final desktop run had one 25.1 ms interval entering About. Manual sticker drags are checked outside the timed sequence.

- Move the hero letters in separate layers while scattering. Keep the textured blur on their children and release the layers on reset.
- Advance Lenis wheel motion on the GSAP ticker. Leave native touch and reduced-motion scrolling alone. Cache section boundaries until layout changes.
- Measure sticker geometry on press. Update its translation during the gesture and keep React updates for changes such as entering a target or completing the drop.
- Check real touch gestures, wheel momentum and battery usage separately. Scripted scroll positions in desktop Chrome cannot reproduce the GPU or thermal limits of a phone.

## Phase 9 · Typography and final layout checks

- Use the font families from [Quang Studio](https://quang.studio/). Boldonse sets the display headings, Geist Mono sets the controls, labels and receipt, and Inter sets body copy. Serve the fonts locally through Fontsource. Keep Nikhil’s wordmark and project artwork.
- Compare the header and hero at 400 × 828 and 1728 × 909. Check the clock with its card open, project snapping on touch, the pinned gallery on desktop, and the Experience rows when scrolling both ways.
- With the Phase 8 server running, open [the layout check](http://127.0.0.1:3058/motion-check#layout). It reports loaded fonts, checks for overflow and checks selected text wrapping across 12 viewport sizes on Home, Work, About, Anviora and Contact. Reload after switching between layout and motion modes.

Safari on desktop reported an 18 ms p95 frame interval for both the 1366 × 768 and 400 × 828 scripted sequences. The desktop reel entrance measured 36–39 ms p95 in two initial passes and 26 ms in the final pass. The final run still had seven desktop intervals over 25 ms, including a 78 ms interval during scatter, and three at phone width. These measurements describe the local machine with a mouse. They are separate from the Chrome numbers above.

## Phase 10 · Scatter and interactive props

The hero measures the letters when the entrance settles and keeps their layers ready near the viewport. A single timeline staggers the individual transforms in both directions. The sticker uses a damped spring and derives tilt from velocity. The site-wide cursor ignores pointer samples without a DOM target.

With the Phase 8 server running, open each check in a fresh tab or reload after changing the hash.

- [Scatter](http://127.0.0.1:3058/motion-check#scatter) sends bubbling mouse events from the play button and includes the click in the sample. One Safari run at 1366 × 768 measured 532 frame intervals across three scatter/reset cycles, with an 18 ms p95, a 19 ms maximum and zero geometry reads during each scatter. Earlier window-level pointer tests also triggered the custom cursor, so the measurements differ in scope.
- [Props](http://127.0.0.1:3058/motion-check#props) checks that the four animations load and return to their posters on desktop hover and phone-width activation. The layout check also checks prop bounds and receipt overlap.
- [Blender scripts and rendering](../scripts/blender/README.md) covers rebuilding the transparent WebP loops. The cup runs at 48 fps for the falling droplets and the other props run at 24 fps. The homepage receipt and About page use the same assets.

## Phase 11 · Interactive Blender models

The homepage and About page share the same React Three Fiber renderer. It loads near the props and uses a single WebGL context per page. On desktop the homepage turns the models with the scroll while GSAP moves their canvases. Each button keeps its last rendered frame when its pose is unchanged. Mouse movement tilts the model. Hover repeats the 2.5-second action, and leaving finishes the cycle. Tap or keyboard activation plays one cycle.

The [Blender exporter](../scripts/blender/README.md) preserves the animated USB carriage, key switch, battery bars and cup. Coffee playback follows the same parcels between baked frames as the jet separates into drops. Only active models update. Reduced motion keeps static images.

Run `node scripts/motion-check.mjs` after a production build. Reload when switching checks.

- [About scroll](http://127.0.0.1:3058/motion-check#story) checks the phone layout, pinned desktop headline, receipt entry, model bounds, reverse scrolling and frame intervals.
- [Prop timing](http://127.0.0.1:3058/motion-check#props) checks pixel changes, coffee frame intervals, isolation of inactive props and return to idle.
- [Pour sequence](http://127.0.0.1:3058/motion-check#pour) shows six frames for checking the rim, stream and drop separation.
- [About](http://127.0.0.1:3058/motion-check#about-props) checks loading as each chapter appears and simulates WebGL context loss to exercise the animated fallback.

## Assets and release checks

- **Available now** — three project screenshots in `public/`, the CSS passport illustration, existing copy, social links, local clock, menu and cursor logic.
- **Produce for the final pass** — a Nikhil wordmark, textured sticker with peeled state, six skill graphics, three isolated objects, square project crops, two preview loops and the reel. Use original SVG or transparent renders first. Add real-time 3D only if the art needs viewpoint changes.
- **Motion** — reuse GSAP, ScrollTrigger and the existing Lenis bridge. Keep one animation owner per element, refresh measurements after fonts load, and clean up on navigation. Avoid animating large blur filters continuously.
- **Release checks** — compare at 390 × 844 and 1280 × 720, then test 320px, tablet and wide desktop. Check real touch scrolling, keyboard navigation, slow media, repeated scatter/reset, back navigation and scrolling in reverse. Reduced motion should give immediate content, static posters, native scrolling and an unpinned project list. Run lint and a production build, then check frame pacing on a phone.
