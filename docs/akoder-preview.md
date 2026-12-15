# Sector 17 portfolio

[Akoder](https://akoder.xyz/) was imported into `akoder/` at commit `be8a8cd` from [Aditya Ojha’s source at 1a7f0b6](https://github.com/AdityaKodez/adityaojha/tree/1a7f0b6402a5b910f1608293b63153fd5aeffe39). Keep the [MIT notice](../LICENSE) with the code.

Sector 17 runs from the repository root. The pre-redesign snapshot is preserved on `codex/portfolio-before-redesign-2026-12-15` at `535a843`. The older version is on `codex/old-portfolio` at `997d9eb`. The isolated development layout remains available on `codex/sector-17-portfolio` at `f553da3`.

Run `npm ci` followed by `npm run dev` for the default local server. Use `npm run dev:akoder` for [port 3417](http://127.0.0.1:3417/). Next.js fetches Google Fonts during a fresh compile.

## Preview data

- The profile and links live in [site-client.ts](../config/site-client.ts) and [socials.ts](../config/socials.ts). [projects.ts](../config/projects.ts) lists the six projects from the original portfolio. The year groups use repository and portfolio history.
- Experience shows the current role, solo product and storefront projects. Its content lives in [experience.ts](../config/experience.ts).
- The [gallery switch](../config/site-client.ts) hides the inherited component pages and sends their URLs to Work. The [component launch plan](sector-17-components-plan.md) covers the new registry and deployment.
- The header and footer share original Sector 17 pixel scenes. Run `npm --prefix akoder run sector:icons` to regenerate the icon sprite after editing its artwork.
- The GitHub calendar uses [justnikee’s public activity through 15 December 2026 UTC](../config/reference-snapshot.json) unless a GitHub token is configured. The footer shows the project count when traffic data is unavailable.
- Personal sections without matching data are hidden. Sponsor and testimonial URLs redirect to the contact and about sections. No accounts have been connected.
