# Nikhil’s portfolio preview

[Akoder](https://akoder.xyz/) was imported into `akoder/` at commit `be8a8cd` from [Aditya Ojha’s source at 1a7f0b6](https://github.com/AdityaKodez/adityaojha/tree/1a7f0b6402a5b910f1608293b63153fd5aeffe39). Keep the [MIT notice](../akoder/LICENSE) with the code.

The personalized version runs independently of the original portfolio. The root `npm run dev` still starts the original site. Run the following from the repository root to start the preview at [127.0.0.1:3417](http://127.0.0.1:3417/).

```sh
npm --prefix akoder ci --ignore-scripts --no-audit --no-fund
npm run dev:akoder
```

Only the second command is needed once dependencies are installed. Next.js fetches the original Google Fonts during a fresh compile. Use `npm --prefix akoder test`, `npm --prefix akoder run lint` and `npm --prefix akoder run build` for the preview.

## Preview data

- The profile and links live in [site-client.ts](../akoder/config/site-client.ts) and [socials.ts](../akoder/config/socials.ts). [projects.ts](../akoder/config/projects.ts) lists the six projects from the original portfolio. The year groups use repository and portfolio history.
- Experience shows the current role, solo product and storefront projects. Its content lives in [experience.ts](../akoder/config/experience.ts).
- The [gallery switch](../akoder/config/site-client.ts) hides the inherited component pages and sends their URLs to Work. The [component launch plan](sector-17-components-plan.md) covers the new registry and deployment.
- The header and footer share original Sector 17 pixel scenes. Run `npm --prefix akoder run sector:icons` to regenerate the icon sprite after editing its artwork.
- The GitHub calendar uses [justnikee’s public activity through 15 December 2026 UTC](../akoder/config/reference-snapshot.json) unless a GitHub token is configured. The footer shows the project count when traffic data is unavailable.
- Personal sections without matching data are hidden. Sponsor and testimonial URLs redirect to the contact and about sections. No accounts have been connected.
