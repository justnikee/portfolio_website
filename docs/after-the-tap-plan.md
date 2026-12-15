# Nikhil Thakur · After the tap

**Design proposal · 15 December 2026**\
The first screen should let a visitor identify Nikhil, open a project and find his email. A curious visitor can stay and try one small interaction that shows how he thinks.

The current portfolio is preserved locally on `codex/portfolio-before-redesign-2026-12-15` at `535a843`. This plan is separate from the [earlier redesign brief](portfolio-redesign-plan.md). No site changes are part of this step.

## What works on the reference

I reviewed [Aditya Ojha’s portfolio](https://akoder.xyz/) at 1280 × 720 and in a 390 × 844 browser viewport. The most useful decision is **how early the work appears**. Five project links fit comfortably on the first desktop screen. The name, location, headline and short paragraph take less space together than many portfolio headlines.

| Observed detail | What it achieves | Direction for Nikhil |
| --- | --- | --- |
| Narrow dark column, faint dotted edges, repeating section bars | Readers always know where to start scanning. | Use an open page with aligned text and illustration columns. Let spacing separate sections. |
| Delicate serif name, clear sans headings, quiet descriptions, occasional handwritten notes | Each change in voice has a visual cue. Some secondary text gets hard to read on a phone. | Use a strong sans name and readable body copy. Reserve monospace for little captions inside drawings. |
| A moving dithered wave and small illustrated objects | One recognisable opening image carries through into playful details. | Draw a mechanical key and a folded paper strip. Repeat its folds, ink and shadows in project artwork. |
| Hovering Trazo highlights its row and reveals a tilted site preview in the margin. | The index stays compact. A touch visitor has less room for that extra information. | Give each project a permanent thumbnail and a visible destination. Let hover and focus reveal a second detail in the same space. |
| On mobile, a bottom menu replaces much of the top navigation and the component grid becomes a list. | It protects reading width, though the floating controls can overlap rows. | Keep the few essential links in normal page flow and stack project descriptions as needed. |

The long sequence of community, stats, books and bookmarks supports Aditya’s public presence. Nikhil’s strongest material is his own product work and the decisions inside it. Give that material the space.

## Original idea

The [current About page](../app/about/page.tsx) asks what happens when a shopper taps twice while the first request is still pending. That question is a better introduction to Nikhil’s frontend work than a list of tools. It also links two parts of his career. In a store, a tap should produce the right cart. In Anviora, a scan should bring up the right battery record.

**“After the tap” is the working title for the design.** Nikhil's own name leads the actual page.

### Draft first screen

> **Nikhil Thakur**\
> Frontend developer in Chandigarh, India.
>
> I build interfaces at Cybergineer Solutions. I’ve spent three years working on websites and online stores. Now I’m also building Anviora, a digital battery passport platform for Indian manufacturers.

| Left, about 60% of the opening | Right, about 40% |
| --- | --- |
| Name, role, city, short introduction and a direct email link | A hand-drawn mechanical key marked **Add to cart**, with a slip of paper emerging beneath it. A small caption invites a double tap. |
| **Selected work** with Anviora first | A small matching illustration beside each project, followed by a clear link label |

On a phone, put the name and role first. Place a compact version of the key below the introduction. Keep the first project link visible at 390 × 844. On shorter screens, prioritise readable text and natural scrolling.

### The graphic and how it behaves

1. **At rest** the key sits at a shallow angle. Its paper strip folds twice to form the diagonal of an N. A small ink mark on the cut edge doubles as the site icon. Sketch the silhouette in black and white first so it works at 24px.
2. **On press** the key travels down 3px. The paper advances one line, showing “Adding…” and then “1 item”. Only if a second tap arrives during the pending state, show the caption “Two taps, one item. The second tap arrived while the first was still saving.”
3. **On reset** a clearly labelled “Try again” restores the example. It is a local demo with no store or network action. The caption has reserved space so the work list stays put. Use a real keyboard-operable button, announce the result once and show the final state immediately with reduced motion.
4. **Across the work** the strip becomes a battery ID label for Anviora, a curling jar label for Brineflip and a garment tag for SS-Aevi. Keep the stroke, perspective and single spot colour consistent. Pair illustrations with actual project imagery so the work still speaks for itself.

This makes the graphic a small demonstration of judgment. The full page remains readable if the visitor never presses the key. All drawings start from original sketches. Leave the reference site’s wave, mascots, icons, handwriting and navigation treatment with their creator.

## Art direction

| Element | Starting point for the first composition |
| --- | --- |
| Colour | Warm paper `#F7F4EB`, ink `#192927`, secondary text `#53635F`, deep vermilion `#B53A20` for links and printed marks. Keep full colour in real project images. |
| Type | Use the existing Inter family at 44–54px for the name, 22–26px for section headings and 16–18px for copy. Set small print in Geist Mono at 13–14px. Try a 34–38px name on mobile. |
| Layout | Start at 920px maximum width with 24px gutters, 18px on phones. Use a wider gap between sections than between related rows. Aim for two visible projects at 1280 × 720. |
| Illustration | Crisp two-colour SVG linework, slightly misaligned ink at the folds, small flat shadows. Use the paper edge sparingly. Keep body text on a clean background. |
| Motion | Short, user-triggered feedback. Let the page open immediately with native scrolling and the standard pointer. Keep the showreel as optional material on Work. |

## What visitors see next

1. **Selected work.** Lead with [Anviora](../app/work/anviora/page.tsx), labelled “Solo project · In development”. Explain the proposed scan-to-record flow and link to the case study. Follow with Brineflip Pickle Club for 3D work and SS-Aevi for storefront development. Link both to their live sites. Keep Vyoma Studio, State of Kind and the earlier portfolio accessible in the full Work index. Use [the project data](../app/data/projects.ts) for destinations.
2. **How I work.** Revisit the double-tap example in two sentences. Show one concrete design decision from the Anviora workflow, such as identifying missing records before publication. Describe it as a design in progress. Attach technologies to the work where they were used.
3. **About and writing.** Use the confirmed role at Cybergineer Solutions and link to the longer About story. Show up to two published posts from the existing public feed. Omit the preview if there are no posts or the feed fails. Keep Posts in navigation.
4. **Contact.** Show [contact@doitnikhil.in](mailto:contact@doitnikhil.in) with copy feedback and [existing profile links](../app/data/footerlinks.ts). Finish the page with a short torn edge matching the key’s paper strip.

## Build sequence after design review

| Stage | Deliverable | Review question |
| --- | --- | --- |
| 1. Art and layout | One static desktop and one phone composition of the intro, the resting and pressed key, and the first two projects. Draw the key and Anviora label first. | Can someone name Nikhil’s role, find a project and recognise the drawing at phone size? |
| 2. Prototype | On a separate working branch, build the opening and project list in Next.js. Scope the styles to the new portfolio. Isolate the pre-hydration intro in `app/lib/intro.ts` and the shared cursor, soundtrack and scroll wrappers in `app/layout.tsx`. | Does the page show useful content immediately, even without animation? Does rapid input give a predictable result? |
| 3. Content and routes | Finish the remaining artwork, homepage and supporting pages. Preserve `/work`, `/work/anviora`, `/about`, `/contact`, `/posts`, post URLs, existing homepage anchors and metadata. Keep admin and authentication behaviour intact. | Do all project destinations, deep links, email actions and published posts still work? |
| 4. Verification | Check 320, 390, 768, 1280 and 1440px widths, keyboard and touch input, reduced motion, contrast, zoom and missing media. Run lint, type checks and production build. | Are there any clipped rows, obscured links, layout jumps or interactions that require a mouse? |

**First review point** — Look at the two static compositions side by side before committing to the remaining illustrations. If the key competes with the project links, simplify the drawing and keep the work high on the page.
