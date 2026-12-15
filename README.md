# Sector 17

Nikhil Thakur’s portfolio, built with Next.js, React and TypeScript. The site includes an animated pixel skyline, project case studies, work experience and a rooftop scene.

## Local development

Run these commands at the repository root.

```sh
npm ci
npm run dev
```

Open [the portfolio](http://localhost:3000) or the [unlisted Pixel skyline playground](http://localhost:3000/components/pixel-skyline). The earlier `npm run dev:akoder` shortcut still serves the portfolio on port 3417.

## Pixel skyline

The [component guide](components/pixel-skyline/README.md) covers props and examples. While the site is running on port 3000, install the component from another React project configured for shadcn.

```sh
npx shadcn@latest add http://localhost:3000/r/pixel-skyline.json
```

The playground generates an install command for the current host. After editing a file referenced by `registry.json`, run `npm run registry:build` and `node scripts/build-registry.mjs --check`.

## Verification

```sh
npm test
npm run lint
npm run build
```

## Previous versions and credits

The [pre-redesign portfolio](https://github.com/justnikee/portfolio_website/tree/codex/portfolio-before-redesign-2026-12-15) and [earlier portfolio](https://github.com/justnikee/portfolio_website/tree/codex/old-portfolio) remain available on separate branches.

Sector 17 builds on [Aditya Ojha’s portfolio](https://github.com/AdityaKodez/adityaojha/tree/1a7f0b6402a5b910f1608293b63153fd5aeffe39) under the [MIT license](LICENSE). The original registry is archived in `registry/inherited/`.
